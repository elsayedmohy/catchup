/**
 * The iOS share extension opens the app with catchup://dataUrl=..., which is a
 * message for ShareProcessor (src/share.tsx), not a page. Without this the router
 * shows "Unmatched Route". Null keeps an already open app on its current screen.
 */
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  if (path.includes('dataUrl=')) return initial ? '/' : null;
  return path;
}
