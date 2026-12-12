import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Notice | VivaBench',
  description:
    'How VivaBench processes voice recordings, uploaded PDF/Word/Text documents, exam transcripts, and first-party analytics under GDPR and the India DPDP Act.',
};

export default function PrivacyPage() {
  return (
    <section className="section" style={{ paddingTop: 40 }}>
      <div className="container" style={{ maxWidth: 820 }}>
        <Link
          href="/"
          className="nav-link"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 20 }}
        >
          <ArrowLeft size={15} /> Back to VivaBench
        </Link>

        <div className="card-elevated" style={{ padding: '32px 36px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <span className="tag tag-accent">
              <ShieldCheck size={13} /> GDPR &amp; India DPDP Act Aligned
            </span>
            <span className="tag">Effective: December 2026</span>
          </div>

          <h1 className="font-display" style={{ fontSize: '2.1rem', fontWeight: 700, marginBottom: 14 }}>
            Privacy Notice
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>
            VivaBench is built for high-stakes oral exam preparation and structured candidate
            evaluations. This notice explains clearly what data we collect, how it is processed,
            and your rights to access or delete it.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <section>
              <h2 className="font-display" style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 8 }}>
                1. Information We Process
              </h2>
              <ul className="cue-list">
                <li>
                  <strong>Account Information:</strong> Email address, authentication ID, active
                  plan tier, and remaining credits stored securely in Supabase Postgres.
                </li>
                <li>
                  <strong>Voice &amp; Audio Recordings:</strong> When you use Native Voice Mode,
                  short audio clips are transmitted over HTTPS to Google Gemini API solely to
                  transcribe your spoken turn and generate an examiner response. VivaBench does{' '}
                  <strong>not</strong> permanently store raw candidate audio files on disk.
                </li>
                <li>
                  <strong>Uploaded Documents (PDF, Word .docx, Text, Images):</strong> Uploaded
                  files (theses, resumes, job descriptions, project briefs) are parsed in memory to
                  extract text for your active session. Files are not retained on server disk.
                </li>
                <li>
                  <strong>Exam Transcripts &amp; Rubric Reports:</strong> For signed-in users,
                  session transcripts and rubric scores are stored in your private account history.
                  In <strong>Evaluator Assessment Mode</strong>, transcripts and scores are shared
                  with the organization/evaluator who issued your assessment link.
                </li>
                <li>
                  <strong>Behaviour &amp; Product Optimization Analytics:</strong> We collect
                  first-party product telemetry (e.g., page views, exam starts, voice vs. text
                  usage, completion rates, device class, and tab-switch counts in formal
                  evaluations) to fix bugs, improve audio latency, and optimize the user experience.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-display" style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 8 }}>
                2. Third-Party Sub-Processors
              </h2>
              <p style={{ fontSize: '0.93rem', color: 'var(--text-secondary)' }}>
                We rely on a minimal, vetted infrastructure stack: <strong>Vercel</strong> (global
                web hosting), <strong>Supabase</strong> (authentication and Postgres database with
                Row-Level Security), and <strong>Google Gemini API</strong> (AI examiner reasoning,
                speech synthesis, and OCR). We never sell your personal data, transcripts, or
                uploaded documents to data brokers or advertisers.
              </p>
            </section>

            <section>
              <h2 className="font-display" style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 8 }}>
                3. Data Retention &amp; Your Rights
              </h2>
              <p style={{ fontSize: '0.93rem', color: 'var(--text-secondary)' }}>
                Under the EU General Data Protection Regulation (GDPR) and India’s Digital Personal
                Data Protection (DPDP) Act, you have the right to access, export, correct, or
                permanently delete your account, transcripts, and evaluation records at any time.
                Guest/anonymous sessions stored in browser <code>localStorage</code> can be cleared
                instantly from your browser settings.
              </p>
            </section>

            <section>
              <h2 className="font-display" style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 8 }}>
                4. Related Consent &amp; Contact
              </h2>
              <p style={{ fontSize: '0.93rem', color: 'var(--text-secondary)' }}>
                For details on microphone recording and AI evaluation disclosures, please review our{' '}
                <Link href="/consent" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                  Voice &amp; AI Evaluation Consent Notice
                </Link>
                . For privacy or deletion requests, contact the VivaBench administrator at{' '}
                <strong>privacy@vivabench.app</strong>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
