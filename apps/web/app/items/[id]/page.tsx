import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ApiClientError, api } from '@/lib/api';
import { requireSessionToken } from '@/lib/session';
import { archiveItemAction, deleteOpenItemAction, restoreItemAction } from '@/app/actions';
import { ActionForm, SubmitButton } from '@/components/action-form';
import { ConfirmSubmit } from '@/components/confirm-submit';
import { LocalTime } from '@/components/local-time';
import { PreviewImage } from '@/components/preview-image';

export const dynamic = 'force-dynamic';

type Params = Promise<{ id: string }>;

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

const metadataLabels: Record<string, string> = {
  Pending: 'Fetching details…',
  Success: 'Details loaded',
  Skipped: 'No preview available',
  Failed: 'Preview unavailable',
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const token = await requireSessionToken();
  const { id } = await params;

  try {
    const item = await api.getItem(token, id);
    return { title: item.title?.trim() || hostOf(item.originalUrl) };
  } catch {
    return { title: 'Saved item' };
  }
}

export default async function ItemDetailPage({ params }: { params: Params }) {
  const token = await requireSessionToken();
  const { id } = await params;

  let item;
  try {
    item = await api.getItem(token, id);
  } catch (error) {
    if (error instanceof ApiClientError) {
      if (error.status === 401) {
        redirect('/session-expired');
      }
      // 400: the id in the address isn't a valid item id.
      if (error.status === 404 || error.status === 400) {
        notFound();
      }
    }
    throw error;
  }

  const archived = item.archivedAt !== null;
  const displayTitle = item.title?.trim() || hostOf(item.originalUrl);

  return (
    <article className="stack" style={{ gap: 'var(--space-5)' }}>
      <div className="stack-sm">
        <Link href="/inbox" className="muted">
          ← Back to inbox
        </Link>
        <h1 dir="auto">{displayTitle}</h1>
        <div className="row" style={{ gap: 'var(--space-2)' }}>
          {item.source ? <span className="chip">{item.source}</span> : null}
          <span className="chip">{hostOf(item.originalUrl)}</span>
          {archived ? <span className="chip">Archived</span> : null}
          <span className="hand" style={{ fontSize: '1.5rem', marginInlineStart: 'var(--space-2)' }}>
            saved ✓
          </span>
        </div>
      </div>

      {item.imageUrl ? <PreviewImage src={item.imageUrl} className="panel item-preview" /> : null}

      {item.description ? <p dir="auto" style={{ margin: 0 }}>{item.description}</p> : null}

      <div className="panel stack-sm">
        <span className="tape" aria-hidden="true" />
        <div className="spread">
          <span className="muted">Original link</span>
          <a
            href={item.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="value"
          >
            {item.originalUrl}
          </a>
        </div>
        <div className="spread">
          <span className="muted">Saved</span>
          <span>
            <LocalTime value={item.savedAt} withTime />
          </span>
        </div>
        {item.archivedAt ? (
          <div className="spread">
            <span className="muted">Archived</span>
            <span>
              <LocalTime value={item.archivedAt} withTime />
            </span>
          </div>
        ) : null}
        <div className="spread">
          <span className="muted">Preview</span>
          <span>{metadataLabels[item.metadataStatus] ?? item.metadataStatus}</span>
        </div>
      </div>

      <div className="row">
        <a
          href={item.originalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="button button-primary"
        >
          Open original
        </a>

        <ActionForm action={archived ? restoreItemAction.bind(null, item.id) : archiveItemAction.bind(null, item.id)}>
          <SubmitButton
            className="button button-secondary"
            pendingLabel={archived ? 'Restoring…' : 'Archiving…'}
          >
            {archived ? 'Restore to inbox' : 'Archive'}
          </SubmitButton>
        </ActionForm>

        <ActionForm action={deleteOpenItemAction.bind(null, item.id)}>
          <ConfirmSubmit
            message="Delete permanently?"
            confirmLabel="Delete"
            className="button button-danger"
          >
            Delete
          </ConfirmSubmit>
        </ActionForm>
      </div>
    </article>
  );
}
