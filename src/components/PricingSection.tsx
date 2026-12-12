'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Globe, Lock, Sparkles, X } from 'lucide-react';
import {
  PRICING_BY_REGION,
  PricingRegion,
  RegionalPricing,
} from '@/lib/pricing/geo';

interface SelectedPlan {
  id: 'exam-pass' | 'pro-monthly';
  name: string;
  price: string;
  period: string;
  description: string;
}

interface PricingSectionProps {
  compact?: boolean;
}

export default function PricingSection({ compact = false }: PricingSectionProps) {
  const [region, setRegion] = useState<PricingRegion>('GLOBAL');
  const [detectedCountry, setDetectedCountry] = useState<string | null>(null);
  const [detectedByIp, setDetectedByIp] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlan | null>(null);

  useEffect(() => {
    let active = true;
    void fetch('/api/pricing/geo', { cache: 'no-store' })
      .then((r) => r.json())
      .then(
        (data: {
          countryCode?: string;
          region?: PricingRegion;
          detectedBy?: 'ip' | 'override' | 'default';
        }) => {
          if (!active) return;
          if (data.region && PRICING_BY_REGION[data.region]) {
            setRegion(data.region);
          }
          if (data.countryCode) {
            setDetectedCountry(data.countryCode);
          }
          setDetectedByIp(data.detectedBy === 'ip');
        }
      )
      .catch(() => {
        // default GLOBAL USD
      });

    return () => {
      active = false;
    };
  }, []);

  const pricing: RegionalPricing = PRICING_BY_REGION[region];

  const oneTimePlan: SelectedPlan = {
    id: 'exam-pass',
    name: 'Full Purchase (One-Time Exam Pass)',
    price: pricing.oneTimeFormatted,
    period: 'one-time payment',
    description:
      '15 full timed mocks across any oral exam track, thesis defense, or custom panel. Pay once, no subscription.',
  };

  const monthlyPlan: SelectedPlan = {
    id: 'pro-monthly',
    name: 'Pro Monthly Subscription',
    price: pricing.monthlyFormatted,
    period: 'per month',
    description:
      'Unlimited voice mocks across all 8 launch tracks, Persona Studio panels, and upcoming exams.',
  };

  return (
    <div>
      {/* IP-Detected Region Bar + Preview Switcher */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 22,
          padding: '10px 14px',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--bg-subtle)',
          border: '1px solid var(--border)',
          fontSize: '0.84rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)' }}>
          <Globe size={15} color="var(--accent)" />
          <span>
            Showing <strong>{pricing.label}</strong> pricing
            {detectedByIp && detectedCountry ? ` (detected from your IP: ${detectedCountry})` : ''}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(
            [
              { key: 'IN', label: 'India (₹)' },
              { key: 'EU', label: 'Europe (€)' },
              { key: 'GLOBAL', label: 'Global ($)' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setRegion(item.key)}
              className={`filter-tab ${region === item.key ? 'active' : ''}`}
              style={{ padding: '4px 10px', fontSize: '0.78rem' }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="pricing-grid">
        {/* Free Account Tier */}
        <div className="card pricing-card">
          <div>
            <span className="tag">Free Account (Beta Testing)</span>
            <div className="price-amount">
              {pricing.freeFormatted} <span className="price-period">/ forever</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Every free account starts with <strong>2 full mock exams</strong> to test the voice
              panel and rubric report.
            </p>
          </div>
          <ul className="feature-list">
            <li>
              <Check size={16} color="var(--accent)" /> <strong>2 free mock exams</strong> included
              on signup
            </li>
            <li>
              <Check size={16} color="var(--accent)" /> PDF, Word (.docx) &amp; TXT upload up to 20 MB
            </li>
            <li>
              <Check size={16} color="var(--accent)" /> Official pass/fail rubric score report
            </li>
          </ul>
          <Link
            href="/simulate/phd-thesis-viva?mode=diagnostic"
            className="btn btn-secondary"
          >
            Start Free (2 Mocks)
          </Link>
        </div>

        {/* One-Time Full Purchase */}
        <div className="card pricing-card featured">
          <div>
            <span className="tag tag-accent">
              <Sparkles size={12} /> Full Purchase · One-Time
            </span>
            <div className="price-amount">
              {pricing.oneTimeFormatted} <span className="price-period">one-time</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Built for candidates with an upcoming viva or exam date. Pay once, zero recurring
              charges.
            </p>
          </div>
          <ul className="feature-list">
            <li>
              <Check size={16} color="var(--accent)" /> 15 full-length timed mock simulations
            </li>
            <li>
              <Check size={16} color="var(--accent)" /> Complete domain-by-domain rubric scores
            </li>
            <li>
              <Check size={16} color="var(--accent)" /> Phrase corrections &amp; A+ model answers
            </li>
            <li>
              <Check size={16} color="var(--accent)" /> Custom 1-to-N Persona Studio access
            </li>
          </ul>
          {compact ? (
            <Link href="/pricing" className="btn btn-primary">
              Get Full Purchase ({pricing.oneTimeFormatted})
            </Link>
          ) : (
            <button
              type="button"
              id="checkout-exam-pass-btn"
              className="btn btn-primary"
              onClick={() => setSelectedPlan(oneTimePlan)}
            >
              Get Full Purchase ({pricing.oneTimeFormatted})
            </button>
          )}
        </div>

        {/* Monthly Subscription */}
        <div className="card pricing-card">
          <div>
            <span className="tag">Monthly Subscription</span>
            <div className="price-amount">
              {pricing.monthlyFormatted} <span className="price-period">/ month</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Unlimited daily voice rehearsal across all 8 launch tracks and upcoming exams.
            </p>
          </div>
          <ul className="feature-list">
            <li>
              <Check size={16} color="var(--accent)" /> Unlimited full mock exams every month
            </li>
            <li>
              <Check size={16} color="var(--accent)" /> All 8 tracks (PhD, Interviews, Goethe, PLAB 2, FSP, IHK, Oposiciones)
            </li>
            <li>
              <Check size={16} color="var(--accent)" /> Shareable Evaluation Links &amp; Evaluator Dashboard
            </li>
            <li>
              <Check size={16} color="var(--accent)" /> Cancel anytime in 1 click
            </li>
          </ul>
          {compact ? (
            <Link href="/pricing" className="btn btn-secondary">
              Choose Monthly ({pricing.monthlyFormatted}/mo)
            </Link>
          ) : (
            <button
              type="button"
              id="checkout-pro-monthly-btn"
              className="btn btn-secondary"
              onClick={() => setSelectedPlan(monthlyPlan)}
            >
              Start Monthly ({pricing.monthlyFormatted}/mo)
            </button>
          )}
        </div>
      </div>

      {/* Payment Gateway Coming Soon Modal */}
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
                <Lock size={12} /> Payment Gateway Integrating Soon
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

            <h2 className="font-display" style={{ fontSize: '1.55rem', fontWeight: 700, marginBottom: 6 }}>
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
                marginBottom: 16,
              }}
            >
              <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                Regional Price ({pricing.label})
              </span>
              <strong className="font-mono" style={{ fontSize: '1.2rem' }}>
                {selectedPlan.price}{' '}
                <span style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--text-muted)' }}>
                  ({selectedPlan.period})
                </span>
              </strong>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 18, lineHeight: 1.55 }}>
              <strong>{pricing.paymentMethodsNote}.</strong> During our current open testing phase,
              every free account automatically includes <strong>2 free mock exams</strong>—no card
              required.
            </p>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link
                href="/login"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setSelectedPlan(null)}
              >
                Sign In for 2 Free Mocks
              </Link>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setSelectedPlan(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
