'use client';

import './globals.css';

/** Shown when the root layout itself fails, so it brings its own <html>. */
export default function GlobalError({ retry }: { error: Error; retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <main className="app-shell">
          <div className="panel empty-state">
            <h1>Something went wrong</h1>
            <p>Catchup couldn’t start. Your saved items are safe.</p>
            <button type="button" className="button button-secondary" onClick={() => retry()}>
              Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
