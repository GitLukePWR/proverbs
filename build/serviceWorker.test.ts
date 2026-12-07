import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BUILD_ID_PLACEHOLDER, PRECACHE_PLACEHOLDER, buildIdFor, renderServiceWorker, selectPrecache } from './serviceWorker';

const BUILD = [
  'index.html',
  'sw.js',
  'assets/index-abc.js',
  'assets/index-abc.js.map',
  'assets/vendor-def.js',
  'assets/index-123.css',
  'assets/newsreader-latin-opsz-normal-x1.woff2',
  'assets/newsreader-latin-ext-opsz-normal-x2.woff2',
  'assets/newsreader-vietnamese-opsz-normal-x3.woff2',
  'assets/instrument-sans-latin-wght-normal-x4.woff2',
  'manifest.webmanifest',
  'favicon.svg',
  'icon-192.png',
];

describe('selectPrecache', () => {
  it('keeps the page, scripts, styles, Latin fonts, icons and manifest', () => {
    expect(selectPrecache(BUILD)).toEqual([
      './assets/index-123.css',
      './assets/index-abc.js',
      './assets/instrument-sans-latin-wght-normal-x4.woff2',
      './assets/newsreader-latin-opsz-normal-x1.woff2',
      './assets/vendor-def.js',
      './favicon.svg',
      './icon-192.png',
      './index.html',
      './manifest.webmanifest',
    ]);
  });

  it('never precaches the worker, source maps or other font subsets', () => {
    const list = selectPrecache(BUILD);
    expect(list).not.toContain('./sw.js');
    expect(list.some((p) => p.endsWith('.map'))).toBe(false);
    expect(list.some((p) => p.includes('latin-ext') || p.includes('vietnamese'))).toBe(false);
  });

  it('lists each file once, in a stable order', () => {
    expect(selectPrecache([...BUILD].reverse())).toEqual(selectPrecache(BUILD));
    expect(selectPrecache(['index.html', 'index.html'])).toEqual(['./index.html']);
  });
});

describe('buildIdFor', () => {
  const files = [
    { fileName: 'index.html', content: '<html>' },
    { fileName: 'assets/index-abc.js', content: 'console.log(1)' },
  ];

  it('is the same for identical builds, whatever the file order', () => {
    expect(buildIdFor(files, 'sw')).toBe(buildIdFor([...files].reverse(), 'sw'));
    expect(buildIdFor(files, 'sw')).toMatch(/^[0-9a-f]{12}$/);
  });

  it('changes when any file name or content changes', () => {
    const base = buildIdFor(files, 'sw');
    expect(buildIdFor([{ ...files[0]!, content: '<html lang="en">' }, files[1]!], 'sw')).not.toBe(base);
    expect(buildIdFor([files[0]!, { ...files[1]!, fileName: 'assets/index-xyz.js' }], 'sw')).not.toBe(base);
    expect(buildIdFor([...files, { fileName: 'icon.png', content: new Uint8Array([1, 2]) }], 'sw')).not.toBe(base);
  });

  it('changes when the worker itself changes', () => {
    expect(buildIdFor(files, 'sw v2')).not.toBe(buildIdFor(files, 'sw'));
  });
});

describe('renderServiceWorker', () => {
  it('fills in the build id and the precache list', () => {
    const out = renderServiceWorker(`const BUILD_ID = ${BUILD_ID_PLACEHOLDER};\nconst PRECACHE = ${PRECACHE_PLACEHOLDER};`, {
      buildId: 'abc123',
      precache: ['./', './index.html'],
    });
    expect(out).toContain('const BUILD_ID = "abc123";');
    expect(out).toContain('"./index.html"');
    expect(out).not.toContain('%WIZE_');
  });

  it('fails loudly if a placeholder is missing', () => {
    expect(() => renderServiceWorker(`const PRECACHE = ${PRECACHE_PLACEHOLDER};`, { buildId: 'a', precache: [] })).toThrow(/build id/);
    expect(() => renderServiceWorker(`const BUILD_ID = ${BUILD_ID_PLACEHOLDER};`, { buildId: 'a', precache: [] })).toThrow(/precache/);
  });

  it('matches the placeholders in the real worker source', () => {
    const template = readFileSync(new URL('../src/platform/sw.js', import.meta.url), 'utf8');
    const out = renderServiceWorker(template, { buildId: 'b1', precache: ['./index.html'] });
    expect(out).toContain("const BUILD_ID = \"b1\";");
    expect(out).toContain('const PRECACHE = [\n  "./index.html"\n];');
  });
});
