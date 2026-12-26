'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useTransition } from 'react';
import { KNOWN_SOURCES } from '@/lib/api';

export function SearchFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);

  const q = searchParams.get('q') ?? '';
  const source = searchParams.get('source') ?? '';
  const sort = searchParams.get('sort') === 'asc' ? 'asc' : 'desc';
  const [pending, startTransition] = useTransition();

  // The fields are uncontrolled, so follow the URL on Clear and back/forward.
  useEffect(() => {
    const fields = formRef.current?.elements;
    if (!fields) return;
    (fields.namedItem('q') as HTMLInputElement).value = q;
    (fields.namedItem('source') as HTMLSelectElement).value = source;
    (fields.namedItem('sort') as HTMLSelectElement).value = sort;
  }, [q, source, sort]);

  function submit() {
    const data = new FormData(formRef.current!);
    const params = new URLSearchParams();

    const query = String(data.get('q') ?? '').trim();
    const sourceValue = String(data.get('source') ?? '');
    const sortValue = String(data.get('sort') ?? 'desc');

    if (query) params.set('q', query);
    if (sourceValue) params.set('source', sourceValue);
    if (sortValue !== 'desc') params.set('sort', sortValue);

    const queryString = params.toString();
    startTransition(() => router.push(queryString ? `${pathname}?${queryString}` : pathname));
  }

  function reset() {
    formRef.current?.querySelector('input')?.focus();
    startTransition(() => router.push(pathname));
  }

  const hasFilters = Boolean(q || source || sort !== 'desc');

  return (
    <form
      ref={formRef}
      className="row"
      role="search"
      aria-busy={pending}
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className="field" style={{ flex: '1 1 220px' }}>
        <label htmlFor="q" className="visually-hidden">
          Search by title or URL
        </label>
        <input
          id="q"
          name="q"
          type="search"
          className="input"
          placeholder="Search title or URL…"
          defaultValue={q}
          maxLength={200}
        />
      </div>

      <div className="field" style={{ flex: '0 0 auto' }}>
        <label htmlFor="source" className="visually-hidden">
          Filter by source
        </label>
        <select
          id="source"
          name="source"
          className="select"
          defaultValue={source}
          onChange={submit}
          style={{ width: 'auto' }}
        >
          <option value="">All sources</option>
          {KNOWN_SOURCES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="field" style={{ flex: '0 0 auto' }}>
        <label htmlFor="sort" className="visually-hidden">
          Sort order
        </label>
        <select
          id="sort"
          name="sort"
          className="select"
          defaultValue={sort}
          onChange={submit}
          style={{ width: 'auto' }}
        >
          <option value="desc">Newest first</option>
          <option value="asc">Oldest first</option>
        </select>
      </div>

      <button type="submit" className="button button-secondary">
        {pending ? 'Searching…' : 'Search'}
      </button>

      {hasFilters ? (
        <button type="button" className="button button-ghost" onClick={reset}>
          Clear
        </button>
      ) : null}
    </form>
  );
}
