import { NextRequest, NextResponse } from 'next/server';
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from '@/lib/supabase/server';

interface RateBucket {
  count: number;
  resetAt: number;
}

// Per-instance sliding window rate limiter to protect Gemini API quota from bots/spam
const ipBuckets = new Map<string, RateBucket>();

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  return req.headers.get('x-real-ip') || 'unknown';
}

export function checkRateLimit(
  req: NextRequest,
  keyPrefix: string,
  maxRequests = 35,
  windowMs = 15 * 60 * 1000
): NextResponse | null {
  const ip = getClientIp(req);
  const key = `${keyPrefix}:${ip}`;
  const now = Date.now();
  const existing = ipBuckets.get(key);

  if (!existing || now > existing.resetAt) {
    ipBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  existing.count += 1;
  if (existing.count > maxRequests) {
    return NextResponse.json(
      {
        error:
          'Too many requests in a short window. Please wait a few minutes before continuing.',
        code: 'RATE_LIMITED',
      },
      { status: 429 }
    );
  }
  return null;
}

/**
 * Enforces server-side credit check for authenticated Supabase users
 * (bypasses check for Pro Monthly unlimited plans or formal Evaluator Assessment links).
 */
export async function checkServerCredits(
  req: NextRequest,
  options?: { isAssessmentSession?: boolean }
): Promise<NextResponse | null> {
  const rateErr = checkRateLimit(req, 'exam-ai', 45, 15 * 60 * 1000);
  if (rateErr) return rateErr;

  if (options?.isAssessmentSession) {
    return null;
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return null;

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const admin = createAdminSupabaseClient();
    const db = admin || supabase;
    const { data: profile } = await db
      .from('profiles')
      .select('plan_type, credits_remaining')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile) return null;

    if (profile.plan_type !== 'pro-monthly' && (profile.credits_remaining ?? 0) <= 0) {
      return NextResponse.json(
        {
          error:
            'You have used all your available mock exam credits. Upgrade to an Exam Pass or Pro Unlimited to continue.',
          code: 'CREDITS_EXHAUSTED',
        },
        { status: 402 }
      );
    }
  } catch (err) {
    console.error('Non-fatal credit check error:', err);
  }

  return null;
}
