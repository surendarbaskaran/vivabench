import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Mic } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Voice & AI Evaluation Consent | VivaBench',
  description:
    'Explicit consent disclosures for microphone voice recording, AI transcription, automated rubric scoring, and evaluator sharing on VivaBench.',
};

export default function ConsentPage() {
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
              <Mic size={13} /> Informed Consent Disclosure
            </span>
            <span className="tag">Practice &amp; Evaluation Modes</span>
          </div>

          <h1 className="font-display" style={{ fontSize: '2.1rem', fontWeight: 700, marginBottom: 14 }}>
            Voice, Document &amp; AI Evaluation Consent
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 26 }}>
            Before participating in an oral simulation or a recruiter/university evaluation on
            VivaBench, please review what you are consenting to:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="card" style={{ padding: 20, background: 'var(--bg-subtle)' }}>
              <strong style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <CheckCircle2 size={17} color="var(--accent)" /> 1. Microphone &amp; Voice Processing
              </strong>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                When you click <strong>Speak</strong>, your browser records audio only while the
                recording indicator is active. Audio is transmitted securely to our AI service
                provider (Google Gemini) for speech-to-text transcription and examiner response
                generation, and is not stored permanently after your turn completes.
              </p>
            </div>

            <div className="card" style={{ padding: 20, background: 'var(--bg-subtle)' }}>
              <strong style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <CheckCircle2 size={17} color="var(--accent)" /> 2. Uploaded Document Processing
              </strong>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                When you upload a PDF, Word (<code>.docx</code>), Text, or Image file, you confirm
                that you have permission to share its contents for oral practice or assessment.
                Avoid uploading sensitive government IDs or confidential third-party NDAs.
              </p>
            </div>

            <div className="card" style={{ padding: 20, background: 'var(--bg-subtle)' }}>
              <strong style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <CheckCircle2 size={17} color="var(--accent)" /> 3. Automated AI Rubric Scoring
              </strong>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                VivaBench uses automated AI models to estimate exam scores, highlight phrase
                improvements, and summarize candidate performance. Scores are advisory benchmarks
                and are not official certifications from Goethe-Institut, GMC, IHK, or any
                university unless explicitly endorsed by your evaluator.
              </p>
            </div>

            <div className="card" style={{ padding: 20, background: 'var(--bg-subtle)' }}>
              <strong style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <CheckCircle2 size={17} color="var(--accent)" /> 4. Evaluator Sharing &amp; Integrity Signals (Assessment Links)
              </strong>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
                If you enter via a shared <code>/assess/...</code> evaluation link, your name,
                email, spoken transcript, AI rubric summary, and lightweight session integrity
                signals (such as browser tab-switch counts and session duration) are shared with the
                evaluator who sent you the link. You may withdraw or decline before clicking{' '}
                <strong>Begin Assessment</strong>.
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: 26,
              paddingTop: 18,
              borderTop: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <Link href="/privacy" className="nav-link" style={{ color: 'var(--accent)' }}>
              Read full Privacy Notice →
            </Link>
            <Link href="/#exams" className="btn btn-primary btn-sm">
              Continue to VivaBench
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
