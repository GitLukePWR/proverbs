/** The current entry's position in this tab's history (kept by the router), or null where unknown. */
export function historyIndex(): number | null {
  const idx = (window.history.state as { idx?: unknown } | null)?.idx;
  return typeof idx === 'number' ? idx : null;
}

let alreadyAnimated = false;

/** Note each Back or Forward the browser animates itself (an edge swipe). Returns an unsubscribe. */
export function trackBrowserTransitions(): () => void {
  const onPop = (event: PopStateEvent) => {
    alreadyAnimated = (event as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition === true;
  };
  window.addEventListener('popstate', onPop);
  return () => window.removeEventListener('popstate', onPop);
}

/** Whether the browser animated the last Back or Forward, so the app should not do it twice. */
export function browserAnimatedLastPop(): boolean {
  return alreadyAnimated;
}
