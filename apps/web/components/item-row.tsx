import Link from 'next/link';
import type { SavedItem } from '@catchup/contracts';
import { archiveItemAction, deleteItemAction, restoreItemAction } from '@/app/actions';
import { ActionForm, SubmitButton } from './action-form';
import { ConfirmSubmit } from './confirm-submit';
import { LocalTime } from './local-time';
import { PreviewImage } from './preview-image';

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function ItemRow({ item }: { item: SavedItem }) {
  const archived = item.archivedAt !== null;
  const displayTitle = item.title?.trim() || hostOf(item.originalUrl);
  const source = item.source ?? hostOf(item.originalUrl);
  const initials = source.slice(0, 2).toUpperCase();

  return (
    <li className="item-row">
      <div className="item-thumb" aria-hidden="true">
        {item.imageUrl ? (
          <PreviewImage src={item.imageUrl} fallback={initials} />
        ) : (
          initials
        )}
      </div>

      <div className="item-main">
        <Link href={`/items/${item.id}`} className="item-title" dir="auto">
          {displayTitle}
        </Link>
        <span className="item-url" title={item.originalUrl}>
          {hostOf(item.originalUrl)}
        </span>
        <div className="row" style={{ gap: 'var(--space-2)' }}>
          <span className="chip">{source}</span>
          <span className="muted">
            <LocalTime value={item.savedAt} />
          </span>
          {item.metadataStatus === 'Pending' ? (
            <span className="chip">Fetching details…</span>
          ) : null}
        </div>
      </div>

      <div className="row item-actions" style={{ gap: 'var(--space-1)' }}>
        <a
          className="button button-ghost"
          href={item.originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${displayTitle} in a new tab`}
        >
          Open
        </a>

        <ActionForm action={archived ? restoreItemAction.bind(null, item.id) : archiveItemAction.bind(null, item.id)}>
          <SubmitButton
            className="button button-ghost"
            pendingLabel={archived ? 'Restoring…' : 'Archiving…'}
            aria-label={`${archived ? 'Restore' : 'Archive'} ${displayTitle}`}
          >
            {archived ? 'Restore' : 'Archive'}
          </SubmitButton>
        </ActionForm>

        <ActionForm action={deleteItemAction.bind(null, item.id)}>
          <ConfirmSubmit
            message="Delete permanently?"
            confirmLabel="Delete"
            className="button button-ghost"
            aria-label={`Delete ${displayTitle}`}
          >
            Delete
          </ConfirmSubmit>
        </ActionForm>
      </div>
    </li>
  );
}
