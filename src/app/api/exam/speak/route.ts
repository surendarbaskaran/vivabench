import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/security/guard';

export const maxDuration = 60;

const TTS_MODEL = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';

/**
 * Wraps raw 24 kHz mono 16-bit PCM bytes from Gemini TTS in a standard 44-byte WAV header
 * so HTML5 <audio> plays natively across Chrome, Safari, iOS, Android, Firefox, and Edge.
 */
function pcm16ToWav(pcmBuffer: Buffer, sampleRate = 24000, numChannels = 1): Buffer {
  const bitsPerSample = 16;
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

export async function POST(req: NextRequest) {
  try {
    const rateErr = checkRateLimit(req, 'exam-tts', 60, 15 * 60 * 1000);
    if (rateErr) return rateErr;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY not configured' },
        { status: 503 }
      );
    }

    const body = (await req.json()) as {
      text?: string;
      voiceHint?: 'female' | 'male' | 'warm-female';
    };

    const text = body.text?.trim();
    if (!text) {
      return NextResponse.json({ error: 'text is required' }, { status: 400 });
    }

    const voiceName = pickGeminiVoice(body.voiceHint);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      TTS_MODEL
    )}:generateContent`;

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
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Gemini TTS API error:', res.status, errText.slice(0, 200));
      return NextResponse.json(
        { error: 'Gemini TTS unavailable', detail: errText.slice(0, 140) },
        { status: 503 }
      );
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

    if (!inline?.data) {
      return NextResponse.json(
        { error: 'No audio returned by Gemini TTS' },
        { status: 503 }
      );
    }

    const rawBytes = Buffer.from(inline.data, 'base64');
    const isAlreadyWav = inline.mimeType?.toLowerCase().includes('wav');
    const wavBuffer = isAlreadyWav ? rawBytes : pcm16ToWav(rawBytes, 24000, 1);

    return new NextResponse(new Uint8Array(wavBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'audio/wav',
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('Error in /api/exam/speak:', err);
    return NextResponse.json(
      { error: 'Failed to synthesize voice' },
      { status: 500 }
    );
  }
}
