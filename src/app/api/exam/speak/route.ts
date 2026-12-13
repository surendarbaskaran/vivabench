import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/security/guard';

export const maxDuration = 60;

const GROQ_TTS_MODEL = process.env.GROQ_TTS_MODEL || 'canopylabs/orpheus-v1-english';
const GEMINI_TTS_MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';
const GROQ_MAX_CHARS_PER_CHUNK = 190; // Orpheus enforces 200-char limit per request

/**
 * Wraps raw PCM16 bytes in a standard 44-byte WAV header.
 */
function pcm16ToWav(
  pcmBuffer: Buffer,
  sampleRate = 24000,
  numChannels = 1,
  bitsPerSample = 16
): Buffer {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // AudioFormat = 1 (PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

function parseWavPcm(wav: Buffer): {
  pcm: Buffer;
  sampleRate: number;
  numChannels: number;
  bitsPerSample: number;
} | null {
  if (wav.length < 44 || wav.toString('ascii', 0, 4) !== 'RIFF') return null;

  let offset = 12;
  let sampleRate = 24000;
  let numChannels = 1;
  let bitsPerSample = 16;

  while (offset + 8 <= wav.length) {
    const chunkId = wav.toString('ascii', offset, offset + 4);
    const chunkSize = wav.readUInt32LE(offset + 4);
    if (chunkId === 'fmt ' && offset + 24 <= wav.length) {
      numChannels = wav.readUInt16LE(offset + 10);
      sampleRate = wav.readUInt32LE(offset + 12);
      bitsPerSample = wav.readUInt16LE(offset + 22);
    } else if (chunkId === 'data') {
      const dataStart = offset + 8;
      const dataEnd = Math.min(wav.length, dataStart + chunkSize);
      return {
        pcm: wav.subarray(dataStart, dataEnd),
        sampleRate,
        numChannels,
        bitsPerSample,
      };
    }
    offset += 8 + chunkSize + (chunkSize % 2);
  }

  return null;
}

function stitchWavBuffers(wavs: Buffer[]): Buffer {
  if (wavs.length === 1) return wavs[0];
  const parsed = wavs
    .map(parseWavPcm)
    .filter((p): p is NonNullable<typeof p> => p !== null);

  if (parsed.length === 0) return wavs[0];
  const { sampleRate, numChannels, bitsPerSample } = parsed[0];
  const mergedPcm = Buffer.concat(parsed.map((p) => p.pcm));
  return pcm16ToWav(mergedPcm, sampleRate, numChannels, bitsPerSample);
}

function chunkTextForGroq(text: string, maxLen = GROQ_MAX_CHARS_PER_CHUNK): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return [clean];

  const sentences = clean.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (sentence.length > maxLen) {
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      // Break overly long sentence cleanly on word boundaries
      const words = sentence.split(' ');
      let piece = '';
      for (const word of words) {
        if ((piece + ' ' + word).trim().length > maxLen) {
          if (piece) chunks.push(piece.trim());
          piece = word;
        } else {
          piece = (piece + ' ' + word).trim();
        }
      }
      if (piece) chunks.push(piece.trim());
    } else if ((current + ' ' + sentence).trim().length > maxLen) {
      if (current) chunks.push(current.trim());
      current = sentence;
    } else {
      current = (current + ' ' + sentence).trim();
    }
  }

  if (current) chunks.push(current.trim());
  return chunks.slice(0, 6);
}

function pickGroqVoice(voiceHint?: string): string {
  switch (voiceHint) {
    case 'male':
      return 'daniel';
    case 'warm-female':
      return 'hannah';
    default:
      return 'autumn';
  }
}

function pickGeminiVoice(voiceHint?: string): string {
  switch (voiceHint) {
    case 'male':
      return 'Fenrir';
    case 'warm-female':
      return 'Aoede';
    default:
      return 'Kore';
  }
}

let groqTermsBlockedUntil = 0;

