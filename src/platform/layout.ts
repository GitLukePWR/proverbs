/**
 * Screen-size classes, the web's version of iOS size classes. "Wide" is a
 * desktop or a landscape tablet: room for two columns side by side. The
 * query is in rem so it follows the browser's text size: at a 32px default
 * text size a 1366px window is "compact", and the one-column layout reflows
 * the larger text instead of squeezing it into two columns.
 */
export const WIDE_QUERY = '(min-width: 64rem)';

export function subscribeToWide(onChange: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

/** Milliseconds since the page started loading (0 where unknown). */
export function msSincePageStart(): number {
  return typeof performance !== 'undefined' ? performance.now() : 0;
}

export function isWide(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(WIDE_QUERY).matches;
}
