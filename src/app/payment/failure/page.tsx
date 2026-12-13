'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle, HelpCircle, RotateCcw, ShieldAlert } from 'lucide-react';

function PaymentFailureContent() {
  const params = useSearchParams();
  const reason =
    params.get('reason') ||
    params.get('error_description') ||
    'Your payment was cancelled or could not be authorized by the bank.';
  const orderId = params.get('order_id') || params.get('razorpay_order_id');

  return (
    <div className="card-elevated" style={{ padding: '36px 32px', textAlign: 'center' }}>
      <div
        style={{
          width: 68,
          height: 68,
          borderRadius: '50%',
          background: 'var(--danger-soft)',
          border: '2px solid var(--coral-border)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 18,
        }}
      >
        <AlertCircle size={36} color="var(--danger)" />
      </div>

      <div style={{ marginBottom: 10 }}>
        <span
          className="tag"
          style={{
            background: 'var(--danger-soft)',
            color: 'var(--danger)',
            borderColor: 'var(--coral-border)',
          }}
        >
          <ShieldAlert size={13} /> Payment Not Completed
        </span>
      </div>

      <h1 className="font-display" style={{ fontSize: '2rem', fontWeight: 700, marginBottom: 10 }}>
        We couldn&rsquo;t complete your payment
      </h1>
      <p
        style={{
          color: 'var(--text-secondary)',
          fontSize: '0.96rem',
          maxWidth: 500,
          margin: '0 auto 22px',
        }}
      >
        {reason}
      </p>

      <div
        className="card"
        style={{
          padding: '16px 20px',
          textAlign: 'left',
          background: 'var(--bg-subtle)',
          marginBottom: 26,
          fontSize: '0.88rem',
          color: 'var(--text-secondary)',
        }}
      >
        <strong style={{ display: 'block', color: 'var(--text-primary)', marginBottom: 6 }}>
          Was money debited from your bank or UPI?
        </strong>
        <p style={{ margin: 0, lineHeight: 1.55 }}>
          Do not worry — if an amount was deducted on a failed or timed-out checkout, Razorpay and
          your bank automatically refund it to your original payment method within{' '}
          <strong>5–7 business days</strong>.
        </p>
        {orderId && (
          <p style={{ marginTop: 10, marginBottom: 0 }}>
            Reference Order ID: <code className="font-mono">{orderId}</code>
          </p>
        )}
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link href="/pricing" className="btn btn-primary btn-lg" id="payment-retry-btn">
          <RotateCcw size={16} /> Try Payment Again
        </Link>
        <Link href="/contact" className="btn btn-secondary btn-lg">
          <HelpCircle size={16} /> Contact Billing Support
        </Link>
      </div>

      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 20 }}>
        You still have your free mocks available on your account.{' '}
        <Link href="/dashboard" style={{ color: 'var(--accent)', fontWeight: 600 }}>
          Return to Dashboard
        </Link>
      </p>
    </div>
  );
}

export default function PaymentFailurePage() {
  return (
    <section className="section" style={{ paddingTop: 48 }}>
      <div className="container" style={{ maxWidth: 620 }}>
        <Suspense
          fallback={
            <div className="card-elevated" style={{ padding: 36, textAlign: 'center' }}>
              Loading payment status…
            </div>
          }
        >
          <PaymentFailureContent />
        </Suspense>
      </div>
    </section>
  );
}
