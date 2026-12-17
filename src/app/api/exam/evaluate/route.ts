import { NextRequest, NextResponse } from 'next/server';
import { evaluateExamTranscript } from '@/lib/ai/gemini';
import { TranscriptTurn } from '@/lib/exams/types';
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from '@/lib/supabase/server';
import { checkRateLimit, checkServerCredits } from '@/lib/security/guard';
import { resolveExamPack } from '@/lib/panels/resolve';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const rateErr = checkRateLimit(req, 'exam-eval', 30, 15 * 60 * 1000);
    if (rateErr) return rateErr;

    const body = (await req.json()) as {
      examSlug?: string;
      panelId?: string;
      scenarioId?: string;
      mode?: 'diagnostic' | 'full';
      durationSeconds?: number;
      transcript?: TranscriptTurn[];
      documentContext?: string;
    };

    if (!body.examSlug && !body.panelId) {
      return NextResponse.json(
        { error: 'examSlug or panelId is required.' },
        { status: 400 }
      );
    }

    const resolved = await resolveExamPack(body.examSlug, body.panelId);
    if (!resolved) {
      return NextResponse.json({ error: 'Exam not found.' }, { status: 404 });
    }

    const creditErr = await checkServerCredits(req, {
      isAssessmentSession: resolved.isAssessmentSession,
    });
    if (creditErr) return creditErr;

    const { exam, panelDocumentContext } = resolved;
    const scenario =
      exam.scenarios.find((s) => s.id === body.scenarioId) || exam.scenarios[0];

    const safeTranscript = Array.isArray(body.transcript) ? body.transcript.slice(0, 80) : [];
    const safeDocContext =
      typeof body.documentContext === 'string' ? body.documentContext.slice(0, 12000) : '';
    const combinedDoc = [panelDocumentContext, safeDocContext]
      .filter(Boolean)
      .join('\n\n')
      .slice(0, 16000);

    const evaluation = await evaluateExamTranscript(
      exam,
      scenario,
      safeTranscript,
      combinedDoc || undefined
    );

    // If user is authenticated in Supabase, persist attempt & deduct 1 credit server-side
    let persistedToDb = false;
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const admin = createAdminSupabaseClient();
          const dbClient = admin || supabase;

          await dbClient.from('exam_attempts').insert({
            user_id: user.id,
            exam_slug: exam.slug,
            exam_title: exam.title,
            scenario_title: scenario.title,
            mode: body.mode === 'full' ? 'full' : 'diagnostic',
            duration_seconds: Math.max(0, Math.min(7200, Math.round(body.durationSeconds || 0))),
            overall_score: evaluation.overallScore,
            max_score: evaluation.maxScore,
            percentage: evaluation.percentage,
            verdict: evaluation.verdict,
            transcript_json: safeTranscript,
            evaluation_json: evaluation,
          });
          persistedToDb = true;

          // Deduct 1 credit server-side if not on pro-monthly
          if (admin) {
            const { data: profile } = await admin
              .from('profiles')
              .select('plan_type, credits_remaining')
              .eq('id', user.id)
              .maybeSingle();

            if (profile && profile.plan_type !== 'pro-monthly') {
              await admin
                .from('profiles')
                .update({
                  credits_remaining: Math.max(0, (profile.credits_remaining || 0) - 1),
                  updated_at: new Date().toISOString(),
                })
                .eq('id', user.id);
            }
          }
        }
      }
    } catch (dbErr) {
      console.error('Non-fatal Supabase persistence error in /api/exam/evaluate:', dbErr);
    }

    return NextResponse.json({
      ...evaluation,
      persistedToDb,
    });
  } catch (err) {
    console.error('Error in /api/exam/evaluate:', err);
    return NextResponse.json(
      { error: 'Failed to evaluate exam transcript.' },
      { status: 500 }
    );
  }
}
