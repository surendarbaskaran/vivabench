import { NextRequest, NextResponse } from 'next/server';
import { getExamBySlug } from '@/lib/exams';
import { generateExaminerVoiceTurn } from '@/lib/ai/gemini';
import { TranscriptTurn } from '@/lib/exams/types';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get('audio');
    const examSlug = String(formData.get('examSlug') || '');
    const scenarioId = String(formData.get('scenarioId') || '');
    const phaseId = String(formData.get('phaseId') || '');
    const documentContext = String(formData.get('documentContext') || '');
    const transcriptRaw = String(formData.get('transcript') || '[]');

    if (!examSlug || !audioFile || !(audioFile instanceof File)) {
      return NextResponse.json(
        { error: 'examSlug and audio recording are required.' },
        { status: 400 }
      );
    }

    const exam = getExamBySlug(examSlug);
    if (!exam) {
      return NextResponse.json({ error: 'Exam not found.' }, { status: 404 });
    }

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
    const audioMimeType = audioFile.type?.split(';')[0] || 'audio/webm';

    const result = await generateExaminerVoiceTurn({
      exam,
      scenario,
      phase,
      transcript,
      audioBase64,
      audioMimeType,
      documentContext: documentContext.trim() || undefined,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error('Error in /api/exam/voice-turn:', err);
    return NextResponse.json(
      { error: 'Failed to process native voice turn.' },
      { status: 500 }
    );
  }
}
