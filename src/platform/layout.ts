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

export function isWide(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(WIDE_QUERY).matches;
}

/**
 * A phone held upright (below `md`, where the tab bar shows), with enough
 * height to give up a strip of it: main actions pin to the bottom edge
 * (components/ActionBar). A very short window, such as a page zoomed far
 * in, keeps them in the page instead.
 */
export const PINNED_ACTIONS_QUERY = '(max-width: 47.99rem) and (min-height: 20rem)';

export function subscribeToPinnedActions(onChange: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const query = window.matchMedia(PINNED_ACTIONS_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

export function pinsActions(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(PINNED_ACTIONS_QUERY).matches;
}
