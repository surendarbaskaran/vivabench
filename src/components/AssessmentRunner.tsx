'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Users } from 'lucide-react';
import { CustomPanelRecord, customPanelToExamPack } from '@/lib/panels/converter';
import { EvaluationResult, TranscriptTurn } from '@/lib/exams/types';
import ExamRoom from '@/components/ExamRoom';
import { trackEvent } from '@/lib/analytics';

interface AssessmentRunnerProps {
  panelId: string;
}

export default function AssessmentRunner({ panelId }: AssessmentRunnerProps) {
  const [panel, setPanel] = useState<CustomPanelRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [enteredRoom, setEnteredRoom] = useState(false);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);

  useEffect(() => {
    let active = true;
    void fetch(`/api/panels/${encodeURIComponent(panelId)}`)
      .then(async (res) => {
        const data = (await res.json()) as { panel?: CustomPanelRecord; error?: string };
        if (!active) return;
        if (!res.ok || !data.panel) {
          setError(data.error || 'Assessment panel not found.');
        } else {
          setPanel(data.panel);
          if (data.panel.panelMode === 'practice') {
            setEnteredRoom(true);
          }
        }
      })
      .catch(() => {
        if (active) setError('Could not load this assessment link.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [panelId]);

  // Monitor tab switches during active formal evaluation for evaluator integrity signals
  useEffect(() => {
    if (!enteredRoom || panel?.panelMode !== 'evaluation') return;

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        setTabSwitchCount((c) => c + 1);
        trackEvent('tab_switched', {
          examSlug: `custom-${panelId}`,
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [enteredRoom, panel?.panelMode, panelId]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '72px 24px', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading oral examination panel...</p>
      </div>
    );
  }

  if (error || !panel) {
    return (
      <div className="container" style={{ padding: '72px 24px', maxWidth: 640 }}>
        <div className="card-elevated" style={{ padding: 32, textAlign: 'center' }}>
          <h1 className="section-title" style={{ fontSize: '1.5rem', marginBottom: 10 }}>
            Panel Not Found
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
            {error || 'This assessment link may have expired or does not exist.'}
          </p>
          <Link href="/studio" className="btn btn-primary">
            Build Your Own Panel in Persona Studio
          </Link>
        </div>
      </div>
    );
  }

  const examPack = customPanelToExamPack(panel);

  if (!enteredRoom && panel.panelMode === 'evaluation') {
    const canProceed =
      candidateName.trim().length >= 2 &&
      candidateEmail.includes('@') &&
      consentAccepted;

    return (
      <div className="container" style={{ padding: '48px 24px 72px', maxWidth: 720 }}>
        <div className="card-elevated" style={{ padding: 34 }}>
          <p className="eyebrow">
            {panel.organizationName || 'VivaBench Formal Oral Evaluation'}
          </p>
          <h1 className="section-title" style={{ fontSize: '1.8rem', marginBottom: 10 }}>
            {panel.title}
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20, lineHeight: 1.6 }}>
            {panel.topicBrief}
          </p>

          <div
            className="card"
            style={{
              padding: 16,
              background: 'var(--bg-subtle)',
              marginBottom: 22,
              display: 'flex',
              gap: 16,
              flexWrap: 'wrap',
              fontSize: '0.86rem',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Users size={15} color="var(--accent)" />
              <strong>{panel.panelists.length}</strong> AI Panelist
              {panel.panelists.length > 1 ? 's' : ''}
            </span>
            <span>
              Duration: <strong>{panel.durationMinutes} min</strong>
            </span>
            <span>
              Language: <strong>{panel.language}</strong>
            </span>
            {panel.voiceOnlyLock && (
              <span className="tag tag-accent">Voice-Only Required</span>
            )}
          </div>

          <div style={{ display: 'grid', gap: 14, marginBottom: 20 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6 }}>
                Candidate Full Name *
              </label>
              <input
                type="text"
                required
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                placeholder="Enter your full name"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  fontSize: '0.94rem',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 6 }}>
                Candidate Email *
              </label>
              <input
                type="email"
                required
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                placeholder="you@example.com"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  fontSize: '0.94rem',
                }}
              />
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: 14,
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
                background: 'var(--bg-subtle)',
                fontSize: '0.86rem',
                lineHeight: 1.5,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                style={{ marginTop: 3 }}
              />
              <span>
                I consent to microphone recording, AI-assisted transcription &amp; rubric evaluation,
                and sharing my transcript and summary with the evaluator, in accordance with the{' '}
                <Link href="/consent" target="_blank" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                  Voice &amp; AI Evaluation Consent Notice
                </Link>{' '}
                and{' '}
                <Link href="/privacy" target="_blank" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                  Privacy Notice
                </Link>
                .
              </span>
            </label>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
            disabled={!canProceed}
            onClick={() => {
              trackEvent('consent_accepted', {
                examSlug: `custom-${panel.id}`,
                metadata: { panelMode: panel.panelMode },
              });
              setEnteredRoom(true);
            }}
          >
            <ShieldCheck size={17} /> Accept Consent &amp; Enter Examination Room
          </button>
        </div>
      </div>
    );
  }

  return (
    <ExamRoom
      exam={examPack}
      initialMode="full"
      panelId={panel.id}
      voiceOnlyLock={panel.voiceOnlyLock}
      isAssessmentMode={panel.panelMode === 'evaluation'}
      onCustomFinish={
        panel.panelMode === 'evaluation'
          ? async ({
              transcript,
              durationSeconds,
              documentContext,
            }: {
              transcript: TranscriptTurn[];
              durationSeconds: number;
              documentContext: string;
            }) => {
              const res = await fetch(`/api/panels/${encodeURIComponent(panel.id)}/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  candidateName,
                  candidateEmail,
                  consentAccepted,
                  durationSeconds,
                  tabSwitchCount,
                  transcript,
                  documentContext,
                }),
              });
              const data = (await res.json()) as {
                hideScoreFromCandidate?: boolean;
                evaluation?: EvaluationResult | null;
              };
              return {
                evaluation: data.evaluation ?? null,
                hideScore: Boolean(data.hideScoreFromCandidate),
              };
            }
          : undefined
      }
    />
  );
}
