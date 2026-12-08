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
 * Keep `--header-h` on the root element equal to the app header's height
 * (safe-area padding included), so whatever is pinned just under it
 * (Explore's section tabs) follows it when it wraps onto two lines at
 * large text sizes. Returns a function that stops following it.
 */
export function trackHeaderHeight(header: HTMLElement): () => void {
  const root = document.documentElement;
  const set = (height: number) => root.style.setProperty('--header-h', `${Math.round(height)}px`);
  set(header.getBoundingClientRect().height);
  if (typeof ResizeObserver === 'undefined') return () => {};
  const observer = new ResizeObserver(([entry]) => {
    const box = entry?.borderBoxSize?.[0];
    set(box ? box.blockSize : header.getBoundingClientRect().height);
  });
  observer.observe(header);
  return () => observer.disconnect();
}
