import { NextRequest, NextResponse } from 'next/server';
import {
  generateExaminerTurn,
  generateExaminerVoiceTurn,
} from '@/lib/ai/gemini';
import { TranscriptTurn } from '@/lib/exams/types';
import { checkServerCredits } from '@/lib/security/guard';
import { resolveExamPack } from '@/lib/panels/resolve';

export const maxDuration = 60;

const GROQ_STT_MODEL = process.env.GROQ_STT_MODEL || 'whisper-large-v3-turbo';

function normalizeAudioMime(rawType?: string, fileName?: string): string {
  const base = (rawType || '').split(';')[0].trim().toLowerCase();
  if (
    base === 'audio/webm' ||
    base === 'audio/mp4' ||
    base === 'audio/mpeg' ||
    base === 'audio/ogg' ||
    base === 'audio/wav' ||
    base === 'audio/flac' ||
    base === 'audio/aac'
  ) {
    return base;
  }
  if (base === 'audio/x-m4a' || fileName?.endsWith('.m4a')) return 'audio/mp4';
  if (base === 'audio/x-wav' || fileName?.endsWith('.wav')) return 'audio/wav';
  if (fileName?.endsWith('.ogg')) return 'audio/ogg';
  return 'audio/webm';
}

function extensionForMime(mime: string): string {
  switch (mime) {
    case 'audio/mp4':
      return 'm4a';
    case 'audio/mpeg':
      return 'mp3';
    case 'audio/ogg':
      return 'ogg';
    case 'audio/wav':
      return 'wav';
    case 'audio/flac':
      return 'flac';
    case 'audio/aac':
      return 'm4a';
    default:
      return 'webm';
  }
}

async function transcribeWithGroqWhisper(
  audioBytes: ArrayBuffer,
  audioMimeType: string,
  speechLocale?: string
): Promise<string | null> {
  const groqKey = process.env.GROQ_API_KEY;
  if (!groqKey) return null;

  const ext = extensionForMime(audioMimeType);
  const blob = new Blob([audioBytes], { type: audioMimeType });
  const form = new FormData();
  form.append('file', blob, `candidate.${ext}`);
  form.append('model', GROQ_STT_MODEL);
  form.append('response_format', 'json');
  form.append('temperature', '0');

  const langCode = speechLocale?.split('-')[0]?.toLowerCase();
  if (langCode && /^[a-z]{2}$/.test(langCode)) {
    form.append('language', langCode);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${groqKey}`,
      },
      body: form,
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Groq Whisper STT HTTP error:', res.status, errText.slice(0, 220));
      return null;
    }

    const data = (await res.json()) as { text?: string };
    const text = (data.text || '').trim();
    return text || null;
  } catch (err) {
    console.error('Groq Whisper STT exception:', err);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get('audio');
    const examSlug = String(formData.get('examSlug') || '');
    const panelId = String(formData.get('panelId') || '');
    const scenarioId = String(formData.get('scenarioId') || '');
    const phaseId = String(formData.get('phaseId') || '');
    const documentContext = String(formData.get('documentContext') || '');
    const transcriptRaw = String(formData.get('transcript') || '[]');

    if ((!examSlug && !panelId) || !audioFile || !(audioFile instanceof File)) {
      return NextResponse.json(
        { error: 'examSlug (or panelId) and audio recording are required.' },
        { status: 400 }
      );
    }

    if (audioFile.size < 100) {
      return NextResponse.json(
        { error: 'Audio recording was empty. Please speak for at least 1 second.' },
        { status: 400 }
      );
    }

    const resolved = await resolveExamPack(examSlug, panelId || undefined);
    if (!resolved) {
      return NextResponse.json({ error: 'Exam not found.' }, { status: 404 });
    }

    const guardRes = await checkServerCredits(req, {
      isAssessmentSession: resolved.isAssessmentSession,
    });
    if (guardRes) return guardRes;

    const { exam, panelDocumentContext } = resolved;
    const scenario =
      exam.scenarios.find((s) => s.id === scenarioId) || exam.scenarios[0];
    const phase =
      exam.phases.find((p) => p.id === phaseId) || exam.phases[0];

    let transcript: TranscriptTurn[] = [];
    try {
      transcript = JSON.parse(transcriptRaw) as TranscriptTurn[];
    } catch {
      transcript = [];
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const audioMimeType = normalizeAudioMime(audioFile.type, audioFile.name);
    const combinedDoc = [panelDocumentContext, documentContext.trim()]
      .filter(Boolean)
      .join('\n\n');

    // Primary STT: Groq Whisper Large v3 Turbo ($0.04/hr) -> text-only examiner LLM turn
    const whisperTranscript = await transcribeWithGroqWhisper(
      arrayBuffer,
      audioMimeType,
      exam.speechLocale
    );

    if (whisperTranscript) {
      const turnResult = await generateExaminerTurn({
        exam,
        scenario,
        phase,
        transcript,
        candidateMessage: whisperTranscript,
        documentContext: combinedDoc || undefined,
      });

      return NextResponse.json({
        ...turnResult,
        candidateTranscript: whisperTranscript,
        sttProvider: 'groq-whisper',
      });
    }

    // Fallback STT: Gemini native audio when Groq key is absent or Whisper fails
    const audioBase64 = Buffer.from(new Uint8Array(arrayBuffer)).toString('base64');
    const result = await generateExaminerVoiceTurn({
      exam,
      scenario,
      phase,
      transcript,
      audioBase64,
      audioMimeType,
      documentContext: combinedDoc || undefined,
    });

    return NextResponse.json({
      ...result,
      sttProvider: 'gemini-audio',
    });
  } catch (err) {
    console.error('Error in /api/exam/voice-turn:', err);
    const message =
      err instanceof Error ? err.message : 'Failed to process native voice turn.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
