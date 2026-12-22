import { expect, test, type Page } from '@playwright/test';
import { VIEWPORTS, horizontalOverflow, seedStorage, seriousViolations, settle, storedJournal, watchForErrors } from './helpers';

/**
 * Levels, achievements and items for someone who used Wize before December
 * 2026: nothing they had is lost, what they had already done is granted
 * once, and every locked item says how to unlock it.
 */

const pad = (n: number) => String(n).padStart(2, '0');
function dayKey(daysAgo: number) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** What the version before stored for 3,100 XP over 62 days: level 12, in the mantle, with one achievement noted. */
function longTimeUser(): Record<string, string> {
  const dailyXp = Object.fromEntries(Array.from({ length: 62 }, (_, i) => [dayKey(i + 1), 50]));
  return {
    ...storedJournal([]),
    'wize.journal': JSON.stringify({ version: 1, data: {} }),
    'wize.habit': JSON.stringify({ version: 1, data: { dailyXp, reflectionXp: {}, entryXp: {}, frozenDays: [], settledThrough: null, welcomeBackSeenOn: dayKey(0) } }),
    'wize.achievements': JSON.stringify({ version: 1, data: { seen: { 'week-in-a-row': '2026-11-01', 'full-week': '2026-11-01' }, started: true, dayDoneOn: null } }),
    'wize.preferences': JSON.stringify({ version: 1, data: { outfit: 'mantle', hairStyle: 'bun', outfitsSeenLevel: 12 } }),
  };
}
const stored = (page: Page, key: string) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null')?.data, key);

test('someone at level 12 stays there, keeps what they wore, and is granted what they had done, once', async ({ page }) => {
  const errors = watchForErrors(page);
  await seedStorage(page, longTimeUser());
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/');
  await settle(page);
  await expect(page.locator('#profile-button svg[data-character]')).toHaveAttribute('data-character', 'mantle');
  // One message for them all, not one each.
  await expect(page.getByRole('status').filter({ hasText: /^\d+ new achievements you’d already reached/ })).toBeVisible();
  await expect.poll(async () => (await stored(page, 'wize.habit')).headStart).toBe(610);
  const { seen } = await stored(page, 'wize.achievements');
  expect(seen).toMatchObject({ 'week-in-a-row': '2026-11-01', 'days-50': dayKey(0), 'run-30': dayKey(0) });

  await page.goto('#/progress');
  await settle(page);
  await expect(page.getByText('Level 12', { exact: true })).toBeVisible();
  await expect(page.getByText('3,100', { exact: true })).toBeVisible();
  await expect(page.getByText('850 XP to level 13, which unlocks the Starry night')).toBeVisible();

  // Next time: nothing granted again, and the level where it was.
  await page.reload();
  await settle(page);
  await expect(page.getByRole('status').filter({ hasText: /achievement/ })).toHaveCount(0);
  expect((await stored(page, 'wize.habit')).headStart).toBe(610);
  expect((await stored(page, 'wize.achievements')).seen).toEqual(seen);

  // Items at levels already passed are open and marked new; the outfits already looked at are not.
  await page.goto('#/profile/character');
  await settle(page);
  await page.getByRole('tab', { name: 'Outfits' }).click();
  await expect(page.locator('[data-item="lamplight"]')).toHaveAccessibleName('Lamplight robe, unlocked');
  await page.getByRole('tab', { name: /^Accessories/ }).click();
  await expect(page.locator('[data-item="spectacles"]')).toHaveAccessibleName('Round spectacles, unlocked, new');
  await expect(page.locator('[data-item="ember-pin"]')).toHaveAccessibleName('Ember pin, unlocked, new');
  await page.locator('[data-item="straw-hat"]').click();
  await expect(page.locator('[data-character-status="locked"]')).toContainText('Unlocks at Level 17 · Storyteller');
  await page.locator('[data-item="feather-pen"]').click();
  await expect(page.locator('[data-character-status="locked"]')).toContainText('Unlocks with the achievement “Fifty days of words”. Write a reflection on fifty days.');
  expect(errors).toEqual([]);
});

for (const scheme of ['light', 'dark'] as const) {
  for (const [size, viewport] of Object.entries(VIEWPORTS)) {
    test(`accessories, backgrounds and achievements pass axe and fit in ${scheme} on ${size}`, async ({ page }) => {
      await seedStorage(page, longTimeUser());
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize(viewport);
      await page.goto('#/profile/character');
      await settle(page);
      for (const [tab, item] of [['Accessories', 'spectacles'], ['Backgrounds', 'scroll-hall']] as const) {
        await page.getByRole('tab', { name: new RegExp(`^${tab}`) }).click();
        await page.locator(`[data-item="${item}"]`).click();
        await settle(page);
        expect(await horizontalOverflow(page)).toBe(0);
        expect(await seriousViolations(page)).toEqual([]);
      }
      await page.goto('#/progress?tab=achievements');
      await settle(page);
      for (const button of await page.getByRole('button', { name: /^Show \d+ more$/ }).all()) await button.click();
      await expect(page.locator('[data-achievements-hidden="5"]')).toBeVisible();
      expect(await horizontalOverflow(page)).toBe(0);
      expect(await seriousViolations(page)).toEqual([]);
    });
  }
}
