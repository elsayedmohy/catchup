'use client';

import { useState, type ReactNode } from 'react';

/**
 * Plain <img>: previews come from arbitrary remote hosts, so the Next image
 * optimiser would need wildcard remote patterns. Swaps to the fallback when the
 * host is gone or blocks hotlinking.
 */
export function PreviewImage({
  src,
  className,
  fallback = null,
}: {
  src: string;
  className?: string;
  fallback?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return <>{fallback}</>;

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      className={className}
      onError={() => setFailed(true)}
      // The image may have failed before React attached onError.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailed(true);
      }}
    />
  );
}
