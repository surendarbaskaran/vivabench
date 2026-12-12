'use client';

const SESSION_KEY = 'vivabench_sid_v1';
const LOCAL_EVENTS_KEY = 'vivabench_events_v1';

export type AnalyticsEventName =
  | 'page_view'
  | 'exam_selected'
  | 'doc_uploaded'
  | 'session_started'
  | 'voice_turn_sent'
  | 'text_turn_sent'
  | 'session_completed'
  | 'credit_gate_hit'
  | 'panel_created'
  | 'assessment_submitted'
  | 'tab_switched'
  | 'consent_accepted';

function getSessionId(): string {
  if (typeof window === 'undefined') return 'ssr';
  try {
    let sid = window.sessionStorage.getItem(SESSION_KEY);
    if (!sid) {
      sid = `vb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      window.sessionStorage.setItem(SESSION_KEY, sid);
    }
    return sid;
  } catch {
    return 'anon';
  }
}

function getDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const w = window.innerWidth;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

export function trackEvent(
  eventName: AnalyticsEventName,
  params?: {
    examSlug?: string;
    metadata?: Record<string, unknown>;
  }
): void {
  if (typeof window === 'undefined') return;

  const payload = {
    sessionId: getSessionId(),
    eventName,
    pagePath: window.location.pathname,
    examSlug: params?.examSlug || null,
    deviceType: getDeviceType(),
    metadata: params?.metadata || {},
    timestamp: new Date().toISOString(),
  };

  // Buffer latest 100 events locally for instant owner diagnostics
  try {
    const raw = window.localStorage.getItem(LOCAL_EVENTS_KEY);
    const prev = raw ? (JSON.parse(raw) as Array<typeof payload>) : [];
    window.localStorage.setItem(
      LOCAL_EVENTS_KEY,
      JSON.stringify([payload, ...prev].slice(0, 100))
    );
  } catch {
    // ignore storage errors
  }

  // Fire-and-forget to first-party server analytics endpoint
  try {
    const body = JSON.stringify(payload);
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics/event', blob);
    } else {
      void fetch('/api/analytics/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      });
    }
  } catch {
    // non-fatal
  }
}
