import { NextResponse } from 'next/server';
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';

export async function GET() {
  if (!isSupabaseServerConfigured()) {
    return NextResponse.json({
      supabaseConfigured: false,
      authenticated: false,
      user: null,
      profile: null,
      attempts: [],
    });
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({
        supabaseConfigured: false,
        authenticated: false,
        user: null,
        profile: null,
        attempts: [],
      });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({
        supabaseConfigured: true,
        authenticated: false,
        user: null,
        profile: null,
        attempts: [],
      });
    }

    // Fetch profile (auto-provision via admin client if trigger hasn't run yet)
    let { data: profile } = await supabase
      .from('profiles')
      .select('id, email, plan_type, credits_remaining, updated_at')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile) {
      const admin = createAdminSupabaseClient();
      if (admin) {
        const { data: created } = await admin
          .from('profiles')
          .upsert({
            id: user.id,
            email: user.email || '',
            plan_type: 'free',
            credits_remaining: 2,
          })
          .select('id, email, plan_type, credits_remaining, updated_at')
          .single();
        profile = created;
      }
    }

    const { data: attempts } = await supabase
      .from('exam_attempts')
      .select(
        'id, exam_slug, exam_title, scenario_title, mode, duration_seconds, overall_score, max_score, percentage, verdict, transcript_json, evaluation_json, created_at'
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    return NextResponse.json({
      supabaseConfigured: true,
      authenticated: true,
      user: {
        id: user.id,
        email: user.email || '',
      },
      profile: profile || {
        id: user.id,
        email: user.email || '',
        plan_type: 'free',
        credits_remaining: 2,
      },
      attempts: (attempts || []).map((row) => ({
        id: row.id,
        examSlug: row.exam_slug,
        examTitle: row.exam_title,
        scenarioTitle: row.scenario_title,
        mode: row.mode,
        completedAt: row.created_at,
        durationSeconds: row.duration_seconds,
        transcript: row.transcript_json || [],
        evaluation: row.evaluation_json || {
          overallScore: Number(row.overall_score),
          maxScore: Number(row.max_score),
          percentage: row.percentage,
          verdict: row.verdict,
        },
      })),
    });
  } catch (err) {
    console.error('Error in GET /api/user/me:', err);
    return NextResponse.json(
      { error: 'Failed to fetch user session' },
      { status: 500 }
    );
  }
}
