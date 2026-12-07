/**
 * Offline support and updates. Each release installs a new worker with its
 * own cache (see `sw.js`). When one is installed while an older version is in
 * use, it waits; the app offers a Refresh, which lets the new worker take
 * over and reloads the page once it has.
 */

type UpdateListener = (apply: () => void) => void;

let pendingUpdate: (() => void) | null = null;
const listeners = new Set<UpdateListener>();
let reloading = false;

/** Reload at most once, however many signals arrive. */
function reloadOnce() {
  if (reloading) return;
  reloading = true;
  window.location.reload();
}

function announce(apply: () => void) {
  pendingUpdate = apply;
  for (const listener of listeners) listener(apply);
}

/**
 * Hear about a new version that's ready. Called straight away if one is
 * already waiting. Returns an unsubscribe function.
 */
export function onUpdateReady(listener: UpdateListener): () => void {
  listeners.add(listener);
  if (pendingUpdate) listener(pendingUpdate);
  return () => {
    listeners.delete(listener);
  };
}

/** Register the offline cache in production builds served over http(s). */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  window.addEventListener('load', () => {
    const container = navigator.serviceWorker;
    container
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .then((registration) => {
        watchForUpdates(registration, container, (worker) => {
          announce(() => applyUpdate(worker, container, reloadOnce));
          // Refresh in another tab switches every tab to the new version, so
          // follow it here too rather than keep running old code.
          container.addEventListener('controllerchange', reloadOnce);
        });
        // An installed app can stay open for days: check again whenever it comes back to the foreground.
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') registration.update().catch(() => {});
        });
      })
      .catch(() => {
        // Offline support is a progressive enhancement; ignore failures.
      });
  });
}

type WorkerLike = Pick<ServiceWorker, 'state' | 'postMessage' | 'addEventListener'>;
type RegistrationLike = { readonly waiting: WorkerLike | null; readonly installing: WorkerLike | null } & Pick<ServiceWorkerRegistration, 'addEventListener'>;
type ContainerLike = { readonly controller: unknown } & Pick<ServiceWorkerContainer, 'addEventListener'>;

/**
 * Calls `onWaiting` when a new version has installed and is waiting to
 * replace the one in use (now, or later). The very first install has nothing
 * to replace, so it never asks.
 */
export function watchForUpdates(registration: RegistrationLike, container: ContainerLike, onWaiting: (worker: WorkerLike) => void): void {
  const offer = (worker: WorkerLike | null) => {
    if (worker && container.controller) onWaiting(worker);
  };
  offer(registration.waiting);
  registration.addEventListener('updatefound', () => {
    const worker = registration.installing;
    if (!worker) return;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed') offer(worker);
    });
  });
}

/**
 * Ask the waiting worker to take over, then reload once (only once) it has.
 * If it already has (Refresh was chosen in another tab), reload straight away.
 */
export function applyUpdate(worker: WorkerLike, container: ContainerLike, reload: () => void = () => window.location.reload()): void {
  if (worker.state === 'activated' || container.controller === worker) {
    reload();
    return;
  }
  let reloaded = false;
  container.addEventListener('controllerchange', () => {
    if (reloaded) return;
    reloaded = true;
    reload();
  });
  worker.postMessage({ type: 'SKIP_WAITING' });
}
