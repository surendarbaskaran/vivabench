import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Clock, Mail, MapPin, ShieldCheck } from 'lucide-react';
import ContactForm from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Reach the VocaBench support and billing team for Razorpay payment inquiries, refund requests, institutional partnerships, and technical assistance.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <section className="section" style={{ paddingTop: 40 }}>
      <div className="container" style={{ maxWidth: 920 }}>
        <Link
          href="/"
          className="nav-link"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 20 }}
        >
          <ArrowLeft size={15} /> Back to VocaBench
        </Link>

        <div className="card-elevated" style={{ padding: '32px 36px' }}>
          <span className="tag tag-accent" style={{ marginBottom: 12 }}>
            <Mail size={13} /> Support &amp; Grievance Desk
          </span>

          <h1 className="font-display" style={{ fontSize: '2.1rem', fontWeight: 700, marginBottom: 10 }}>
            Contact VocaBench
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 28, maxWidth: 660 }}>
            Need help with a mock examination, Razorpay payment, refund request, or university /
            recruiting panel setup? Our team responds within 24 business hours.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16,
              marginBottom: 28,
            }}
          >
            <div className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <Mail size={16} color="var(--accent)" />
                <strong>Support &amp; Billing Email</strong>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                <a href="mailto:support@vocabench.com" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                  support@vocabench.com
                </a>
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>
                Privacy &amp; Grievance: privacy@vocabench.com
              </p>
            </div>

            <div className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <Clock size={16} color="var(--accent)" />
                <strong>Operating Hours</strong>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Monday – Saturday, 09:00 – 19:00 IST
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>
                Typical response time: under 24 hours
              </p>
            </div>

            <div className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <MapPin size={16} color="var(--accent)" />
                <strong>Registered Business</strong>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                VocaBench Digital Education Services
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>
                Chennai, Tamil Nadu, India
              </p>
            </div>
          </div>

          <div
            style={{
              borderTop: '1px solid var(--border)',
              paddingTop: 24,
              marginBottom: 20,
            }}
          >
            <h2 className="font-display" style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 14 }}>
              Send a Direct Inquiry
            </h2>
            <ContactForm />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.84rem',
              color: 'var(--text-muted)',
              paddingTop: 14,
              borderTop: '1px solid var(--border)',
              flexWrap: 'wrap',
            }}
          >
            <ShieldCheck size={15} color="var(--accent)" />
            <span>
              Related policies:{' '}
              <Link href="/terms" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                Terms &amp; Conditions
              </Link>{' '}
              ·{' '}
              <Link href="/privacy" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                Privacy Policy
              </Link>{' '}
              ·{' '}
              <Link href="/refund-policy" style={{ color: 'var(--accent)', fontWeight: 600 }}>
                Refund &amp; Cancellation Policy
              </Link>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
