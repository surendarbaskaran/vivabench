import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description:
    'Terms of Service governing access to VocaBench AI oral examination simulations, uploaded study documents, regional pricing, and Razorpay payment processing.',
  alternates: { canonical: '/terms' },
};

export default function TermsPage() {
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
              <FileText size={13} /> Terms of Service
            </span>
            <span className="tag">Effective: December 2026</span>
          </div>

          <h1 className="font-display" style={{ fontSize: '2.1rem', fontWeight: 700, marginBottom: 14 }}>
            Terms and Conditions
          </h1>
          <p style={{ marginBottom: 26 }}>
            Welcome to <strong>VocaBench</strong> (accessible at{' '}
            <a href="https://vocabench.vercel.app" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              https://vocabench.vercel.app
            </a>
            ). By creating an account, uploading study materials, starting a voice simulation, or
            purchasing a plan, you agree to be bound by these Terms and Conditions.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <section>
              <h2>1. Scope of Service &amp; Independence Disclaimer</h2>
              <p>
                VocaBench is an independent AI-powered oral examination, PhD/thesis defense, and
                interview practice simulator. VocaBench is <strong>not</strong> affiliated with,
                endorsed by, or officially connected to the Goethe-Institut, General Medical
                Council (GMC / PLAB), IHK, regional German Ärztekammern (FSP), Spanish
                Oposiciones ministries, or any university examination board. Predicted scores and
                rubric feedback are for educational preparation only and do not guarantee an
                official examination outcome.
              </p>
            </section>

            <section>
              <h2>2. Accounts, Free Trial &amp; Fair Use</h2>
              <ul className="cue-list">
                <li>
                  Every new registered VocaBench account receives <strong>4 free mock sessions</strong>{' '}
                  so you can evaluate audio quality, document grounding, and rubric grading before
                  making any purchase.
                </li>
                <li>
                  You are responsible for keeping your login credentials confidential and ensuring
                  all information provided during registration is accurate.
                </li>
                <li>
                  Automated scraping, bulk account creation to abuse free mock credits, or
                  attempting to bypass rate limits or credit gates is strictly prohibited and may
                  result in immediate account suspension.
                </li>
              </ul>
            </section>

            <section>
              <h2>3. Pricing, Billing &amp; Payment Gateways</h2>
              <p>
                VocaBench offers regional pricing displayed in INR (₹) for users in India, EUR (€)
                for users in Europe, and USD ($) for global users. Payments in India are processed
                securely via <strong>Razorpay</strong> (supporting UPI, Credit/Debit Cards, Net
                Banking, and Wallets), and international payments are processed via authorized
                global payment partners. All prices are shown transparently prior to checkout.
                VocaBench never stores your raw card numbers, CVV, or banking passwords on its
                servers.
              </p>
            </section>

            <section>
              <h2>4. Cancellations &amp; Refunds</h2>
              <p>
                Purchases of our One-Time Exam Pass and Monthly Unlimited Subscription are governed
                by our{' '}
                <Link href="/refund-policy" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                  Refund and Cancellation Policy
                </Link>
                . Please review it prior to completing checkout.
              </p>
            </section>

            <section>
              <h2>5. User Content &amp; Intellectual Property</h2>
              <p>
                You retain 100% ownership of all documents (PDFs, Word files, theses, resumes,
                research papers) and spoken responses you submit to VocaBench. You grant VocaBench
                a limited, temporary license solely to parse your uploaded files and process your
                voice turns to deliver your simulation and grading report. All VocaBench software,
                rubric frameworks, branding, and UI assets remain the intellectual property of
                VocaBench.
              </p>
            </section>

            <section>
              <h2>6. Acceptable Conduct</h2>
              <p>
                You agree not to upload unlawful, infringing, malicious, or third-party confidential
                documents without authorization, and not to use VocaBench to cheat during a live,
                proctored official examination.
              </p>
            </section>

            <section>
              <h2>7. Limitation of Liability</h2>
              <p>
                VocaBench is provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo;
                basis. To the maximum extent permitted by applicable law, VocaBench shall not be
                liable for any indirect, incidental, or consequential damages, including exam
                retake fees, arising from use of or inability to use the platform. Our total
                aggregate liability for any claim shall not exceed the amount paid by you to
                VocaBench in the 3 months preceding the claim.
              </p>
            </section>

            <section>
              <h2>8. Governing Law &amp; Grievance Resolution</h2>
              <p>
                These Terms are governed by the laws of India. Any disputes shall be subject to the
                exclusive jurisdiction of competent courts in Chennai, Tamil Nadu, India. For
                billing, legal, or support inquiries, please reach us via our{' '}
                <Link href="/contact" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                  Contact Us
                </Link>{' '}
                page or email <strong>support@vocabench.com</strong>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
