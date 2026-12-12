'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);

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
    router.refresh();
  };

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
          {userEmail ? (
            <>
              <Link href="/dashboard" className="btn btn-ghost btn-sm" id="nav-dashboard-btn">
                {userEmail.split('@')[0]}
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="btn btn-secondary btn-sm"
                id="nav-signout-btn"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm" id="nav-login-btn">
                Sign In
              </Link>
              <Link
                href="/simulate/phd-thesis-viva?mode=diagnostic"
                className="btn btn-primary btn-sm"
                id="nav-free-demo-btn"
              >
                Free 2-Min Mock
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
