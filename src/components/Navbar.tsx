'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="container nav-inner">
        <Link href="/" className="brand-mark" id="nav-brand-home">
          <span className="brand-crest">V</span>
          <span>VivaBench</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <Link
            href="/#exams"
            className={`nav-link ${pathname.startsWith('/exams') ? 'active' : ''}`}
          >
            Exam Tracks
          </Link>
          <Link
            href="/dashboard"
            className={`nav-link ${pathname === '/dashboard' ? 'active' : ''}`}
          >
            Dashboard
          </Link>
          <Link
            href="/pricing"
            className={`nav-link ${pathname === '/pricing' ? 'active' : ''}`}
          >
            Pricing
          </Link>
        </nav>

        <div className="nav-actions">
          <Link href="/dashboard" className="btn btn-ghost btn-sm" id="nav-dashboard-btn">
            My Scores
          </Link>
          <Link
            href="/simulate/goethe-b1-sprechen?mode=diagnostic"
            className="btn btn-primary btn-sm"
            id="nav-free-demo-btn"
          >
            Free 2-Min Mock
          </Link>
        </div>
      </div>
    </header>
  );
}
