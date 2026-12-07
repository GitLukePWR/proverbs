import { expect, test } from '@playwright/test';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { preview, type PreviewServer } from 'vite';
import { seriousViolations, settle, watchForErrors } from './helpers';

/*
 * A new release while Wize is open: the new worker installs in the
 * background and waits, the app says so calmly, and Refresh switches to it.
 *
 * The test serves its own copy of the build, so it can "release" a new
 * version (the same worker with a different build id) without touching the
 * build the other tests use.
 */
let server: PreviewServer;
let dir: string;
let baseURL: string;

test.beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'wize-update-'));
  cpSync('dist', dir, { recursive: true });
  server = await preview({ configFile: false, logLevel: 'silent', build: { outDir: dir }, preview: { port: Number(process.env.E2E_PORT ?? 4201) + 50 } });
  baseURL = server.resolvedUrls?.local[0] ?? '';
});

test.afterAll(async () => {
  await server?.close();
  if (dir) rmSync(dir, { recursive: true, force: true });
});

function release(version: number) {
  const file = join(dir, 'sw.js');
  const source = readFileSync(file, 'utf8');
  writeFileSync(file, source.replace(/const BUILD_ID = "([0-9a-f]+)(?:-r\d+)?";/, `const BUILD_ID = "$1-r${version}";`));
}

test('offers a calm Refresh when a new version is ready', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto(baseURL);
  await settle(page);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await expect(page.getByText('A new version of Wize is ready')).toHaveCount(0);
  const firstCaches = await page.evaluate(() => window.caches.keys());
  expect(firstCaches).toHaveLength(1);

  release(2);
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.update());

  const toast = page.getByRole('status').filter({ hasText: 'A new version of Wize is ready' });
  await expect(toast).toBeVisible();
  await expect(toast.getByRole('button', { name: 'Dismiss' })).toBeVisible();
  // Readable in both themes.
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await settle(page);
    expect(await seriousViolations(page), `${colorScheme} theme`).toEqual([]);
  }
  // Nothing reloads by itself: the old version keeps running until asked.
  expect(await page.evaluate(() => window.caches.keys())).toHaveLength(2);

  await Promise.all([page.waitForEvent('load'), toast.getByRole('button', { name: 'Refresh' }).click()]);
  await settle(page);
  await expect(page.getByText('A new version of Wize is ready')).toHaveCount(0);

  // The new version took over and the old cache is gone.
  await expect.poll(() => page.evaluate(() => window.caches.keys())).toEqual([expect.stringMatching(/^wize-[0-9a-f]{12}-r2$/)]);
  expect(errors).toEqual([]);
});
