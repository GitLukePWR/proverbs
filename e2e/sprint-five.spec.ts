import { expect, test } from '@playwright/test';
import { seedStorage, seriousViolations, settle, storedJournal, watchForErrors } from './helpers';

/** An iPhone's visible area in Safari, with its toolbars. */
const PHONE_SAFARI = { width: 390, height: 664 };

test('yesterday’s plan: one tap says how it went, it stays with that entry, and Progress counts it', async ({ page }) => {
  const errors = watchForErrors(page);
  // One reflection yesterday, with the plan "Pause before answering."
  await seedStorage(page, storedJournal([1]));
  await page.setViewportSize(PHONE_SAFARI);
  await page.goto('#/?step=reflect');
  await settle(page);

  const checkIn = page.locator('[data-check-in]');
  await expect(checkIn).toContainText('Pause before answering.');
  const tried = checkIn.getByRole('button', { name: 'I tried it' });
  await expect(tried).toHaveAttribute('aria-pressed', 'false');
  await tried.click();
  await expect(tried).toHaveAttribute('aria-pressed', 'true');
  await expect(checkIn).toContainText('Following through is how wisdom becomes habit.');
  // Changing your mind is one more tap.
  await checkIn.getByRole('button', { name: 'Partly' }).click();
  await expect(checkIn.getByRole('button', { name: 'Partly' })).toHaveAttribute('aria-pressed', 'true');
  await expect(tried).toHaveAttribute('aria-pressed', 'false');
  expect(await seriousViolations(page)).toEqual([]);

  // Saved on yesterday's entry, so it survives a reload; the check-in has done its job and stays away.
  await page.reload();
  await settle(page);
  await expect(page.locator('[data-check-in]')).toHaveCount(0);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('wize.journal')!).data['je_e2e-1'].followThrough);
  expect(stored.outcome).toBe('partly');

  // The journal marks it, and the entry can still change the answer.
  await page.goto('#/journal');
  await settle(page);
  await expect(page.locator('[data-entry-tried]')).toHaveText('Plan partly tried');
  await page.goto('#/journal/je_e2e-1');
  await settle(page);
  const plan = page.locator('[data-entry-plan]');
  await expect(plan.getByRole('button', { name: 'Partly' })).toHaveAttribute('aria-pressed', 'true');
  await plan.getByRole('button', { name: 'I tried it' }).click();
  await expect(plan.getByRole('button', { name: 'I tried it' })).toHaveAttribute('aria-pressed', 'true');

  // Progress counts reflection, not only lessons.
  await page.goto('#/progress');
  await settle(page);
  await expect(page.getByText('Reflection written', { exact: true }).locator('..')).toContainText('1');
  await expect(page.getByText('Plan you tried').locator('..')).toContainText('1');
  expect(errors).toEqual([]);
});

test('on a phone the day’s arrows share the label line, so the heading stays on one line', async ({ page }) => {
  await seedStorage(page, storedJournal([]));
  for (const width of [320, 375, 390]) {
    await page.setViewportSize({ width, height: 700 });
    for (const route of ['#/', '#/day/2026-01-07']) {
      await page.goto(route);
      await settle(page);
      const heading = await page.locator('#day-heading').boundingBox();
      const nav = await page.getByRole('navigation', { name: 'Change day' }).boundingBox();
      // One line of heading, and the arrows end before it starts.
      expect(heading!.height).toBeLessThan(45);
      expect(nav!.y + nav!.height).toBeLessThanOrEqual(heading!.y + 12);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0);
    }
  }
});

test('a day finished without its lesson can start it from Done, and closing it returns to Done', async ({ page }) => {
  const errors = watchForErrors(page);
  await seedStorage(page, storedJournal([]));
  await page.setViewportSize(PHONE_SAFARI);
  await page.goto('#/?step=reflect');
  await settle(page);
  await page.locator('textarea').first().fill('Fair beats big.');
  await page.getByRole('button', { name: /Next: Done|Finish/ }).click();
  await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();

  await page.locator('[data-done-lesson]').click();
  await expect(page.locator('[data-item-type]')).toBeVisible();
  // Closing goes straight back to Done.
  await page.getByRole('button', { name: /Close|Leave/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('the first tap on Next counts, whatever the time of day', async ({ page }) => {
  // At 12:48 the “Started” line is long enough to wrap on a phone. It used to
  // appear as the tap left the field, and moved the button from under it.
  await page.clock.install({ time: new Date('2026-12-22T00:48:00') });
  await seedStorage(page, storedJournal([]));
  await page.setViewportSize(PHONE_SAFARI);
  await page.goto('#/?step=reflect');
  await settle(page);
  await page.locator('textarea').first().fill('Fair beats big.');
  await page.getByRole('button', { name: /Next: Done|Finish/ }).click();
  await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
});
