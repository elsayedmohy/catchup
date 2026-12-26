'use client';

import { useMemo, useState } from 'react';

type Source = 'Instagram' | 'TikTok' | 'Facebook' | 'WhatsApp' | 'Browser';

type SampleLink = {
  source: Source;
  title: string;
  url: string;
  saved: string;
};

type InboxItem = SampleLink & { id: string; isNew?: boolean };

const SAMPLE_LINKS: Record<Source, SampleLink> = {
  Instagram: {
    source: 'Instagram',
    title: 'The small cases that outlive their shelves',
    url: 'example.com/design/wooden-boxes',
    saved: 'Just now',
  },
  TikTok: {
    source: 'TikTok',
    title: 'Why good toolboxes are boring',
    url: 'example.org/notes/toolboxes',
    saved: 'Just now',
  },
  Facebook: {
    source: 'Facebook',
    title: 'A neighborhood repair cafe opens on Saturdays',
    url: 'example.net/local/repair-cafe',
    saved: 'Just now',
  },
  WhatsApp: {
    source: 'WhatsApp',
    title: 'Notes on keeping a commonplace book',
    url: 'example.org/reading/commonplace',
    saved: 'Just now',
  },
  Browser: {
    source: 'Browser',
    title: 'A field guide to city libraries',
    url: 'example.com/places/reading-rooms',
    saved: 'Just now',
  },
};

const SOURCES: Source[] = ['Instagram', 'TikTok', 'Facebook', 'WhatsApp', 'Browser'];

const INITIAL_ITEMS: InboxItem[] = [
  { id: 'instagram-0', ...SAMPLE_LINKS.Instagram },
  { id: 'browser-0', ...SAMPLE_LINKS.Browser, saved: 'Yesterday' },
  { id: 'whatsapp-0', ...SAMPLE_LINKS.WhatsApp, saved: 'Sunday' },
];

function SourceIcon({ source }: { source: Source }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: '0 0 20 20',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
  };

  switch (source) {
    case 'Instagram':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="14" height="14" rx="4" />
          <circle cx="10" cy="10" r="3.25" />
          <circle cx="14.25" cy="5.75" r="0.75" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'TikTok':
      return (
        <svg {...common}>
          <path d="M11 3v9.25a3.25 3.25 0 1 1-2.75-3.21" />
          <path d="M11 3c.6 2.1 2 3.3 4.2 3.5" />
        </svg>
      );
    case 'Facebook':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="14" height="14" rx="4" />
          <path d="M11.75 17v-5.25h1.9l.3-2.25h-2.2V8.25c0-.65.2-1.1 1.15-1.1h1.15V5.1c-.3-.05-1.05-.1-1.9-.1-1.85 0-3.1 1.1-3.1 3.2v1.3H8.25v2.25h1.8V17" />
        </svg>
      );
    case 'WhatsApp':
      return (
        <svg {...common}>
          <path d="M4 16.5l1.2-3.4A6.25 6.25 0 1 1 7.9 15.4L4 16.5z" />
          <path d="M7.5 7.75c.35 2.35 2.4 4.4 4.75 4.75l.8-.8c.25-.25.6-.3.9-.15l1 .5c.25.15.35.45.25.7l-.4.95c-.2.45-.7.65-1.15.5-3.85-1.3-6.25-3.7-7.55-7.55-.15-.45.05-.95.5-1.15l.95-.4c.25-.1.55 0 .7.25l.5 1c.15.3.1.65-.15.9l-.6.5z" />
        </svg>
      );
    case 'Browser':
      return (
        <svg {...common}>
          <circle cx="10" cy="10" r="7" />
          <path d="M3.2 8h13.6M10 3a11 11 0 0 1 0 14M10 3a11 11 0 0 0 0 14" />
        </svg>
      );
  }
}

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.25 8.5l3 3 6.5-7" />
    </svg>
  );
}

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

