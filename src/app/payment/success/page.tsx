'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Receipt, Sparkles } from 'lucide-react';

function PaymentSuccessContent() {
  const params = useSearchParams();
  const plan = params.get('plan') || 'VocaBench Pro / Exam Pass';
  const paymentId = params.get('payment_id') || params.get('razorpay_payment_id');
  const orderId = params.get('order_id') || params.get('razorpay_order_id');
  const amount = params.get('amount');

  return (
    <div className="card-elevated" style={{ padding: '36px 32px', textAlign: 'center' }}>
      <div
        style={{
          width: 68,
          height: 68,
          borderRadius: '50%',
          background: 'var(--accent-soft)',
          border: '2px solid var(--accent-border)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 18,
        }}
      >
        <CheckCircle2 size={36} color="var(--accent)" />
      </div>

      <div style={{ marginBottom: 10 }}>
        <span className="tag tag-accent">
          <Sparkles size={13} /> Payment Confirmed
        </span>
      </div>

      <h1 className="font-display" style={{ fontSize: '2rem', fontWeight: 700, marginBottom: 10 }}>
        Your VocaBench access is active!
      </h1>
      <p
        style={{
          color: 'var(--text-secondary)',
          fontSize: '0.96rem',
          maxWidth: 500,
          margin: '0 auto 24px',
        }}
      >
        Thank you for upgrading. Your credits and unlimited mock access have been applied to your
        account, and a payment confirmation receipt has been sent to your email.
      </p>

      <div
        className="card"
        style={{
          padding: '18px 22px',
          textAlign: 'left',
          background: 'var(--bg-subtle)',
          marginBottom: 26,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontWeight: 700,
            fontSize: '0.88rem',
            marginBottom: 12,
            color: 'var(--text-primary)',
          }}
        >
          <Receipt size={16} color="var(--accent)" /> Transaction Summary
        </div>
        <div style={{ display: 'grid', gap: 8, fontSize: '0.88rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ color: 'var(--text-muted)' }}>Plan</span>
            <strong style={{ color: 'var(--text-primary)' }}>{plan}</strong>
          </div>
          {amount && (
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-muted)' }}>Amount Paid</span>
              <strong className="font-mono" style={{ color: 'var(--text-primary)' }}>
                {amount}
              </strong>
            </div>
          )}
          {paymentId && (
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-muted)' }}>Payment ID</span>
              <code className="font-mono" style={{ color: 'var(--text-primary)' }}>
                {paymentId}
              </code>
            </div>
          )}
          {orderId && (
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span style={{ color: 'var(--text-muted)' }}>Order ID</span>
              <code className="font-mono" style={{ color: 'var(--text-primary)' }}>
                {orderId}
              </code>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ color: 'var(--text-muted)' }}>Status</span>
            <strong style={{ color: 'var(--accent)' }}>Captured &amp; Activated</strong>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link href="/dashboard" className="btn btn-primary btn-lg" id="payment-success-dashboard">
          Go to Dashboard <ArrowRight size={17} />
        </Link>
        <Link href="/studio" className="btn btn-secondary btn-lg">
          Open Persona Studio
        </Link>
      </div>

      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 20 }}>
        Need an invoice or billing help?{' '}
        <Link href="/contact" style={{ color: 'var(--accent)', fontWeight: 600 }}>
          Contact Support
        </Link>{' '}
        ·{' '}
        <Link href="/refund-policy" style={{ color: 'var(--accent)', fontWeight: 600 }}>
          Refund Policy
        </Link>
      </p>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <section className="section" style={{ paddingTop: 48 }}>
      <div className="container" style={{ maxWidth: 620 }}>
        <Suspense
          fallback={
            <div className="card-elevated" style={{ padding: 36, textAlign: 'center' }}>
              Loading payment confirmation…
            </div>
          }
        >
          <PaymentSuccessContent />
        </Suspense>
      </div>
    </section>
  );
}
