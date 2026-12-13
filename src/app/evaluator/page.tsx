'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Plus,
  XCircle,
} from 'lucide-react';
import { TranscriptTurn } from '@/lib/exams/types';

interface PanelRow {
  id: string;
  title: string;
  organization_name?: string;
  panel_mode: 'practice' | 'evaluation';
  language: string;
  duration_minutes: number;
  created_at: string;
}

interface SubmissionRow {
  id: string;
  panel_id: string;
  candidate_name: string;
  candidate_email: string;
  duration_seconds: number;
  tab_switch_count: number;
  overall_score: number;
  max_score: number;
  percentage: number;
  verdict: string;
  decision: 'pending' | 'shortlisted' | 'rejected';
  executive_summary: string;
  transcript_json: TranscriptTurn[];
  created_at: string;
}

interface AnalyticsBucket {
  eventName: string;
  count: number;
}

const EVENT_LABELS: Record<string, string> = {
  page_view: 'Page Views',
  doc_uploaded: 'Documents Uploaded',
  session_started: 'Sessions Started',
  voice_turn_sent: 'Voice Turns Sent',
  text_turn_sent: 'Text Turns Sent',
  session_completed: 'Sessions Completed',
  credit_gate_hit: 'Credit Gate Hits',
  panel_created: 'Custom Panels Created',
  assessment_submitted: 'Evaluations Submitted',
  consent_accepted: 'Consents Accepted',
  tab_switched: 'Tab Switch Alerts',
};

