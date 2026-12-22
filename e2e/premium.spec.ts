import { expect, test, type Page } from '@playwright/test';
import { VIEWPORTS, finishLesson, horizontalOverflow, seriousViolations, settle, watchForErrors } from './helpers';

/*
 * Premium, end to end, with the demo (mock) provider: hit the free review
 * limit, open the paywall from it, "buy" (no payment: the demo), see every
 * limit lifted (review, path, streak freezes, detailed stats), restore after
 * the device forgets, then end Premium and see the free limits come back
 * with nothing deleted. The paywall is checked with axe at phone and
 * desktop widths, in light and dark.
 */

const pad = (n: number) => String(n).padStart(2, '0');
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysFrom = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dayKey(d);
};
const IDS = ['prov-3-5-6', 'prov-1-7', 'prov-4-23', 'prov-15-1', 'prov-27-17', 'prov-16-18', 'prov-18-21', 'prov-6-6-8', 'prov-10-4', 'prov-10-9'];

/** A learning record with `due` proverbs due today. */
function learning(due: number) {
  const now = new Date().toISOString();
  const mastery: Record<string, unknown> = {};
  IDS.slice(0, due).forEach((proverbId, i) => {
    mastery[proverbId] = { proverbId, box: (i % 3) + 1, due: daysFrom(0), lastPractisedOn: daysFrom(-4), correctCount: 2, missedCount: 0, updatedAt: now };
  });
  return JSON.stringify({ version: 1, data: { attempts: [], mastery, seed: { at: now, proverbs: 0 } } });
}

async function seed(page: Page, due: number) {
  await page.addInitScript((record) => {
    if (localStorage.getItem('wize.preferences') !== null) return;
    localStorage.setItem('wize.preferences', JSON.stringify({ version: 1, data: { welcomeDismissed: true } }));
    localStorage.setItem('wize.learning', record);
  }, learning(due));
}

const attemptCount = (page: Page) => page.evaluate(() => (JSON.parse(localStorage.getItem('wize.learning') ?? 'null').data.attempts as unknown[]).length);

