import { NextRequest, NextResponse } from 'next/server';
import { getExamBySlug } from '@/lib/exams';
import { generateExaminerTurn } from '@/lib/ai/gemini';
import { TranscriptTurn } from '@/lib/exams/types';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      examSlug?: string;
      scenarioId?: string;
      phaseId?: string;
      transcript?: TranscriptTurn[];
      candidateMessage?: string;
      documentContext?: string;
    };

    if (!body.examSlug || !body.candidateMessage?.trim()) {
      return NextResponse.json(
        { error: 'examSlug and candidateMessage are required.' },
        { status: 400 }
      );
    }

    const exam = getExamBySlug(body.examSlug);
    if (!exam) {
      return NextResponse.json({ error: 'Exam not found.' }, { status: 404 });
    }

    const scenario =
      exam.scenarios.find((s) => s.id === body.scenarioId) || exam.scenarios[0];
    const phase =
      exam.phases.find((p) => p.id === body.phaseId) || exam.phases[0];

    const result = await generateExaminerTurn({
      exam,
      scenario,
      phase,
      transcript: body.transcript || [],
      candidateMessage: body.candidateMessage.trim(),
      documentContext: body.documentContext,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error('Error in /api/exam/turn:', err);
    return NextResponse.json(
      { error: 'Failed to generate examiner response.' },
      { status: 500 }
    );
  }
}
