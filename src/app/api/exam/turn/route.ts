import { NextRequest, NextResponse } from 'next/server';
import { generateExaminerTurn } from '@/lib/ai/gemini';
import { TranscriptTurn } from '@/lib/exams/types';
import { checkServerCredits } from '@/lib/security/guard';
import { resolveExamPack } from '@/lib/panels/resolve';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      examSlug?: string;
      panelId?: string;
      scenarioId?: string;
      phaseId?: string;
      transcript?: TranscriptTurn[];
      candidateMessage?: string;
      documentContext?: string;
    };

    if ((!body.examSlug && !body.panelId) || !body.candidateMessage?.trim()) {
      return NextResponse.json(
        { error: 'examSlug (or panelId) and candidateMessage are required.' },
        { status: 400 }
      );
    }

    const resolved = await resolveExamPack(body.examSlug, body.panelId);
    if (!resolved) {
      return NextResponse.json({ error: 'Exam not found.' }, { status: 404 });
    }

    const guardRes = await checkServerCredits(req, {
      isAssessmentSession: resolved.isAssessmentSession,
    });
    if (guardRes) return guardRes;

    const { exam, panelDocumentContext } = resolved;
    const scenario =
      exam.scenarios.find((s) => s.id === body.scenarioId) || exam.scenarios[0];
    const phase =
      exam.phases.find((p) => p.id === body.phaseId) || exam.phases[0];

    const combinedDoc = [panelDocumentContext, body.documentContext]
      .filter(Boolean)
      .join('\n\n');

    const result = await generateExaminerTurn({
      exam,
      scenario,
      phase,
      transcript: body.transcript || [],
      candidateMessage: body.candidateMessage.trim(),
      documentContext: combinedDoc || undefined,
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
