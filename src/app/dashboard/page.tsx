'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Award, Clock, Mic } from 'lucide-react';
import { SavedAttempt } from '@/lib/exams/types';
import { getSavedAttempts, getUserPlan, UserPlanState } from '@/lib/storage';

export default function DashboardPage() {
  const [attempts, setAttempts] = useState<SavedAttempt[]>([]);
  const [plan, setPlan] = useState<UserPlanState | null>(null);

  useEffect(() => {
    setAttempts(getSavedAttempts());
    setPlan(getUserPlan());
  }, []);

  const avgPercent =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + a.evaluation.percentage, 0) /
            attempts.length
        )
      : 0;

  const passCount = attempts.filter((a) => a.evaluation.verdict === 'Pass').length;

  return (
    <section className="section" style={{ paddingTop: 40 }}>
      <div className="container">
        <div className="section-header">
          <div>
            <p className="eyebrow">Candidate Progress</p>
            <h1 className="section-title" style={{ fontSize: 'clamp(1.9rem, 3vw, 2.5rem)' }}>
              Your Oral Exam Readiness
            </h1>
            <p className="section-sub">
              Every completed mock exam is graded against official rubrics and logged here.
            </p>
          </div>
          <Link href="/#exams" className="btn btn-primary" id="dashboard-new-mock">
            <Mic size={16} /> New Mock Exam
          </Link>
        </div>

        {/* Summary KPI Row */}
        <div className="steps-grid" style={{ marginBottom: 32 }}>
          <div className="card step-card">
            <span className="stat-label">Completed Simulations</span>
            <div className="font-serif" style={{ fontSize: '2.2rem', fontWeight: 600, marginTop: 6 }}>
              {attempts.length}
            </div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              {passCount} predicted pass(es)
            </div>
          </div>

          <div className="card step-card">
            <span className="stat-label">Average Rubric Score</span>
            <div
              className="font-serif"
              style={{ fontSize: '2.2rem', fontWeight: 600, marginTop: 6, color: 'var(--accent)' }}
            >
              {attempts.length > 0 ? `${avgPercent}%` : '—'}
            </div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Across all attempted tracks
            </div>
          </div>

          <div className="card step-card">
            <span className="stat-label">Active Access Plan</span>
            <div className="font-serif" style={{ fontSize: '1.6rem', fontWeight: 600, marginTop: 10 }}>
              {plan?.planType === 'pro-monthly'
                ? 'Pro Unlimited'
                : plan?.planType === 'exam-pass'
                ? `Exam Pass (${plan.creditsRemaining} left)`
                : `Free (${plan?.creditsRemaining ?? 2} demos left)`}
            </div>
            <Link
              href="/pricing"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: '0.84rem',
                color: 'var(--accent)',
                fontWeight: 600,
                marginTop: 6,
              }}
            >
              Upgrade or add credits <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        {/* Attempt History */}
        <h2 className="font-serif" style={{ fontSize: '1.5rem', marginBottom: 16 }}>
          Recent Mock Attempts
        </h2>

        {attempts.length === 0 ? (
          <div className="card" style={{ padding: 36, textAlign: 'center' }}>
            <Award size={32} color="var(--accent)" style={{ marginBottom: 12 }} />
            <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>No mock exams recorded yet</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 20, fontSize: '0.92rem' }}>
              Take a free 2-minute diagnostic to see your baseline score and exact phrase fixes.
            </p>
            <Link
              href="/simulate/goethe-b1-sprechen?mode=diagnostic"
              className="btn btn-primary"
              id="dashboard-first-mock"
            >
              Try Goethe B1 Free Diagnostic
            </Link>
          </div>
        ) : (
          <div className="phase-list">
            {attempts.map((attempt) => (
              <article key={attempt.id} className="card" style={{ padding: 20 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 16,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                      <span
                        className={`tag ${
                          attempt.evaluation.verdict === 'Pass'
                            ? 'tag-accent'
                            : attempt.evaluation.verdict === 'Borderline'
                            ? 'tag-warn'
                            : 'tag-danger'
                        }`}
                      >
                        {attempt.evaluation.verdict} · {attempt.evaluation.percentage}%
                      </span>
                      <span className="tag">{attempt.mode === 'full' ? 'Full Mock' : '2-Min Diagnostic'}</span>
                      <span className="tag">
                        <Clock size={12} /> {Math.round(attempt.durationSeconds / 60)}m
                      </span>
                    </div>
                    <strong style={{ fontSize: '1.05rem' }}>{attempt.examTitle}</strong>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      {attempt.scenarioTitle} · {new Date(attempt.completedAt).toLocaleDateString()}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div className="font-mono" style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--accent)' }}>
                      {attempt.evaluation.overallScore}/{attempt.evaluation.maxScore}
                    </div>
                    <Link
                      href={`/simulate/${attempt.examSlug}?mode=full`}
                      className="btn btn-secondary btn-sm"
                    >
                      Retake
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