function sanitizeSpokenText(raw: string): string {
  return raw
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#+\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function synthesizeWithGroq(
  apiKey: string,
  text: string,
  voiceHint?: string
): Promise<Buffer | null> {
  if (Date.now() < groqTermsBlockedUntil) {
    return null;
  }

  const voice = pickGroqVoice(voiceHint);
  const chunks = chunkTextForGroq(text);

  try {
    const buffers = await Promise.all(
      chunks.map(async (chunk) => {
        const res = await fetch('https://api.groq.com/openai/v1/audio/speech', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: GROQ_TTS_MODEL,
            voice,
            input: chunk,
            response_format: 'wav',
          }),
          signal: AbortSignal.timeout(15000),
        });

        if (!res.ok) {
          const errText = await res.text();
          if (errText.includes('model_terms_required')) {
            groqTermsBlockedUntil = Date.now() + 10 * 60 * 1000;
          }
          console.error('Groq TTS API error:', res.status, errText.slice(0, 200));
          return null;
        }

        const arr = await res.arrayBuffer();
        return Buffer.from(new Uint8Array(arr));
      })
    );

    if (buffers.some((b) => !b || b.length < 44)) {
      return null;
    }

    return stitchWavBuffers(buffers as Buffer[]);
  } catch (err) {
    console.error('Groq TTS timeout/network error:', err);
    return null;
  }
}

async function synthesizeWithGemini(
  apiKey: string,
  text: string,
  voiceHint?: string
): Promise<Buffer | null> {
  const voiceName = pickGeminiVoice(voiceHint);
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    GEMINI_TTS_MODEL
  )}:generateContent`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Speak the following examiner dialogue naturally and clearly, without adding any extra words:\n\n${text}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 1.0,
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName,
              },
            },
          },
        },
      }),
      signal: AbortSignal.timeout(18000),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Gemini TTS API error:', res.status, errText.slice(0, 200));
      return null;
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{
            inlineData?: { mimeType?: string; data?: string };
          }>;
        };
      }>;
    };

    const parts = data.candidates?.[0]?.content?.parts || [];
    const audioPart = parts.find((p) => p.inlineData?.data);
    const inline = audioPart?.inlineData;
    if (!inline?.data) return null;

    const rawBytes = Buffer.from(inline.data, 'base64');
    const isAlreadyWav = inline.mimeType?.toLowerCase().includes('wav');
    return isAlreadyWav ? rawBytes : pcm16ToWav(rawBytes, 24000, 1);
  } catch (err) {
    console.error('Gemini TTS timeout/network error:', err);
    return null;
  }
}

export async function POST(req: NextRequest) {
  try {
    const rateErr = checkRateLimit(req, 'exam-tts', 60, 15 * 60 * 1000);
    if (rateErr) return rateErr;

    const body = (await req.json()) as {
      text?: string;
      voiceHint?: 'female' | 'male' | 'warm-female';
      locale?: string;
    };

    const text = sanitizeSpokenText(body.text || '');
    if (!text) {
      return NextResponse.json({ error: 'text is required' }, { status: 400 });
    }

    const locale = (body.locale || 'en-US').toLowerCase();
    const isEnglish = locale.startsWith('en');
    const groqKey = process.env.GROQ_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    // 1. Primary for English: Groq Orpheus TTS (ultra-low latency)
    if (groqKey && isEnglish) {
      const groqWav = await synthesizeWithGroq(groqKey, text, body.voiceHint);
      if (groqWav) {
        return new NextResponse(new Uint8Array(groqWav), {
          status: 200,
          headers: {
            'Content-Type': 'audio/wav',
            'Cache-Control': 'no-store',
            'X-TTS-Provider': 'groq',
          },
        });
      }
    }

    // 2. Fallback (and primary for German/Spanish/non-English): Gemini Native TTS
    if (geminiKey) {
      const geminiWav = await synthesizeWithGemini(geminiKey, text, body.voiceHint);
      if (geminiWav) {
        return new NextResponse(new Uint8Array(geminiWav), {
          status: 200,
          headers: {
            'Content-Type': 'audio/wav',
            'Cache-Control': 'no-store',
            'X-TTS-Provider': 'gemini',
          },
        });
      }
    }

    return NextResponse.json(
      { error: 'Cloud TTS unavailable (will use browser voice fallback).' },
      { status: 503 }
    );
  } catch (err) {
    console.error('Error in /api/exam/speak:', err);
    return NextResponse.json(
      { error: 'Failed to synthesize voice' },
      { status: 500 }
    );
  }
}
