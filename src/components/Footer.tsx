import Link from 'next/link';
import { getAllExams } from '@/lib/exams';

export default function Footer() {
  const exams = getAllExams();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-inner" style={{ marginBottom: 24 }}>
          <div>
            <Link href="/" className="brand-mark" style={{ fontSize: '1.2rem' }}>
              <span className="brand-crest" style={{ width: 24, height: 24, fontSize: '0.85rem' }}>
                V
              </span>
              <span>VivaBench</span>
            </Link>
            <p style={{ marginTop: 8, maxWidth: 420, fontSize: '0.84rem' }}>
              Independent AI voice simulator for high-stakes oral examinations. Not affiliated with
              Goethe-Institut, GMC, IHK, or regional ministries.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
            {exams.map((exam) => (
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
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
          }}
        >
          <span>© 2026 VivaBench. Built for oral exam mastery.</span>
          <div style={{ display: 'flex', gap: 18 }}>
            <Link href="/pricing">Pricing</Link>
            <Link href="/dashboard">Dashboard</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
