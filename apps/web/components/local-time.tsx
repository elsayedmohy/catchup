'use client';

import { useEffect, useState } from 'react';

/** Renders in UTC on the server, then in the reader's own time zone. */
export function LocalTime({ value, withTime = false }: { value: string; withTime?: boolean }) {
  const [timeZone, setTimeZone] = useState<string | undefined>('UTC');

  useEffect(() => setTimeZone(undefined), []);

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return <>—</>;

  const text = new Intl.DateTimeFormat('en', {
    timeZone,
    ...(withTime ? { dateStyle: 'long', timeStyle: 'short' } : { dateStyle: 'medium' }),
  }).format(date);

  return <time dateTime={value}>{text}</time>;
}
