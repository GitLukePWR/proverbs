import { expect, test, type Page } from '@playwright/test';
import { seedStorage, settle, storedJournal, watchForErrors } from './helpers';

/** An iPhone's visible area in Safari, with its toolbars: shorter than the 812px of the screen. */
const PHONE_SAFARI = { width: 390, height: 664 };

async function inView(page: Page, selector: string) {
  const box = await page.locator(selector).first().boundingBox();
  expect(box).not.toBeNull();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(PHONE_SAFARI.height + 1);
}

test('in a lesson, the action button stays under the thumb on a phone, whatever the exercise', async ({ page }) => {
  const errors = watchForErrors(page);
  await seedStorage(page, storedJournal([]));
  await page.setViewportSize(PHONE_SAFARI);
  await page.goto('#/?step=practise');
  await settle(page);
  await page.getByRole('button', { name: /Start the lesson/ }).click();
  const seen = new Set<string>();
  for (let i = 0; i < 8; i++) {
    const item = page.locator('[data-item-type]');
    if (!(await item.waitFor({ timeout: 3000 }).then(() => true, () => false))) break;
    const type = (await item.getAttribute('data-item-type'))!;
    if (seen.has(type) && type !== 'match') break;
    seen.add(type);
    await expect(page.locator('[data-action-bar="pinned"]')).toBeVisible();
    await inView(page, '[data-action-bar="pinned"] button');
    if (type === 'match') break;
    await page.keyboard.press('1');
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: /^(Continue|Next)/ }).last().click();
    await expect(item).not.toHaveAttribute('data-item-type', type, { timeout: 3000 }).catch(() => {});
  }
  expect(seen.size).toBeGreaterThan(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(PHONE_SAFARI.width);
  expect(errors).toEqual([]);
});

test('finishing the day hands back the one thing you said you would try', async ({ page }) => {
  await seedStorage(page, storedJournal([]));
  await page.setViewportSize(PHONE_SAFARI);
  await page.goto('#/?step=reflect');
  await settle(page);
  const fields = page.locator('textarea');
  await fields.nth(1).fill('My friend is worried about work.');
  await fields.nth(2).fill('Send her a short message today.');
  await fields.nth(2).blur();
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
  await expect(page.locator('[data-done-plan]')).toContainText('Send her a short message today.');
});

test('the journal reads by month and leads each entry with your own words', async ({ page }) => {
  await seedStorage(page, storedJournal([1, 40]));
  await page.goto('#/journal');
  await settle(page);
  const months = page.locator('[data-journal-month]');
  await expect(months).toHaveCount(2);
  const first = page.locator('a[href*="/journal/je_e2e-1"]');
  await expect(first).toContainText(/^Proverbs 15:1.*Day 1: kept my voice low/);
});

test('a past entry opens on your own words, with the explanation after them', async ({ page }) => {
  await seedStorage(page, storedJournal([1]));
  await page.setViewportSize(PHONE_SAFARI);
  await page.goto('#/journal/je_e2e-1');
  await settle(page);
  const yours = page.getByText('Day 1: kept my voice low.');
  const meaning = page.getByText(/In today’s words/i).first();
  const [a, b] = [await yours.boundingBox(), await meaning.boundingBox()];
  expect(a!.y).toBeLessThan(b!.y);
});

test('Explore leads with search, and searching puts results straight under it', async ({ page }) => {
  await seedStorage(page, storedJournal([]));
  await page.setViewportSize(PHONE_SAFARI);
  await page.goto('#/explore');
  await settle(page);
  const search = page.getByRole('searchbox', { name: /Search studies/ }).or(page.getByLabel(/Search studies/)).first();
  await inView(page, 'input[type=search], input[placeholder^="Try"]');
  const journeys = page.locator('#journeys-heading');
  await expect(journeys).toBeVisible();
  const before = await search.boundingBox();
  await search.fill('anger');
  await expect(journeys).toHaveCount(0);
  expect((await search.boundingBox())!.y).toBe(before!.y);
  await search.fill('');
  await expect(journeys).toBeVisible();
});
