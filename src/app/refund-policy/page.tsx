import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, RefreshCcw } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Refund and Cancellation Policy',
  description:
    'Transparent refund, cancellation, and failed-payment auto-refund policy for VocaBench Exam Passes and Monthly Unlimited Subscriptions.',
  alternates: { canonical: '/refund-policy' },
};

export default function RefundPolicyPage() {
  return (
    <section className="section" style={{ paddingTop: 40 }}>
      <div className="container" style={{ maxWidth: 840 }}>
        <Link
          href="/"
          className="nav-link"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 20 }}
        >
          <ArrowLeft size={15} /> Back to VocaBench
        </Link>

        <div className="card-elevated legal-prose" style={{ padding: '32px 36px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
            <span className="tag tag-accent">
              <RefreshCcw size={13} /> Clear &amp; Fair Billing
            </span>
            <span className="tag">Effective: December 2026</span>
          </div>

          <h1 className="font-display" style={{ fontSize: '2.1rem', fontWeight: 700, marginBottom: 14 }}>
            Refund and Cancellation Policy
          </h1>
          <p style={{ marginBottom: 26 }}>
            We want you to be confident in VocaBench before paying. Every new account includes{' '}
            <strong>4 free mock sessions</strong> to test voice latency, document uploads, and
            rubric grading before upgrading to a paid plan.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <section>
              <h2>1. One-Time Exam Pass (₹500 / €28 / $30)</h2>
              <ul className="cue-list">
                <li>
                  <strong>7-Day Unused Refund Guarantee:</strong> If you purchase a One-Time Exam
                  Pass and have <strong>not</strong> started any paid mock session using your pass
                  credits, you may request a 100% full refund within <strong>7 calendar days</strong>{' '}
                  of purchase.
                </li>
                <li>
                  <strong>Technical Failure Protection:</strong> If a verified platform outage or
                  billing error prevented you from using your Exam Pass, we will either restore
                  your credits or issue a full/pro-rata refund promptly.
                </li>
              </ul>
            </section>

            <section>
              <h2>2. Monthly Unlimited Subscription (₹250/mo / €9/mo / $10/mo)</h2>
              <ul className="cue-list">
                <li>
                  <strong>Cancel Anytime:</strong> You may cancel your monthly subscription at any
                  time prior to the next billing date from your account settings or by contacting{' '}
                  <strong>support@vocabench.com</strong>.
                </li>
                <li>
                  <strong>Access After Cancellation:</strong> Once cancelled, no further recurring
                  charges will be billed, and your unlimited access remains active until the end of
                  your current paid billing cycle.
                </li>
                <li>
                  <strong>First-Charge Grace Window:</strong> If you were charged accidentally on a
                  renewal and have not used the service during the new billing cycle, contact us
                  within <strong>48 hours</strong> for a full refund of that renewal charge.
                </li>
              </ul>
            </section>

            <section>
              <h2>3. Failed, Pending, or Duplicate Transactions</h2>
              <p>
                If your bank account, UPI, or card was debited during a failed or timed-out
                checkout session without your VocaBench plan activating, Razorpay or your issuing
                bank automatically reverses the amount. If you are charged twice for the same
                order, email us with your Order ID / Payment ID and we will refund the duplicate
                charge in full.
              </p>
            </section>

            <section>
              <h2>4. Refund Processing Timeline</h2>
              <p>
                Approved refunds are initiated within <strong>24–48 business hours</strong> and
                credited back to your original payment method (UPI, Credit/Debit Card, or Net
                Banking) within <strong>5–7 business days</strong>, depending on your bank or card
                issuer&rsquo;s settlement timeline.
              </p>
            </section>

            <section>
              <h2>5. How to Request a Refund or Cancellation</h2>
              <p>
                Submit your registered email address and Razorpay Payment ID / Order ID via our{' '}
                <Link href="/contact" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                  Contact Us
                </Link>{' '}
                page or email <strong>support@vocabench.com</strong> with the subject line{' '}
                <code>Refund Request</code>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
