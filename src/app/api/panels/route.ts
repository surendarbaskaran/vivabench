import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from '@/lib/supabase/server';
import { CustomPanelRecord } from '@/lib/panels/converter';
import { checkRateLimit } from '@/lib/security/guard';

export async function GET() {
  try {
    const supabase = await createServerSupabaseClient();
    const admin = createAdminSupabaseClient();

    if (!supabase || !admin) {
      return NextResponse.json({
        authenticated: false,
        panels: [],
        submissions: [],
        analyticsSummary: [],
      });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({
        authenticated: false,
        panels: [],
        submissions: [],
        analyticsSummary: [],
      });
    }

    const { data: panels } = await admin
      .from('custom_panels')
      .select('*')
      .eq('creator_user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30);

    const panelIds = (panels || []).map((p) => p.id);
    let submissions: Array<Record<string, unknown>> = [];

    if (panelIds.length > 0) {
      const { data: subs } = await admin
        .from('assessment_submissions')
        .select('*')
        .in('panel_id', panelIds)
        .order('created_at', { ascending: false })
        .limit(100);
      submissions = subs || [];
    }

    // Aggregate recent first-party analytics counts (last 7 days), scoped to the current user
    // unless the user is an explicitly configured platform admin.
    const adminEmails = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const isAdmin = Boolean(
      user.email && adminEmails.includes(user.email.toLowerCase())
    );

    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    let eventsQuery = admin
      .from('analytics_events')
      .select('event_name, device_type, exam_slug')
      .gte('created_at', since)
      .limit(1000);
    if (!isAdmin) {
      eventsQuery = eventsQuery.eq('user_id', user.id);
    }
    const { data: events } = await eventsQuery;

    const counts: Record<string, number> = {};
    for (const ev of events || []) {
      const name = String(ev.event_name || 'unknown');
      counts[name] = (counts[name] || 0) + 1;
    }

    return NextResponse.json({
      authenticated: true,
      userEmail: user.email,
      panels: panels || [],
      submissions,
      analyticsSummary: Object.entries(counts)
        .map(([eventName, count]) => ({ eventName, count }))
        .sort((a, b) => b.count - a.count),
    });
  } catch (err) {
    console.error('Error in GET /api/panels:', err);
    return NextResponse.json(
      { error: 'Failed to load evaluator dashboard.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const rateErr = checkRateLimit(req, 'panels-create', 20, 15 * 60 * 1000);
    if (rateErr) return rateErr;

    const body = (await req.json()) as Partial<CustomPanelRecord>;

    if (!body.title?.trim() || !body.topicBrief?.trim()) {
      return NextResponse.json(
        { error: 'Title and topic brief are required.' },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.panelists) || body.panelists.length === 0) {
      return NextResponse.json(
        { error: 'Add at least 1 examiner persona.' },
        { status: 400 }
      );
    }

    const panelId = `vp_${crypto.randomBytes(5).toString('hex')}`;
    const admin = createAdminSupabaseClient();
    const supabase = await createServerSupabaseClient();

    let creatorUserId: string | null = null;
    let creatorEmail: string | null = null;

    if (supabase) {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      creatorUserId = user?.id || null;
      creatorEmail = user?.email || null;
    }

    const record: CustomPanelRecord = {
      id: panelId,
      organizationName: body.organizationName?.trim() || '',
      title: body.title.trim(),
      topicBrief: body.topicBrief.trim(),
      language: body.language || 'English',
      speechLocale: body.speechLocale || 'en-US',
      durationMinutes: Math.max(3, Math.min(45, Number(body.durationMinutes) || 10)),
      panelMode: body.panelMode === 'evaluation' ? 'evaluation' : 'practice',
      voiceOnlyLock: Boolean(body.voiceOnlyLock),
      hideScoreFromCandidate: Boolean(body.hideScoreFromCandidate),
      documentContext: body.documentContext?.trim().slice(0, 12000) || undefined,
      panelists: body.panelists.slice(0, 5),
      rubric: body.rubric || [],
      createdAt: new Date().toISOString(),
    };

    let savedToDb = false;
    if (admin) {
      const { error } = await admin.from('custom_panels').insert({
        id: record.id,
        creator_user_id: creatorUserId,
        creator_email: creatorEmail,
        organization_name: record.organizationName || null,
        title: record.title,
        topic_brief: record.topicBrief,
        language: record.language,
        speech_locale: record.speechLocale,
        duration_minutes: record.durationMinutes,
        panel_mode: record.panelMode,
        voice_only_lock: record.voiceOnlyLock,
        hide_score_from_candidate: record.hideScoreFromCandidate,
        document_context: record.documentContext || null,
        panelists_json: record.panelists,
        rubric_json: record.rubric,
      });
      if (!error) {
        savedToDb = true;
      } else {
        console.error('Supabase custom_panels insert error:', error.message);
      }
    }

    return NextResponse.json({
      id: record.id,
      savedToDb,
      sharePath: `/assess/${record.id}`,
      panel: record,
    });
  } catch (err) {
    console.error('Error in POST /api/panels:', err);
    return NextResponse.json(
      { error: 'Failed to create custom persona panel.' },
      { status: 500 }
    );
  }
}
