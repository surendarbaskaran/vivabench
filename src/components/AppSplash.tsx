'use client';

import { useEffect, useState } from 'react';

const SPLASH_KEY = 'vocabench_splash_seen_v1';

export default function AppSplash() {
  const [phase, setPhase] = useState<'visible' | 'fading' | 'hidden'>('hidden');

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SPLASH_KEY)) {
        return;
      }
      window.sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {
      // ignore storage restrictions
    }

    const showTimer = window.setTimeout(() => {
      setPhase('visible');
    }, 0);

    const fadeTimer = window.setTimeout(() => {
      setPhase('fading');
    }, 850);

    const hideTimer = window.setTimeout(() => {
      setPhase('hidden');
    }, 1180);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (phase === 'hidden') return null;

  return (
    <div
      className={`app-splash-overlay ${phase === 'fading' ? 'is-fading' : ''}`}
      aria-hidden="true"
    >
      <div className="app-splash-inner">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/vocabench-loader.gif"
          alt="vocabench"
          className="app-splash-gif brand-light-only"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/vocabench-loader-dark.gif"
          alt="vocabench"
          className="app-splash-gif brand-dark-only"
        />
      </div>
    </div>
  );
}
