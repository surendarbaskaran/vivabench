import { NextRequest, NextResponse } from 'next/server';
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from '@/lib/supabase/server';
import { CustomPanelRecord } from '@/lib/panels/converter';
import { checkRateLimit } from '@/lib/security/guard';

const ALLOWED_DECISIONS = new Set(['pending', 'shortlisted', 'rejected']);

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json(
        { error: 'Database not configured.' },
        { status: 503 }
      );
    }

    const { data, error } = await admin
      .from('custom_panels')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json(
        { error: 'Assessment or custom panel not found.' },
        { status: 404 }
      );
    }

    const panel: CustomPanelRecord = {
      id: data.id,
      organizationName: data.organization_name || '',
      title: data.title,
      topicBrief: data.topic_brief,
      language: data.language,
      speechLocale: data.speech_locale,
      durationMinutes: data.duration_minutes,
      panelMode: data.panel_mode,
      voiceOnlyLock: Boolean(data.voice_only_lock),
      hideScoreFromCandidate: Boolean(data.hide_score_from_candidate),
      documentContext: data.document_context || undefined,
      panelists: data.panelists_json || [],
      rubric: data.rubric_json || [],
      createdAt: data.created_at,
    };

    return NextResponse.json({ panel });
  } catch (err) {
    console.error('Error in GET /api/panels/[id]:', err);
    return NextResponse.json(
      { error: 'Failed to load custom panel.' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const rateErr = checkRateLimit(req, 'panel-decision', 40, 15 * 60 * 1000);
    if (rateErr) return rateErr;

    const { id } = await context.params;
    const body = (await req.json()) as {
      submissionId?: string;
      decision?: 'pending' | 'shortlisted' | 'rejected';
    };

    if (!body.submissionId || !body.decision || !ALLOWED_DECISIONS.has(body.decision)) {
      return NextResponse.json(
        { error: 'Valid submissionId and decision (pending, shortlisted, or rejected) are required.' },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const admin = createAdminSupabaseClient();
    if (!supabase || !admin) {
      return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify ownership of the panel
    const { data: panel } = await admin
      .from('custom_panels')
      .select('id, creator_user_id')
      .eq('id', id)
      .maybeSingle();

    if (!panel || panel.creator_user_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await admin
      .from('assessment_submissions')
      .update({ decision: body.decision })
      .eq('id', body.submissionId)
      .eq('panel_id', id);

    return NextResponse.json({ ok: true, decision: body.decision });
  } catch (err) {
    console.error('Error in PATCH /api/panels/[id]:', err);
    return NextResponse.json(
      { error: 'Failed to update submission decision.' },
      { status: 500 }
    );
  }
}
