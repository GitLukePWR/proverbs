/** The current entry's position in this tab's history (kept by the router), or null where unknown. */
export function historyIndex(): number | null {
  const idx = (window.history.state as { idx?: unknown } | null)?.idx;
  return typeof idx === 'number' ? idx : null;
}

/** Open the app at `path` instead of Today, when it was opened at no particular address. Call it before the router is created. */
export function startAt(path: string): void {
  if (/^#?\/?$/.test(window.location.hash)) window.history.replaceState(null, '', `#${path}`);
}

let alreadyAnimated = false;

/**
 * Note each Back or Forward the browser animates itself (an edge swipe).
 * Call it before the router is created, so the note is made before the
 * router shows the new screen. It listens for the life of the page.
 */
export function trackBrowserTransitions(): void {
  const onPop = (event: PopStateEvent) => {
    alreadyAnimated = (event as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition === true;
  };
  window.addEventListener('popstate', onPop, { capture: true });
}

/** Whether the browser animated the last Back or Forward, so the app should not do it twice. */
export function browserAnimatedLastPop(): boolean {
  return alreadyAnimated;
}
