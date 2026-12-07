import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { Plugin } from 'vite';
import { buildIdFor, renderServiceWorker, selectPrecache, type BuiltFile } from './serviceWorker.ts';

/** Every file in the public folder, as it will be copied into the build. */
function publicFiles(dir: string): BuiltFile[] {
  let entries: string[];
  try {
    entries = readdirSync(dir, { recursive: true }) as string[];
  } catch {
    return [];
  }
  return entries
    .map((entry) => join(dir, entry))
    .filter((path) => statSync(path).isFile())
    .map((path) => ({ fileName: relative(dir, path).split('\\').join('/'), content: readFileSync(path) }));
}

/**
 * Writes `sw.js` into the build with this build's id and precache list
 * (see build/serviceWorker.ts). Production builds only; the dev server never
 * registers a worker.
 */
export function serviceWorkerPlugin({ source }: { source: string }): Plugin {
  let publicDir = '';
  return {
    name: 'wize-service-worker',
    apply: 'build',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    generateBundle: {
      // After Vite has added index.html to the bundle.
      order: 'post',
      handler(_options, bundle) {
        const template = readFileSync(source, 'utf8');
        const files: BuiltFile[] = [
          ...Object.values(bundle).map((file) => ({ fileName: file.fileName, content: file.type === 'chunk' ? file.code : file.source })),
          ...(publicDir ? publicFiles(publicDir) : []),
        ];
        const buildId = buildIdFor(files, template);
        const precache = selectPrecache(files.map((f) => f.fileName));
        this.emitFile({ type: 'asset', fileName: 'sw.js', source: renderServiceWorker(template, { buildId, precache }) });
      },
    },
  };
}
