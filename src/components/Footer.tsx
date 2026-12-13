import Link from 'next/link';
import { getAllExams } from '@/lib/exams';

export default function Footer() {
  const exams = getAllExams();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-inner" style={{ marginBottom: 24 }}>
          <div>
            <Link href="/" className="brand-mark" style={{ fontSize: '1.24rem' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo-mark.png"
                alt="VocaBench logo"
                className="brand-logo-img brand-light-only"
                style={{ width: 32, height: 32 }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo-mark-dark.png"
                alt="VocaBench logo"
                className="brand-logo-img brand-dark-only"
                style={{ width: 32, height: 32 }}
              />
              <span className="brand-wordmark">vocabench</span>
            </Link>
            <p style={{ marginTop: 8, maxWidth: 420, fontSize: '0.84rem' }}>
              Independent AI voice simulator &amp; oral evaluation platform. Not affiliated with
              Goethe-Institut, GMC, IHK, or regional ministries.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
            {exams.slice(0, 5).map((exam) => (
              <Link
                key={exam.slug}
                href={`/exams/${exam.slug}`}
                className="nav-link"
                style={{ fontSize: '0.84rem' }}
              >
                {exam.shortTitle}
              </Link>
            ))}
          </div>
        </div>

        <div
          className="footer-inner"
          style={{
            paddingTop: 18,
            borderTop: '1px solid var(--border)',
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
          }}
        >
          <span>© 2026 VocaBench. Built for oral exam mastery &amp; candidate evaluation.</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
            <Link href="/studio">Persona Studio</Link>
            <Link href="/evaluator">Evaluator Hub</Link>
            <Link href="/pricing">Pricing</Link>
            <Link href="/terms">Terms &amp; Conditions</Link>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/refund-policy">Refund &amp; Cancellation Policy</Link>
            <Link href="/consent">Voice &amp; AI Consent</Link>
            <Link href="/contact">Contact Us</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
