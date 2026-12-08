/*
 * Wize offline cache. This is a template: the build (build/serviceWorkerPlugin.ts)
 * fills in BUILD_ID and PRECACHE and writes the result to `sw.js`.
 *
 * - Each build gets its own cache, named after the build id, filled with the
 *   files the app needs at install time. Old caches are deleted on activate.
 * - Pages are served from the app shell of the installed version, so code and
 *   page always match. A new version waits until the app asks it to take over
 *   (the "A new version of Wize is ready" notice), then the page reloads.
 * - Other same-origin files are served from cache while a fresh copy is
 *   fetched in the background (stale-while-revalidate).
 *
 * Journal data lives in localStorage and is never touched by this worker.
 */
const BUILD_ID = '%WIZE_BUILD_ID%';
const PRECACHE = [/* %WIZE_PRECACHE% */];
const PREFIX = 'wize-';
const CACHE = `${PREFIX}${BUILD_ID}`;
const SHELL = './index.html';
const precached = new Set(PRECACHE.map((path) => new URL(path, self.location.href).href));

// The first Wize worker (cache 'wize-v1', before builds were versioned) has
// no update notice and could serve a new page whose files it never cached.
// Replacing that one takes over at once instead of waiting; later updates wait.
const LEGACY_CACHE = 'wize-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => caches.keys())
      .then((keys) => {
        const older = keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE);
        if (older.length > 0 && older.every((key) => key === LEGACY_CACHE)) return self.skipWaiting();
      }),
  );
});

// The page asks a waiting worker to take over when the person chooses Refresh.
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

// Tapping a daily reminder (shown by the page through this worker, see
// platform/reminders.ts) brings an open Wize window forward on Today, or
// opens one. Windows are matched by this worker's scope, not just the
// origin, so another app on the same host (a GitHub Pages user site) is
// never taken over.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || './';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
      const open = windows.find((client) => client.url.startsWith(self.registration.scope));
      if (!open) return self.clients.openWindow(target);
      return open
        .focus()
        .then((focused) => (focused || open).navigate(target))
        .catch(() => undefined);
    }),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(appShell(request));
    return;
  }
  url.search = '';
  if (precached.has(url.href)) {
    event.respondWith(cacheFirst(request));
    return;
  }
  event.respondWith(staleWhileRevalidate(event, request));
});

async function appShell(request) {
  const cache = await caches.open(CACHE);
  const shell = await cache.match(SHELL);
  if (shell) return shell;
  try {
    return await fetch(request);
  } catch {
    return offline();
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch {
    return offline();
  }
}

async function staleWhileRevalidate(event, request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => undefined);
  if (cached) {
    event.waitUntil(network);
    return cached;
  }
  return (await network) ?? offline();
}

function offline() {
  return new Response('Offline', { status: 503, statusText: 'Offline' });
}
