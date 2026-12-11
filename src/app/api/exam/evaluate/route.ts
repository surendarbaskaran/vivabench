import { NextRequest, NextResponse } from 'next/server';
import { getExamBySlug } from '@/lib/exams';
import { evaluateExamTranscript } from '@/lib/ai/gemini';
import { TranscriptTurn } from '@/lib/exams/types';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      examSlug?: string;
      scenarioId?: string;
      transcript?: TranscriptTurn[];
      documentContext?: string;
    };

    if (!body.examSlug) {
      return NextResponse.json(
        { error: 'examSlug is required.' },
        { status: 400 }
      );
    }

    const exam = getExamBySlug(body.examSlug);
    if (!exam) {
      return NextResponse.json({ error: 'Exam not found.' }, { status: 404 });
    }

    const scenario =
      exam.scenarios.find((s) => s.id === body.scenarioId) || exam.scenarios[0];

    const evaluation = await evaluateExamTranscript(
      exam,
      scenario,
      body.transcript || [],
      body.documentContext
    );

    return NextResponse.json(evaluation);
  } catch (err) {
    console.error('Error in /api/exam/evaluate:', err);
    return NextResponse.json(
      { error: 'Failed to evaluate exam transcript.' },
      { status: 500 }
    );
  }
}
