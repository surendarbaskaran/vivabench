import { NextRequest, NextResponse } from 'next/server';
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from '@/lib/supabase/server';
import { checkRateLimit } from '@/lib/security/guard';

export async function POST(req: NextRequest) {
  try {
    const rateErr = checkRateLimit(req, 'analytics', 120, 15 * 60 * 1000);
    if (rateErr) return rateErr;

    const body = (await req.json()) as {
      sessionId?: string;
      eventName?: string;
      pagePath?: string;
      examSlug?: string | null;
      deviceType?: string;
      metadata?: Record<string, unknown>;
    };

    if (!body.eventName) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json({ ok: true, persisted: false });
    }

    let userId: string | null = null;
    try {
      const supabase = await createServerSupabaseClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        userId = user?.id || null;
      }
    } catch {
      userId = null;
    }

    let safeMetadata: Record<string, unknown> = {};
    if (body.metadata && typeof body.metadata === 'object' && !Array.isArray(body.metadata)) {
      try {
        if (JSON.stringify(body.metadata).length <= 2048) {
          safeMetadata = body.metadata;
        }
      } catch {
        safeMetadata = {};
      }
    }

    await admin.from('analytics_events').insert({
      session_id: String(body.sessionId || 'anon').slice(0, 80),
      user_id: userId,
      event_name: String(body.eventName).slice(0, 64),
      page_path: body.pagePath ? String(body.pagePath).slice(0, 200) : null,
      exam_slug: body.examSlug ? String(body.examSlug).slice(0, 80) : null,
      device_type: body.deviceType ? String(body.deviceType).slice(0, 20) : null,
      metadata_json: safeMetadata,
    });

    return NextResponse.json({ ok: true, persisted: true });
  } catch {
    return NextResponse.json({ ok: true, persisted: false });
  }
}