export function LandingDemo() {
  const [items, setItems] = useState<InboxItem[]>(INITIAL_ITEMS);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Source | 'All'>('All');
  const [activeSource, setActiveSource] = useState<Source>('Instagram');
  const [pulse, setPulse] = useState(0);
  const [status, setStatus] = useState('Instagram shared a sample link into the inbox.');
  const [archived, setArchived] = useState<InboxItem | null>(null);

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesSource = filter === 'All' || item.source === filter;
      const matchesQuery =
        q.length === 0 ||
        item.title.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q);
      return matchesSource && matchesQuery;
    });
  }, [items, query, filter]);

  function shareFrom(source: Source) {
    const sample = SAMPLE_LINKS[source];
    setActiveSource(source);
    setPulse((n) => n + 1);
    setArchived(null);

    const existing = items.find((item) => item.url === sample.url);
    if (existing) {
      setItems([
        { ...existing, isNew: true },
        ...items.filter((item) => item.id !== existing.id).map((item) => ({ ...item, isNew: false })),
      ]);
      setStatus(`Already saved from ${source} — brought to the top of your inbox.`);
      return;
    }

    setItems([
      { id: `${source}-${Date.now()}`, ...sample, isNew: true },
      ...items.map((item) => ({ ...item, isNew: false })),
    ]);
    setStatus(`Saved from ${source}. Try searching or filtering the inbox.`);
  }

  function archiveItem(item: InboxItem) {
    setItems((current) => current.filter((entry) => entry.id !== item.id));
    setArchived(item);
    setStatus(`Archived “${item.title}”.`);
  }

  function undoArchive() {
    if (!archived) return;
    setItems((current) => [archived, ...current]);
    setArchived(null);
    setStatus(`Restored “${archived.title}”.`);
  }

  return (
    <div className="loop">
      <section className="loop-sheet panel" aria-label="Try a share sheet">
        <span className="tape" aria-hidden="true" />
        <h2 className="loop-title">Share from</h2>
        <p className="loop-note">Choose an app to send a sample link.</p>
        <div className="loop-apps">
          {SOURCES.map((source) => {
            const isActive = activeSource === source;
            return (
              <button
                key={source}
                type="button"
                className={`loop-app${isActive ? ' is-active' : ''}`}
                onClick={() => shareFrom(source)}
                aria-pressed={isActive}
              >
                <span className="loop-app-icon">
                  <SourceIcon source={source} />
                </span>
                <span>{source}</span>
                <span className="loop-app-state">
                  {isActive ? (
                    <>
                      <CheckIcon /> Saved
                    </>
                  ) : (
                    <ArrowIcon />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="loop-bridge" aria-hidden="true">
        <div className="loop-rail" />
        <div className={`loop-chip${pulse > 0 ? ' is-travelling' : ''}`} key={pulse}>
          <span className="loop-chip-source">{activeSource}</span>
          <span className="loop-chip-title">{SAMPLE_LINKS[activeSource].title}</span>
        </div>
        <span
          className="hand loop-bridge-note"
          style={{
            position: 'absolute',
            bottom: 'calc(50% + 78px)',
            insetInlineStart: '50%',
            translate: '-50% 0',
            fontSize: '1.45rem',
            transform: 'rotate(-4deg)',
            whiteSpace: 'nowrap',
          }}
        >
          0–1 taps ↗
        </span>
      </div>

      <section className="loop-inbox panel" aria-label="Interactive inbox preview">
        <span className="tape" aria-hidden="true" />
        <div className="loop-inbox-head">
          <h2 className="loop-title">Your inbox</h2>
          <span className="loop-count">
            {items.length} {items.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        <div className="loop-search">
          <label className="visually-hidden" htmlFor="landing-search">
            Search illustrative saved links by title or URL
          </label>
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="5.25" />
            <path d="M12 12l3.25 3.25" />
          </svg>
          <input
            id="landing-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search titles or URLs…"
            autoComplete="off"
          />
        </div>

        <div className="loop-filters" role="group" aria-label="Filter by source">
          {(['All', ...SOURCES] as const).map((option) => (
            <button
              key={option}
              type="button"
              className={`chip loop-filter${filter === option ? ' is-selected' : ''}`}
              aria-pressed={filter === option}
              onClick={() => setFilter(option)}
            >
              {option}
            </button>
          ))}
        </div>

        <p className="loop-status" role="status" aria-live="polite">
          {status}
          {archived ? (
            <button type="button" className="loop-undo" onClick={undoArchive}>
              Undo
            </button>
          ) : null}
        </p>

        {visibleItems.length > 0 ? (
          <ul className="loop-items">
            {visibleItems.map((item) => (
              <li
                key={item.id}
                className={`loop-item${item.isNew ? ' is-new' : ''}`}
              >
                <div className="loop-item-main">
                  <span className="loop-item-title">{item.title}</span>
                  <span className="loop-item-url">{item.url}</span>
                </div>
                <div className="loop-item-side">
                  <span className="chip">{item.source}</span>
                  <span className="loop-item-time">{item.saved}</span>
                </div>
                <button
                  type="button"
                  className="loop-archive"
                  onClick={() => archiveItem(item)}
                  aria-label={`Archive ${item.title}`}
                >
                  Archive
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="loop-empty">
            No illustrative links match that search or source.
          </p>
        )}

        <div className="loop-cta-row">
          <a className="button button-primary" href="/register">
            Make this library yours
          </a>
          <a className="button button-secondary" href="/login">
            Sign in
          </a>
        </div>
      </section>
    </div>
  );
}