export default function EvaluatorDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [panels, setPanels] = useState<PanelRow[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsBucket[]>([]);
  const [expandedSubId, setExpandedSubId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    void fetch('/api/panels')
      .then((r) => r.json())
      .then(
        (data: {
          authenticated?: boolean;
          userEmail?: string;
          panels?: PanelRow[];
          submissions?: SubmissionRow[];
          analyticsSummary?: AnalyticsBucket[];
        }) => {
          setAuthenticated(Boolean(data.authenticated));
          setUserEmail(data.userEmail || null);
          setPanels(data.panels || []);
          setSubmissions(data.submissions || []);
          setAnalytics(data.analyticsSummary || []);
        }
      )
      .finally(() => setLoading(false));
  }, []);

  const panelTitleMap = new Map(panels.map((p) => [p.id, p.title]));

  const handleDecision = async (
    panelId: string,
    submissionId: string,
    decision: 'shortlisted' | 'rejected'
  ) => {
    setSubmissions((prev) =>
      prev.map((s) => (s.id === submissionId ? { ...s, decision } : s))
    );
    await fetch(`/api/panels/${encodeURIComponent(panelId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionId, decision }),
    });
  };

  const copyPanelLink = async (id: string) => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/assess/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '72px 24px', textAlign: 'center' }}>
        Loading Evaluator &amp; Behaviour Analytics Dashboard...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="container" style={{ padding: '72px 24px', maxWidth: 640 }}>
        <div className="card-elevated" style={{ padding: 34, textAlign: 'center' }}>
          <p className="eyebrow">Evaluator Portal</p>
          <h1 className="section-title" style={{ fontSize: '1.7rem', marginBottom: 10 }}>
            Sign in to view candidate evaluations &amp; analytics
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 22 }}>
            Create custom 1-to-N oral evaluation links, review candidate transcripts &amp; AI
            rubric scores, and monitor user behaviour funnels.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link href="/login?next=/evaluator" className="btn btn-primary">
              Sign In
            </Link>
            <Link href="/studio" className="btn btn-secondary">
              Try Persona Studio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 24px 72px', display: 'grid', gap: 28 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <p className="eyebrow">Evaluator &amp; Product Telemetry</p>
          <h1 className="section-title" style={{ marginBottom: 6 }}>
            Evaluator Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Signed in as <strong>{userEmail}</strong> · {panels.length} custom panel
            {panels.length === 1 ? '' : 's'} · {submissions.length} candidate submission
            {submissions.length === 1 ? '' : 's'}
          </p>
        </div>
        <Link href="/studio" className="btn btn-primary">
          <Plus size={16} /> New Custom Panel
        </Link>
      </div>

      {/* 7-Day User Behaviour Monitoring Funnel */}
      <section className="card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <Activity size={18} color="var(--accent)" />
          <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>
            User Behaviour &amp; Funnel Monitoring (Last 7 Days)
          </h2>
        </div>

        {analytics.length === 0 ? (
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            No telemetry events recorded yet. Events populate automatically as visitors browse,
            upload documents, speak, and complete sessions.
          </p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
              gap: 12,
            }}
          >
            {analytics.map((b) => (
              <div
                key={b.eventName}
                style={{
                  padding: 14,
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  background: 'var(--bg-subtle)',
                }}
              >
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                  {EVENT_LABELS[b.eventName] || b.eventName}
                </div>
                <div className="font-mono" style={{ fontSize: '1.45rem', fontWeight: 700 }}>
                  {b.count}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Created Custom Panels */}
      <section className="card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 14 }}>
          Your Custom Panels &amp; Shareable Assessment Links
        </h2>
        {panels.length === 0 ? (
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            You haven’t created a custom panel yet.{' '}
            <Link href="/studio" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              Open Persona Studio →
            </Link>
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {panels.map((p) => (
              <div
                key={p.id}
                style={{
                  padding: 16,
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 14,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <strong>{p.title}</strong>
                    <span className={`tag ${p.panel_mode === 'evaluation' ? 'tag-accent' : ''}`}>
                      {p.panel_mode === 'evaluation' ? 'Evaluation Link' : 'Practice'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {p.language} · {p.duration_minutes} min · ID: <code>{p.id}</code>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => void copyPanelLink(p.id)}
                  >
                    {copiedId === p.id ? <Check size={14} /> : <Copy size={14} />}
                    {copiedId === p.id ? 'Copied' : 'Copy Link'}
                  </button>
                  <Link href={`/assess/${p.id}`} className="btn btn-ghost btn-sm">
                    <ExternalLink size={14} /> Open
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Candidate Submissions */}
      <section className="card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 14 }}>
          Candidate Oral Evaluation Submissions
        </h2>
        {submissions.length === 0 ? (
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            No candidate submissions yet. Copy any Evaluation Link above and share it with
            candidates to receive ranked scores, summaries, and full transcripts here.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 14 }}>
            {submissions.map((sub) => {
              const isOpen = expandedSubId === sub.id;
              return (
                <div
                  key={sub.id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: 18,
                    background: '#fff',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 14,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '1rem' }}>{sub.candidate_name}</strong>
                        <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                          ({sub.candidate_email})
                        </span>
                        <span
                          className={`tag ${
                            sub.decision === 'shortlisted'
                              ? 'tag-accent'
                              : sub.decision === 'rejected'
                              ? 'tag-danger'
                              : ''
                          }`}
                        >
                          {sub.decision.toUpperCase()}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                        Panel: <strong>{panelTitleMap.get(sub.panel_id) || sub.panel_id}</strong> ·
                        Score:{' '}
                        <strong className="font-mono">
                          {sub.overall_score}/{sub.max_score} ({sub.percentage}%)
                        </strong>{' '}
                        · Verdict: <strong>{sub.verdict}</strong> · Tab switches:{' '}
                        <strong
                          style={{
                            color: sub.tab_switch_count > 1 ? 'var(--danger)' : 'var(--accent)',
                          }}
                        >
                          {sub.tab_switch_count}
                        </strong>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => void handleDecision(sub.panel_id, sub.id, 'shortlisted')}
                      >
                        <CheckCircle2 size={14} color="var(--accent)" /> Shortlist
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => void handleDecision(sub.panel_id, sub.id, 'rejected')}
                      >
                        <XCircle size={14} color="var(--danger)" /> Reject
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setExpandedSubId(isOpen ? null : sub.id)}
                      >
                        {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        {isOpen ? 'Hide Transcript' : 'Summary & Transcript'}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div
                      style={{
                        marginTop: 16,
                        paddingTop: 16,
                        borderTop: '1px solid var(--border)',
                        display: 'grid',
                        gap: 14,
                      }}
                    >
                      <div
                        style={{
                          padding: 14,
                          borderRadius: 'var(--radius-sm)',
                          background: 'var(--accent-soft)',
                          fontSize: '0.9rem',
                        }}
                      >
                        <strong>AI Executive Summary:</strong> {sub.executive_summary}
                      </div>

                      <div style={{ display: 'grid', gap: 8 }}>
                        <strong style={{ fontSize: '0.86rem' }}>Full Oral Transcript</strong>
                        {(sub.transcript_json || []).map((t, i) => (
                          <div
                            key={t.id || i}
                            style={{
                              padding: '10px 12px',
                              borderRadius: 'var(--radius-sm)',
                              background:
                                t.role === 'candidate' ? 'var(--bg-subtle)' : '#f8fafc',
                              fontSize: '0.86rem',
                            }}
                          >
                            <strong>
                              {t.role === 'candidate'
                                ? sub.candidate_name
                                : t.speakerName || 'Panel Examiner'}
                              :
                            </strong>{' '}
                            {t.text}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
