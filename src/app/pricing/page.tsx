'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Lock, Sparkles, X } from 'lucide-react';
import { setUserPlan } from '@/lib/storage';

interface PlanOption {
  id: 'exam-pass' | 'pro-monthly';
  name: string;
  price: string;
  period: string;
  credits: number;
  description: string;
}

const PLANS: PlanOption[] = [
  {
    id: 'exam-pass',
    name: 'One-Time Exam Pass',
    price: '€29',
    period: 'one-time payment',
    credits: 15,
    description: '15 full timed mocks across your target exam. No subscription.',
  },
  {
    id: 'pro-monthly',
    name: 'VivaBench Pro Monthly',
    price: '€19',
    period: 'per month',
    credits: 999,
    description: 'Unlimited mocks across all 5 launch exams & upcoming tracks.',
  },
];

export default function PricingPage() {
  const [selectedPlan, setSelectedPlan] = useState<PlanOption | null>(null);
  const [activatedMessage, setActivatedMessage] = useState<string | null>(null);

  const handleSandboxActivate = () => {
    if (!selectedPlan) return;
    setUserPlan({
      planType: selectedPlan.id,
      creditsRemaining: selectedPlan.credits,
      updatedAt: new Date().toISOString(),
    });
    setActivatedMessage(`${selectedPlan.name} unlocked locally for testing.`);
    setSelectedPlan(null);
  };

  return (
    <section className="section" style={{ paddingTop: 44 }}>
      <div className="container">
        <div style={{ maxWidth: 660, marginBottom: 36 }}>
          <p className="eyebrow">Simple, Exam-Aligned Pricing</p>
          <h1 className="hero-title" style={{ fontSize: 'clamp(2rem, 3.6vw, 2.9rem)', marginBottom: 14 }}>
            Cheaper than a single tutoring hour—and ready at 2 AM.
          </h1>
          <p className="hero-lead" style={{ marginBottom: 0 }}>
            Choose a one-time Exam Pass for a fixed test date, or Pro Monthly for unlimited
            rehearsal across every language and clinical track.
          </p>
        </div>

        {activatedMessage && (
          <div
            className="card"
            style={{
              padding: '14px 18px',
              marginBottom: 24,
              background: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <strong>{activatedMessage}</strong>
            <Link href="/dashboard" className="btn btn-primary btn-sm">
              Go to Dashboard
            </Link>
          </div>
        )}

        <div className="pricing-grid">
          <div className="card pricing-card">
            <div>
              <span className="tag">Free Diagnostic</span>
              <div className="price-amount">
                €0 <span className="price-period">/ forever</span>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Experience the voice examiner and rubric report before paying.
              </p>
            </div>
            <ul className="feature-list">
              <li>
                <Check size={16} color="var(--accent)" /> 2 free 2-minute diagnostic mocks
              </li>
              <li>
                <Check size={16} color="var(--accent)" /> Official pass/fail score forecast
              </li>
              <li>
                <Check size={16} color="var(--accent)" /> Works on desktop &amp; mobile browser
              </li>
            </ul>
            <Link href="/simulate/goethe-b1-sprechen?mode=diagnostic" className="btn btn-secondary">
              Start Free Now
            </Link>
          </div>

          <div className="card pricing-card featured">
            <div>
              <span className="tag tag-accent">
                <Sparkles size={12} /> Best for Single Exam Date
              </span>
              <div className="price-amount">
                €29 <span className="price-period">one-time</span>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                15 full timed simulations. Pay once, keep access until you pass.
              </p>
            </div>
            <ul className="feature-list">
              <li>
                <Check size={16} color="var(--accent)" /> 15 full-length timed mock exams
              </li>
              <li>
                <Check size={16} color="var(--accent)" /> Full domain-by-domain rubric scores
              </li>
              <li>
                <Check size={16} color="var(--accent)" /> Phrase corrections &amp; A+ model answers
              </li>
              <li>
                <Check size={16} color="var(--accent)" /> Zero recurring charges
              </li>
            </ul>
            <button
              type="button"
              id="checkout-exam-pass-btn"
              className="btn btn-primary"
              onClick={() => setSelectedPlan(PLANS[0])}
            >
              Get One-Time Exam Pass
            </button>
          </div>

          <div className="card pricing-card">
            <div>
              <span className="tag">Unlimited All-Access</span>
              <div className="price-amount">
                €19 <span className="price-period">/ month</span>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Unlimited daily voice practice across all current &amp; future exams.
              </p>
            </div>
            <ul className="feature-list">
              <li>
                <Check size={16} color="var(--accent)" /> Unlimited full mock exams
              </li>
              <li>
                <Check size={16} color="var(--accent)" /> All 5 launch tracks (DE, EN, ES)
              </li>
              <li>
                <Check size={16} color="var(--accent)" /> Priority access to new exam packs
              </li>
              <li>
                <Check size={16} color="var(--accent)" /> Cancel anytime in 1 click
              </li>
            </ul>
            <button
              type="button"
              id="checkout-pro-monthly-btn"
              className="btn btn-secondary"
              onClick={() => setSelectedPlan(PLANS[1])}
            >
              Start Pro Monthly
            </button>
          </div>
        </div>

        {/* Checkout Placeholder Modal (Ready for LemonSqueezy / Paddle / Stripe) */}
        {selectedPlan && (
          <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Checkout">
            <div className="card-elevated modal-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 16,
                }}
              >
                <span className="tag tag-accent">
                  <Lock size={12} /> Checkout Ready
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setSelectedPlan(null)}
                  aria-label="Close checkout modal"
                >
                  <X size={16} />
                </button>
              </div>

              <h2 className="font-serif" style={{ fontSize: '1.6rem', marginBottom: 6 }}>
                {selectedPlan.name}
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
                {selectedPlan.description}
              </p>

              <div
                className="card"
                style={{
                  padding: 14,
                  background: 'var(--bg-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 20,
                }}
              >
                <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Total due today</span>
                <strong className="font-mono" style={{ fontSize: '1.2rem' }}>
                  {selectedPlan.price}{' '}
                  <span style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--text-muted)' }}>
                    ({selectedPlan.period})
                  </span>
                </strong>
              </div>

              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 18 }}>
                Payment webhook placeholder: connect <strong>LemonSqueezy</strong>,{' '}
                <strong>Paddle</strong>, or <strong>Stripe</strong> when publishing live. For now,
                you can activate this plan locally to test the full experience.
              </p>

              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  id="modal-sandbox-unlock-btn"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={handleSandboxActivate}
                >
                  Activate Sandbox Plan
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSelectedPlan(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
