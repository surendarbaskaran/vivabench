import { NextRequest, NextResponse } from 'next/server';
import { generateExaminerVoiceTurn } from '@/lib/ai/gemini';
import { TranscriptTurn } from '@/lib/exams/types';
import { checkServerCredits } from '@/lib/security/guard';
import { resolveExamPack } from '@/lib/panels/resolve';

export const maxDuration = 60;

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
    const audioBase64 = Buffer.from(new Uint8Array(arrayBuffer)).toString('base64');
    const audioMimeType = normalizeAudioMime(audioFile.type, audioFile.name);
    const combinedDoc = [panelDocumentContext, documentContext.trim()]
      .filter(Boolean)
      .join('\n\n');

    const result = await generateExaminerVoiceTurn({
      exam,
      scenario,
      phase,
      transcript,
      audioBase64,
      audioMimeType,
      documentContext: combinedDoc || undefined,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error('Error in /api/exam/voice-turn:', err);
    const message =
      err instanceof Error ? err.message : 'Failed to process native voice turn.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
