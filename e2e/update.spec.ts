import { expect, test, type Page } from '@playwright/test';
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

let version = 1;

/** Publish a new build of the copy being served: the same worker, a new build id. */
function release() {
  version += 1;
  const file = join(dir, 'sw.js');
  const source = readFileSync(file, 'utf8');
  writeFileSync(file, source.replace(/const BUILD_ID = "([0-9a-f]+)(?:-r\d+)?";/, `const BUILD_ID = "$1-r${version}";`));
}

const NOTICE = 'A new version of Wize is ready';
const notice = (page: Page) => page.getByRole('status').filter({ hasText: NOTICE });

/** Open Wize and wait until the installed worker controls the page. */
async function openInstalled(page: Page, path = '') {
  await page.goto(baseURL + path);
  await settle(page);
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
}

/** Release a new version and have the page look for it, as it does on return to the app. */
async function publishAndCheck(page: Page) {
  release();
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.update());
}

const currentCaches = (page: Page) => page.evaluate(() => window.caches.keys());

// The tests share one served copy and release new versions into it, so they run in turn.
test.describe.configure({ mode: 'serial' });

test('offers a calm Refresh when a new version is ready', async ({ page }) => {
  const errors = watchForErrors(page);
  await openInstalled(page);
  await expect(page.getByText(NOTICE)).toHaveCount(0);
  expect(await currentCaches(page)).toHaveLength(1);

  await publishAndCheck(page);
  const toast = notice(page);
  await expect(toast).toBeVisible();
  await expect(toast.getByRole('button', { name: 'Dismiss' })).toBeVisible();
  // Readable in both themes.
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await settle(page);
    expect(await seriousViolations(page), `${colorScheme} theme`).toEqual([]);
  }
  // Nothing reloads by itself: the old version keeps running until asked.
  expect(await currentCaches(page)).toHaveLength(2);

  await Promise.all([page.waitForEvent('load'), toast.getByRole('button', { name: 'Refresh' }).click()]);
  await settle(page);
  await expect(page.getByText(NOTICE)).toHaveCount(0);

  // The new version took over and the old cache is gone.
  await expect.poll(() => currentCaches(page)).toEqual([expect.stringMatching(new RegExp(`^wize-[0-9a-f]{12}-r${version}$`))]);
  expect(errors).toEqual([]);
});

test('the notice comes back after another message is shown over it', async ({ page }) => {
  await openInstalled(page, '#/?step=read');
  await publishAndCheck(page);
  await expect(notice(page)).toBeVisible();

  await page.getByRole('button', { name: /^Save Proverbs/ }).first().click();
  await expect(page.getByRole('status')).toContainText('saved');
  await expect(page.getByRole('status')).not.toContainText(NOTICE);
  // Once that message has gone, the update is still on offer.
  await expect(notice(page)).toBeVisible({ timeout: 10_000 });
  await expect(notice(page).getByRole('button', { name: 'Refresh' })).toBeVisible();
});

test('Refresh in one tab brings every open tab to the new version', async ({ page, context }) => {
  const errors = watchForErrors(page);
  await openInstalled(page);
  const other = await context.newPage();
  const otherErrors = watchForErrors(other);
  await openInstalled(other, '#/journal');
  await other.evaluate(() => Object.assign(window, { __oldVersion: true }));

  await publishAndCheck(page);
  await expect(notice(page)).toBeVisible();
  await expect(notice(other)).toBeVisible();

  await Promise.all([page.waitForEvent('load'), notice(page).getByRole('button', { name: 'Refresh' }).click()]);
  // The other tab follows by itself, rather than running old code against new files.
  await expect.poll(() => other.evaluate(() => !('__oldVersion' in window)), { timeout: 10_000 }).toBe(true);
  await settle(other);
  await expect(other.getByText(NOTICE)).toHaveCount(0);
  await expect(other.getByRole('heading', { level: 1 })).toBeVisible();
  expect([...errors, ...otherErrors]).toEqual([]);
});

test('a reflection typed just before Refresh is kept', async ({ page }) => {
  // A first reflection would also bring an achievement toast over the notice; this test is about the notice alone.
  await page.addInitScript(() => {
    if (localStorage.getItem('wize.achievements') === null)
      localStorage.setItem('wize.achievements', JSON.stringify({ version: 1, data: { seen: { 'first-reflection': '2026-01-01' }, started: true } }));
  });
  await openInstalled(page, '#/?step=reflect');
  await publishAndCheck(page);
  await expect(notice(page)).toBeVisible();

  const words = 'Written a moment before the update.';
  await page.getByRole('textbox', { name: /^Reflect/ }).fill(words);
  await Promise.all([page.waitForEvent('load'), notice(page).getByRole('button', { name: 'Refresh' }).click()]);
  await settle(page);

  await page.goto(baseURL + '#/?step=reflect');
  await settle(page);
  await expect(page.getByRole('textbox', { name: /^Reflect/ })).toHaveValue(words);
});
