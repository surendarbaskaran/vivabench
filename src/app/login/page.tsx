'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, LogIn, Mail, UserPlus } from 'lucide-react';
import {
  getSupabaseBrowserClient,
  isSupabaseBrowserConfigured,
} from '@/lib/supabase/client';

function getSafeNextPath(): string {
  if (typeof window === 'undefined') return '/dashboard';
  const rawNext = new URLSearchParams(window.location.search).get('next');
  if (rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//')) {
    return rawNext;
  }
  return '/dashboard';
}

export default function LoginPage() {
  const router = useRouter();
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const configured = isSupabaseBrowserConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError(
        'Supabase keys are not configured in Vercel Environment Variables yet.'
      );
      return;
    }

    const nextPath = getSafeNextPath();
    setLoading(true);
    try {
      if (authMode === 'signup') {
        const { error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
              nextPath
            )}`,
          },
        });
        if (signUpErr) {
          setError(signUpErr.message);
        } else {
          setMessage(
            'Account created! Check your email to confirm (or sign in immediately if email confirmation is disabled).'
          );
        }
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) {
          setError(signInErr.message);
        } else {
          router.push(nextPath);
          router.refresh();
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleMagicLink = async () => {
    setError(null);
    setMessage(null);
    if (!email.trim()) {
      setError('Enter your email address first.');
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError('Supabase is not configured yet.');
      return;
    }
    const nextPath = getSafeNextPath();
    setLoading(true);
    try {
      const { error: otpErr } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            nextPath
          )}`,
        },
      });
      if (otpErr) setError(otpErr.message);
      else setMessage('Magic login link sent! Check your inbox.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section" style={{ paddingTop: 44 }}>
      <div className="container" style={{ maxWidth: 460 }}>
        <Link
          href="/"
          className="nav-link"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 20 }}
        >
          <ArrowLeft size={15} /> Back to VocaBench
        </Link>

        <div className="card-elevated" style={{ padding: 30 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-lockup.png"
              alt="vocabench"
              className="brand-light-only"
              style={{ height: 84, width: 'auto', objectFit: 'contain' }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-lockup-dark.png"
              alt="vocabench"
              className="brand-dark-only"
              style={{ height: 84, width: 'auto', objectFit: 'contain' }}
            />
          </div>
          <h1
            className="font-display"
            style={{ fontSize: '1.65rem', fontWeight: 700, marginBottom: 8, textAlign: 'center' }}
          >
            {authMode === 'signin' ? 'Sign in to sync your scores' : 'Create your free account'}
          </h1>
          <p
            style={{
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
              marginBottom: 22,
              textAlign: 'center',
            }}
          >
            Save mock transcripts, official rubric reports, and Exam Pass credits across devices.
          </p>

          {!configured && (
            <div
              className="card"
              style={{
                padding: 12,
                marginBottom: 16,
                background: 'var(--warn-soft)',
                color: 'var(--warn)',
                fontSize: '0.84rem',
              }}
            >
              Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in Vercel Environment Variables to enable
              live account sign-in.
            </div>
          )}

          {error && (
            <div
              style={{
                padding: 12,
                marginBottom: 16,
                borderRadius: 'var(--radius-sm)',
                background: 'var(--danger-soft)',
                color: 'var(--danger)',
                fontSize: '0.86rem',
                fontWeight: 600,
              }}
            >
              {error}
            </div>
          )}

          {message && (
            <div
              style={{
                padding: 12,
                marginBottom: 16,
                borderRadius: 'var(--radius-sm)',
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
                fontSize: '0.86rem',
                fontWeight: 600,
              }}
            >
              {message}
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label
                htmlFor="auth-email"
                style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 5 }}
              >
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  fontSize: '0.94rem',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, marginBottom: 5 }}
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-strong)',
                  fontSize: '0.94rem',
                }}
              />
            </div>

            <button
              type="submit"
              id="auth-submit-btn"
              className="btn btn-primary btn-lg"
              disabled={loading || !configured}
              style={{ marginTop: 4 }}
            >
              {authMode === 'signin' ? <LogIn size={16} /> : <UserPlus size={16} />}
              {loading
                ? 'Please wait...'
                : authMode === 'signin'
                ? 'Sign In'
                : 'Create Free Account (4 Free Mocks)'}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              disabled={loading || !configured}
              onClick={() => void handleMagicLink()}
            >
              <Mail size={15} /> Send Passwordless Magic Link
            </button>
          </form>

          <div
            style={{
              marginTop: 20,
              paddingTop: 16,
              borderTop: '1px solid var(--border)',
              textAlign: 'center',
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            {authMode === 'signin' ? (
              <>
                New to VocaBench?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setError(null);
                    setMessage(null);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent)',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signin');
                    setError(null);
                    setMessage(null);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--accent)',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
