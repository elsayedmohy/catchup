'use client';

import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

function getPreferred(): Theme {
  try {
    const stored = window.localStorage.getItem('catchup-theme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // Storage can be blocked by the browser: fall back to the system theme.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(getPreferred());
  }, []);

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      window.localStorage.setItem('catchup-theme', next);
    } catch {
      // Storage blocked: the choice lasts for this page only.
    }
  }

  return (
    <button
      type="button"
      className="button button-ghost"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      title="Toggle theme"
    >
      <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
    </button>
  );
}
