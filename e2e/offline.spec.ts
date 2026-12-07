import { expect, test } from '@playwright/test';
import { settle, watchForErrors } from './helpers';

/*
 * The service worker: one cache per build, named after the build id, holding
 * the app shell, and the app opens offline after the first visit.
 */
test('caches this build and opens offline', async ({ page, context }) => {
  const errors = watchForErrors(page);
  await page.goto('./');
  await settle(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  // Wait until the worker is in control of the page.
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);

  const caches = await page.evaluate(async () => {
    const keys = await window.caches.keys();
    const out: { key: string; hasShell: boolean; count: number }[] = [];
    for (const key of keys) {
      const cache = await window.caches.open(key);
      out.push({ key, hasShell: !!(await cache.match('./index.html')), count: (await cache.keys()).length });
    }
    return out;
  });
  expect(caches).toHaveLength(1);
  expect(caches[0]!.key).toMatch(/^wize-[0-9a-f]{12}$/);
  expect(caches[0]!.hasShell).toBe(true);
  expect(caches[0]!.count).toBeGreaterThan(10);

  await context.setOffline(true);
  await page.goto('./#/journal');
  await settle(page);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.goto('./#/explore?tab=chapters');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await context.setOffline(false);

  expect(errors).toEqual([]);
});
