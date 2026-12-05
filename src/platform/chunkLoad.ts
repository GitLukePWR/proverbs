/**
 * Less-used screens are loaded on demand as separate files. This module keeps
 * that invisible to the user:
 *
 * - `warmUp` fetches every on-demand screen once the service worker controls
 *   the page and the browser is idle, so the worker caches them and Wize
 *   works fully offline after the first visit.
 * - `withRetry` retries a failed screen load once, for brief network blips.
 *   React Router remembers a failed screen load for the rest of the page
 *   session, so a lasting failure needs a page reload to clear.
 * - `isChunkLoadError` recognises the error a browser throws when one of those
 *   files can't be fetched (offline before warm-up finished, or the site was
 *   updated and the old file is gone), so the app can offer a reload instead
 *   of a generic crash message.
 */

type Loader<T> = () => Promise<T>;

const CONTROL_TIMEOUT_MS = 10_000;

/**
 * Resolve once a service worker controls this page (so fetches go through its
 * cache), or straight away / after a timeout when there is none (dev builds,
 * unsupported browsers, failed registration).
 */
function whenControlled(): Promise<void> {
  if (!('serviceWorker' in navigator) || navigator.serviceWorker.controller) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => resolve();
    navigator.serviceWorker.addEventListener('controllerchange', done, { once: true });
    setTimeout(done, CONTROL_TIMEOUT_MS);
  });
}

/** Run `task` after the page has loaded and the browser is idle. */
function whenIdle(task: () => void): void {
  const schedule = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(task, { timeout: 5000 });
    else setTimeout(task, 2000);
  };
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
}

/** Fetch every loader once, in the background. Failures are ignored; the screen is fetched again when opened. */
export function warmUp(loaders: readonly Loader<unknown>[]): void {
  if (typeof window === 'undefined') return;
  void whenControlled().then(() =>
    whenIdle(() => {
      for (const load of loaders) void load().catch(() => undefined);
    }),
  );
}

/** Try `load` again once after `delayMs` if it fails with a chunk-load error. */
export function withRetry<T>(load: Loader<T>, delayMs = 600): Loader<T> {
  return () =>
    load().catch((error: unknown) => {
      if (!isChunkLoadError(error)) throw error;
      return new Promise<T>((resolve, reject) => setTimeout(() => load().then(resolve, reject), delayMs));
    });
}

// Wording differs by engine: Chromium, Firefox and Safari respectively, plus
// Vite's own preload helper.
const CHUNK_ERROR_PATTERNS = [
  /failed to fetch dynamically imported module/i,
  /error loading dynamically imported module/i,
  /importing a module script failed/i,
  /unable to preload css/i,
];

export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : typeof error === 'string' ? error : '';
  return CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(message));
}

export function reloadPage(): void {
  window.location.reload();
}
