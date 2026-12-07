import { createHash } from 'node:crypto';

/*
 * Build-time helpers for the offline service worker (src/platform/sw.js).
 * The worker's source holds two placeholders that are filled in per build:
 * a build id (which names its cache, so every release gets a fresh cache and
 * the old one is deleted) and the list of files to precache.
 */

export const BUILD_ID_PLACEHOLDER = "'%WIZE_BUILD_ID%'";
export const PRECACHE_PLACEHOLDER = '[/* %WIZE_PRECACHE% */]';

export interface BuiltFile {
  /** Path relative to the output folder, e.g. `assets/index-abc123.js`. */
  fileName: string;
  content: string | Uint8Array;
}

/**
 * The files every visit needs, so the app opens offline straight after the
 * first visit: the page (./index.html), all scripts and styles, the Latin font subsets and
 * the app icons and manifest. Other font subsets (Vietnamese, extended
 * Latin) load only if a page uses them, and are cached then. Source maps and
 * the worker itself are never precached.
 */
export function selectPrecache(fileNames: readonly string[]): string[] {
  const selected = new Set<string>();
  for (const name of fileNames) {
    const base = name.split('/').pop() ?? name;
    if (name === 'sw.js' || name.endsWith('.map')) continue;
    // Pages are always answered with ./index.html, so './' is not stored separately.
    if (name === 'index.html') selected.add('./index.html');
    else if (/\.(js|css)$/.test(name)) selected.add(`./${name}`);
    else if (/\.woff2$/.test(name) && /-latin-/.test(base) && !/-latin-ext-/.test(base)) selected.add(`./${name}`);
    else if (!name.includes('/') && /\.(webmanifest|svg|png)$/.test(name)) selected.add(`./${name}`);
  }
  return [...selected].sort();
}

/**
 * A short id that changes whenever anything shipped changes: any file's name
 * or bytes, or the worker's own source. Identical builds get the same id, so
 * a redeploy of the same code never makes people download it again.
 */
export function buildIdFor(files: readonly BuiltFile[], workerSource: string): string {
  const hash = createHash('sha256');
  for (const file of [...files].sort((a, b) => (a.fileName < b.fileName ? -1 : a.fileName > b.fileName ? 1 : 0))) {
    hash.update(file.fileName);
    hash.update('\0');
    hash.update(file.content);
    hash.update('\0');
  }
  hash.update(workerSource);
  return hash.digest('hex').slice(0, 12);
}

/** Fill the worker's placeholders. Throws if either is missing, so a broken template fails the build. */
export function renderServiceWorker(template: string, { buildId, precache }: { buildId: string; precache: readonly string[] }): string {
  if (!template.includes(BUILD_ID_PLACEHOLDER)) throw new Error('Service worker template is missing the build id placeholder');
  if (!template.includes(PRECACHE_PLACEHOLDER)) throw new Error('Service worker template is missing the precache placeholder');
  return template.replace(BUILD_ID_PLACEHOLDER, JSON.stringify(buildId)).replace(PRECACHE_PLACEHOLDER, JSON.stringify(precache, null, 2));
}
