import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { BrandMark } from '@/components/brand-mark';
import { LandingDemo } from '@/components/landing-demo';
import { isAuthenticated } from '@/lib/session';

export const metadata: Metadata = {
  title: 'Save once, find anywhere',
  description:
    'Share a link from any app into one searchable personal library, available on your phone and desktop.',
};

// Always the newest GitHub release; its APK must be attached as "catchup.apk".
const APK_URL =
  'https://github.com/elsayedmohy/catchup/releases/latest/download/catchup.apk';

function ArrowIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 9h12M10.5 4.5L15 9l-4.5 4.5" />
    </svg>
  );
}

export default async function HomePage() {
  if (await isAuthenticated()) redirect('/inbox');

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-inner landing-header-inner">
          <a href="/" className="brand">
            <BrandMark />
            Catchup
          </a>
          <nav className="landing-nav" aria-label="Account">
            <a href="/login" className="landing-signin">
              Sign in
            </a>
            <a href="/register" className="button button-primary">
              Create your library
            </a>
          </nav>
        </div>
      </header>

      <div className="landing-inner">
        <section className="landing-intro" aria-labelledby="landing-title">
          <div className="landing-intro-copy">
            <h1 id="landing-title">Save once, find anywhere.</h1>
            <p>
              Share a link from any app. Catchup files it in one searchable
              library you can reach from your phone and desktop.
            </p>
          </div>
          <p className="landing-hint">
            Click an app to try the loop <ArrowIcon />
          </p>
        </section>

        <LandingDemo />

        <p className="landing-disclosure">
          Interactive preview with illustrative links. Your real library is
          private to your account.
        </p>
      </div>

      <section className="landing-band" aria-labelledby="landing-origin">
        <div className="landing-inner landing-origin">
          <div className="landing-origin-copy">
            <h2 id="landing-origin">
              Saving starts in the app where you found it.
            </h2>
            <p>
              Catchup lives in the native share sheet on iOS and Android, so a
              link from Instagram, TikTok, Facebook, WhatsApp, or your browser
              goes straight to your library in 0–1 taps after you choose
              Catchup. No copying URLs, no switching apps, no second save step.
            </p>
            <p>
              Share while signed out on mobile and your phone keeps the link
              ready until you sign in.
            </p>
            <p className="hand" style={{ fontSize: '1.8rem', marginTop: 'var(--space-4)', transform: 'rotate(-2deg)' }}>
              no copying URLs ↗
            </p>
          </div>
          <ul className="landing-sources" aria-label="Share from any app">
            <li>Instagram</li>
            <li>TikTok</li>
            <li>Facebook</li>
            <li>WhatsApp</li>
            <li>Browsers</li>
          </ul>
        </div>
      </section>

      <section className="landing-inner landing-ledger" aria-labelledby="landing-ledger-title">
        <div className="landing-ledger-head">
          <h2 id="landing-ledger-title">One inbox, every device.</h2>
          <p>
            Every saved link is kept with its title, canonical URL, source, and
            save date. Search by title or URL, filter by source, archive,
            restore, or delete — from web or mobile.
          </p>
        </div>
        <dl className="landing-record">
          <div>
            <dt>Title</dt>
            <dd>What the page calls itself, extracted when available</dd>
          </div>
          <div>
            <dt>Canonical URL</dt>
            <dd>The address that identifies the link, so duplicates do not pile up</dd>
          </div>
          <div>
            <dt>Source</dt>
            <dd>The app you shared it from</dd>
          </div>
          <div>
            <dt>Saved date</dt>
            <dd>Newest first in your inbox</dd>
          </div>
        </dl>
        <p className="landing-privacy-note">
          Metadata extraction is best-effort: a valid shared link still saves
          when a page cannot be read. Catchup does not track your shared content
          beyond storing what is needed for your library.{' '}
          <a href="/privacy">Privacy policy</a> · <a href="/terms">Terms of service</a>
        </p>
      </section>

      <section id="android" className="landing-inner landing-android" aria-labelledby="landing-android-title">
        <div>
          <h2 id="landing-android-title">Get Catchup on your Android phone.</h2>
          <p>
            Install the app and Catchup appears in your share menu, ready for
            the next link you find.
          </p>
          <a href={APK_URL} className="button button-primary">
            Download for Android
          </a>
          <p className="landing-android-note">
            APK file, about 51 MB. Needs Android 7.0 or later.
          </p>
        </div>
        <ol className="landing-steps">
          <li>
            <strong>Open the downloaded file.</strong> If Android asks, allow
            your browser to install apps.
          </li>
          <li>
            <strong>Sign in or create your library.</strong> It’s the same
            account you use here.
          </li>
          <li>
            <strong>Share a link and choose Catchup.</strong> It’s waiting in
            your inbox on every device.
          </li>
        </ol>
      </section>

      <section className="landing-close" aria-labelledby="landing-close-title">
        <div className="landing-inner">
          <div className="sticky-note landing-close-inner">
            <span className="tape tape-center" aria-hidden="true" />
            <div>
              <h2 id="landing-close-title">
                The next link you share is the first one in your library.
              </h2>
              <p>Create an account once, then save from any app.</p>
            </div>
            <div className="landing-close-actions">
              <a href="/register" className="button button-primary">
                Create your library
              </a>
              <a href="/login" className="button button-secondary">
                Sign in
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-inner landing-footer-inner">
          <span className="brand">
            <BrandMark />
            Catchup
          </span>
          <div className="landing-footer-links">
            <a href="#android">Android app</a>
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="/login">Sign in</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
