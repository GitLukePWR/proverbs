import { expect, test, type Page } from '@playwright/test';
import { VIEWPORTS, horizontalOverflow, seedStorage, seriousViolations, settle, storedJournal, watchForErrors } from './helpers';

const pad = (n: number) => String(n).padStart(2, '0');
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** A returning user with `xp` XP from earlier days (and the journal of storedJournal). */
function withXp(xp: number): Record<string, string> {
  const dailyXp: Record<string, number> = {};
  for (let i = 1, left = xp; left > 0; i++, left -= 40) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dailyXp[dayKey(d)] = Math.min(40, left);
  }
  return {
    ...storedJournal([]),
    'wize.journal': JSON.stringify({ version: 1, data: {} }),
    'wize.habit': JSON.stringify({ version: 1, data: { dailyXp, reflectionXp: {}, entryXp: {}, frozenDays: [], settledThrough: null, welcomeBackSeenOn: dayKey(new Date()) } }),
  };
}

const headerCharacter = (page: Page) => page.locator('#profile-button svg[data-character]');

test('choose an outfit in Profile: it shows everywhere, and is still on after a reload', async ({ page }) => {
  const errors = watchForErrors(page);
  await seedStorage(page, withXp(100));
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/');
  await settle(page);
  await expect(headerCharacter(page)).toHaveAttribute('data-character', 'linen');
  // Level 3 unlocked two outfits: the profile button says so, quietly.
  await expect(page.locator('#profile-button')).toHaveAccessibleName(/new outfits to try$/);

  await page.locator('#profile-button').click();
  await expect(page.locator('[data-profile-new-outfits]')).toHaveText('2 new outfits');
  await page.getByRole('link', { name: /Your character/ }).click();
  await expect(page).toHaveURL(/#\/profile\/character$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Your character' })).toBeFocused();

  // A locked outfit can be looked at but not worn.
  await page.getByRole('button', { name: /^Gleaner’s shawl, locked/ }).click();
  await expect(page.locator('[data-character-status="locked"]')).toContainText('Unlocks at Level 5 · Gleaner');
  await expect(page.getByRole('button', { name: 'Wear this' })).toHaveCount(0);

  await page.getByRole('button', { name: /^Traveller’s cloak, unlocked/ }).click();
  await page.getByRole('button', { name: 'Wear this' }).click();
  await expect(page.locator('[data-character-status="wearing"]')).toBeVisible();

  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL(/#\/profile$/);
  await expect(page.locator('#profile-character')).toBeFocused();
  await expect(page.locator('[data-profile-character]')).toContainText('Traveller’s cloak');
  // Looked at: no longer new.
  await expect(page.locator('[data-profile-new-outfits]')).toHaveCount(0);

  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(headerCharacter(page)).toHaveAttribute('data-character', 'cloak');
  await expect(page.locator('[data-profile-new-outfit]')).toHaveCount(0);

  await page.reload();
  await settle(page);
  await expect(headerCharacter(page)).toHaveAttribute('data-character', 'cloak');
  expect(errors).toEqual([]);
});

test('an outfit unlocked by practice is announced once you finish writing, not while you write', async ({ page }) => {
  await seedStorage(page, withXp(25));
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/?step=reflect');
  await settle(page);
  const field = page.locator('textarea').first();
  await field.click();
  await field.fill('Answer gently, even when it is hard.');
  // 5 XP for the answer reaches level 2 (30 XP), which unlocks the Morning scarf.
  await expect(page.locator('#profile-button')).toHaveAccessibleName(/a new outfit to try$/);
  await page.waitForTimeout(600);
  await expect(page.getByText(/New outfit unlocked/)).toHaveCount(0);
  await field.blur();
  // This first reflection is also an achievement: its toast comes first, and the outfit waits its turn.
  await expect(page.getByText('New outfit unlocked: Morning scarf')).toBeVisible({ timeout: 12_000 });
  await page.getByRole('button', { name: 'See it' }).click();
  await expect(page).toHaveURL(/#\/profile\/character$/);
  await expect(page.getByRole('button', { name: /^Morning scarf, unlocked, new$/ })).toBeVisible();
});

for (const scheme of ['light', 'dark'] as const) {
  for (const [size, viewport] of Object.entries(VIEWPORTS)) {
    test(`the outfit screen passes axe and fits in ${scheme} on ${size}`, async ({ page }) => {
      await seedStorage(page, withXp(500));
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize(viewport);
      await page.goto('#/profile/character');
      await settle(page);
      await expect(page.locator('h1')).toHaveCount(1);
      expect(await horizontalOverflow(page)).toBe(0);
      expect(await seriousViolations(page)).toEqual([]);
    });
  }
}

test('switching theme keeps the character and its disc follows the theme', async ({ page }) => {
  await seedStorage(page, withXp(100));
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/profile/character');
  await settle(page);
  await page.getByRole('button', { name: /^Traveller’s cloak/ }).click();
  await page.getByRole('button', { name: 'Wear this' }).click();
  const disc = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-avatar').trim());
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
  const light = await disc();
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  const dark = await disc();
  expect(light).not.toBe(dark);
  await expect(page.locator('[data-character-preview] svg[data-character]')).toHaveAttribute('data-character', 'cloak');
});