test('hit a limit, unlock Premium (demo), restore it, then end it with nothing lost', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = watchForErrors(page);
  await seed(page, 8);

  // Free: the path has locked units, detailed stats are locked, one freeze at most.
  await page.goto('#/learn');
  await settle(page);
  expect(await page.locator('[data-locked]').count()).toBeGreaterThan(0);
  await page.goto('#/progress');
  await settle(page);
  await expect(page.getByRole('region', { name: 'Detailed stats' })).toBeVisible();

  // Review five (the free limit), then the calm limit with a way to Premium.
  await page.goto('#/review');
  await settle(page);
  await expect(page.locator('[data-advanced-review="locked"]')).toBeVisible();
  await page.getByRole('button', { name: 'Start review' }).click();
  expect(await finishLesson(page, undefined, 'Review complete')).toBe(5);
  await page.getByRole('button', { name: 'Done' }).click();
  const limit = page.locator('[data-review-state="limit"]');
  await expect(limit).toBeVisible();
  await limit.getByRole('link', { name: 'Unlimited review is part of Premium' }).click();

  // The paywall, with the reason, the demo notice, and Back in view.
  await expect(page).toHaveURL(/#\/premium\?from=unlimitedReview$/);
  await settle(page);
  await expect(page.locator('[data-paywall-reason]')).toHaveText('Unlimited review is part of Premium');
  await expect(page.locator('[data-demo-notice]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Back', exact: true })).toBeInViewport();
  await expect(page.getByRole('radio', { name: /Monthly/ })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('radio', { name: /Yearly/ })).toContainText('£2.92 a month, billed once a year. Save £24.89 a year compared with monthly.');
  await expect(page.locator('[data-demo-outcome]')).toHaveCount(0); // development-only controls never ship
  expect(await seriousViolations(page)).toEqual([]);

  await page.getByRole('radio', { name: /Yearly/ }).click();
  await page.getByRole('button', { name: 'Try Premium free (demo)' }).click();
  await expect(page.getByRole('heading', { name: 'Premium is on' })).toBeFocused();
  await expect(page.getByText(/Yearly plan, as a demo on this device\. Nothing was charged\./)).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);

  // Continue returns to Review, where the limit is lifted and drills are open.
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL(/#\/review$/);
  await expect(page.getByRole('heading', { name: '3 to review' })).toBeVisible();
  await expect(page.locator('[data-advanced-review="open"]')).toBeVisible();
  await page.getByRole('button', { name: 'Weakest first' }).click();
  await expect(page).toHaveURL(/#\/review\?session=review/);
  await expect(page.getByRole('progressbar', { name: 'Review progress' })).toHaveAttribute('aria-valuemax', '5');
  await page.goBack();

  // Every unit is open; detailed stats show; up to three freezes.
  await page.goto('#/learn');
  await settle(page);
  await expect(page.locator('[data-locked]')).toHaveCount(0);
  await expect(page.locator('[data-more-units]')).toHaveCount(0);
  await page.goto('#/progress');
  await settle(page);
  await expect(page.getByRole('heading', { name: 'XP over the last 30 days' })).toBeVisible();
  await expect(page.getByText('Streak freezes held').locator('..')).toContainText('of 3');

  // The device forgets (as on a new device): free again, until Restore.
  await page.evaluate(() => {
    const doc = JSON.parse(localStorage.getItem('wize.entitlement')!);
    doc.data.entitlement = { premium: false, source: 'none' };
    localStorage.setItem('wize.entitlement', JSON.stringify(doc));
  });
  await page.goto('#/settings/premium');
  await page.reload();
  await settle(page);
  const settings = page.locator('[data-premium-settings]');
  await expect(settings).toHaveAttribute('data-premium-settings', 'free');
  await settings.getByRole('button', { name: 'Restore purchases' }).click();
  await expect(settings).toHaveAttribute('data-premium-settings', 'premium');
  await expect(settings).toContainText('yearly plan (demo, on this device, free)');

  // The demo has no subscription to manage, so there is no Manage button.
  await expect(settings.getByRole('button', { name: 'Manage subscription' })).toHaveCount(0);

  // End Premium: nothing is deleted, the free limits come back.
  const before = await attemptCount(page);
  await settings.getByRole('button', { name: 'End demo Premium on this device' }).click();
  await settings.getByRole('button', { name: 'End Premium' }).click();
  await expect(page.getByRole('status')).toContainText('Premium has ended on this device. Everything you’ve done is kept.');
  await expect(settings).toHaveAttribute('data-premium-settings', 'free');
  expect(await attemptCount(page)).toBe(before);
  await settings.getByRole('button', { name: 'Restore purchases' }).click();
  await expect(settings.locator('[data-premium-message]')).toHaveText('No Premium purchase was found on this device.');

  await page.goto('#/learn');
  await settle(page);
  expect(await page.locator('[data-locked]').count()).toBeGreaterThan(0);
  await page.goto('#/progress');
  await settle(page);
  await expect(page.getByRole('region', { name: 'Detailed stats' })).toBeVisible();
  await expect(page.getByText('Streak freezes held').locator('..')).toContainText('of 1');
  expect(errors).toEqual([]);
});

test('a locked unit opens the paywall, and Back goes back', async ({ page }) => {
  const errors = watchForErrors(page);
  await seed(page, 0);
  await page.goto('#/learn');
  await settle(page);
  const locked = page.locator('[data-locked]').first();
  await locked.getByRole('link', { name: /Included with Wize Premium/ }).click();
  await expect(page).toHaveURL(/#\/premium\?from=allUnits$/);
  await expect(page.locator('[data-paywall-reason]')).toHaveText('Every lesson on the path is part of Premium');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL(/#\/learn$/);
  expect(errors).toEqual([]);
});

for (const scheme of ['light', 'dark'] as const) {
  for (const [size, viewport] of Object.entries(VIEWPORTS)) {
    test(`the paywall on ${size}, ${scheme}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme: scheme });
      const errors = watchForErrors(page);
      await seed(page, 0);
      await page.goto('#/premium?from=detailedStats');
      await settle(page);
      await expect(page.getByRole('heading', { level: 1, name: 'Go deeper with Proverbs' })).toBeVisible();
      // On a desktop screen the plans and the button are in view without scrolling.
      if (size === 'desktop') await expect(page.locator('[data-paywall-buy]')).toBeInViewport({ ratio: 1 });
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      expect(await seriousViolations(page)).toEqual([]);
      // Back stays in view at the foot of the page too.
      await page.getByRole('button', { name: 'Restore purchases' }).scrollIntoViewIfNeeded();
      await expect(page.getByRole('button', { name: 'Back', exact: true })).toBeInViewport();
      // Opened directly, Back goes to Today.
      await page.getByRole('button', { name: 'Back', exact: true }).click();
      await expect(page).toHaveURL(/#\/(\?step=\w+)?$/);
      expect(errors).toEqual([]);
    });
  }
}
