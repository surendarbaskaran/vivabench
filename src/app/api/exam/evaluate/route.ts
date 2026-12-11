import { NextRequest, NextResponse } from 'next/server';
import { getExamBySlug } from '@/lib/exams';
import { evaluateExamTranscript } from '@/lib/ai/gemini';
import { TranscriptTurn } from '@/lib/exams/types';
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from '@/lib/supabase/server';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      examSlug?: string;
      scenarioId?: string;
      mode?: 'diagnostic' | 'full';
      durationSeconds?: number;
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
            duration_seconds: Math.max(0, Math.round(body.durationSeconds || 0)),
            overall_score: evaluation.overallScore,
            max_score: evaluation.maxScore,
            percentage: evaluation.percentage,
            verdict: evaluation.verdict,
            transcript_json: body.transcript || [],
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
