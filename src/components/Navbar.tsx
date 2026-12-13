'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import ThemeToggle from '@/components/ThemeToggle';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const mobileOpen = openOnPath === pathname;

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    void supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email || null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserEmail(null);
    setOpenOnPath(null);
    router.refresh();
  };

  return (
    <header className="site-header">
      <div className="container nav-inner">
        <Link href="/" className="brand-mark" id="nav-brand-home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-mark.png"
            alt="VocaBench logo"
            className="brand-logo-img brand-light-only"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-mark-dark.png"
            alt="VocaBench logo"
            className="brand-logo-img brand-dark-only"
          />
          <span className="brand-wordmark">vocabench</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <Link
            href="/#exams"
            className={`nav-link ${pathname.startsWith('/exams') ? 'active' : ''}`}
          >
            Exam Tracks
          </Link>
          <Link
            href="/studio"
            className={`nav-link ${pathname === '/studio' ? 'active' : ''}`}
          >
            Persona Studio
          </Link>
          <Link
            href="/evaluator"
            className={`nav-link ${pathname === '/evaluator' ? 'active' : ''}`}
          >
            Evaluator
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
          <ThemeToggle />
          {userEmail ? (
            <>
              <Link
                href="/dashboard"
                className="btn btn-ghost btn-sm nav-desktop-only"
                id="nav-dashboard-btn"
              >
                {userEmail.split('@')[0]}
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="btn btn-secondary btn-sm nav-desktop-only"
                id="nav-signout-btn"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="btn btn-ghost btn-sm nav-desktop-only"
                id="nav-login-btn"
              >
                Sign In
              </Link>
              <Link
                href="/simulate/phd-thesis-viva?mode=diagnostic"
                className="btn btn-primary btn-sm"
                id="nav-free-demo-btn"
              >
                Free Mock
              </Link>
            </>
          )}

          <button
            type="button"
            className="btn btn-ghost btn-sm mobile-menu-btn"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setOpenOnPath((cur) => (cur === pathname ? null : pathname))}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-nav-drawer">
          <div className="container mobile-nav-inner">
            <Link
              href="/#exams"
              className="mobile-nav-link"
              onClick={() => setOpenOnPath(null)}
            >
              Exam Tracks
            </Link>
            <Link
              href="/studio"
              className="mobile-nav-link"
              onClick={() => setOpenOnPath(null)}
            >
              Persona Studio (1-to-N Builder)
            </Link>
            <Link
              href="/evaluator"
              className="mobile-nav-link"
              onClick={() => setOpenOnPath(null)}
            >
              Evaluator &amp; Analytics
            </Link>
            <Link
              href="/dashboard"
              className="mobile-nav-link"
              onClick={() => setOpenOnPath(null)}
            >
              Progress Dashboard
            </Link>
            <Link
              href="/pricing"
              className="mobile-nav-link"
              onClick={() => setOpenOnPath(null)}
            >
              Pricing
            </Link>

            <div className="mobile-nav-divider" />

            {userEmail ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  Signed in as <strong>{userEmail}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="btn btn-secondary btn-sm"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="btn btn-secondary"
                style={{ width: '100%' }}
                onClick={() => setOpenOnPath(null)}
              >
                Sign In / Create Free Account
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
