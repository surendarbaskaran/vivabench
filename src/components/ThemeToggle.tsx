'use client';

import { Moon, Sun } from 'lucide-react';

const THEME_KEY = 'vocabench_theme';

export default function ThemeToggle() {
  const toggleTheme = () => {
    const isDark = document.documentElement.dataset.theme === 'dark';
    const next: 'light' | 'dark' = isDark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore storage restrictions
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', next === 'dark' ? '#162325' : '#1f5860');
    }
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="btn btn-ghost btn-sm theme-toggle-btn"
      aria-label="Toggle dark or light theme"
      title="Toggle dark / light theme"
      id="nav-theme-toggle"
    >
      <span className="brand-light-only" style={{ alignItems: 'center' }} aria-hidden="true">
        <Moon size={17} />
      </span>
      <span className="brand-dark-only" style={{ alignItems: 'center' }} aria-hidden="true">
        <Sun size={17} />
      </span>
    </button>
  );
}
