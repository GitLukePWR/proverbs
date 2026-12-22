import { expect, test, type Page } from '@playwright/test';
import { VIEWPORTS, horizontalOverflow, seedStorage, seriousViolations, settle, storedJournal, watchForErrors } from './helpers';

const journal = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('wize.journal')!).data);

for (const scheme of ['light', 'dark'] as const) {
  for (const [size, viewport] of Object.entries(VIEWPORTS)) {
    test.describe(`${size}, ${scheme}`, () => {
      test.use({ viewport, colorScheme: scheme });

      test('an entry opens for reading, is edited, deleted and brought back from another screen', async ({ page }) => {
        const errors = watchForErrors(page);
        await seedStorage(page, storedJournal([1, 3]));
        await page.goto('#/journal/je_e2e-1');
        await settle(page);
        await expect(page.getByText('What you wrote')).toBeVisible();
        await expect(page.locator('main textarea')).toHaveCount(0);
        expect(await seriousViolations(page)).toEqual([]);

        const edit = page.getByRole('button', { name: 'Edit this reflection' });
        expect((await edit.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await edit.click();
        await expect(page.getByRole('textbox', { name: /^Understand/ })).toBeFocused();
        expect(await seriousViolations(page)).toEqual([]);
        await page.getByRole('textbox', { name: /^Reflect/ }).fill('Changed my words.');
        await page.getByRole('button', { name: 'Done' }).click();
        await expect(page.locator('[data-entry-part="reflect"] dd')).toHaveText('Changed my words.');
        await expect(edit).toBeFocused();

        const before = await journal(page);
        await page.getByRole('button', { name: 'Delete this entry' }).click();
        await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
        await expect(page).toHaveURL(/#\/journal$/);
        expect(Object.keys(await journal(page))).toEqual(['je_e2e-3']);

        await page.getByRole('link', { name: 'Explore' }).locator('visible=true').first().click();
        await expect(page).toHaveURL(/#\/explore/);
        await expect(page.getByRole('status').filter({ hasText: 'Entry deleted' })).toBeVisible();
        expect(await seriousViolations(page)).toEqual([]);
        await page.getByRole('button', { name: 'Undo' }).click();
        await expect(page.getByRole('status').filter({ hasText: 'Entry restored' })).toBeVisible();
        expect((await journal(page))['je_e2e-1']).toEqual(before['je_e2e-1']);
        expect(errors).toEqual([]);
      });

      test('a search with no matches is not a dead end, and filters wait', async ({ page }) => {
        await seedStorage(page, storedJournal([1, 3]));
        await page.goto('#/journal');
        await settle(page);
        await expect(page.getByLabel('Filter by month')).toHaveCount(0);
        await page.getByRole('searchbox', { name: 'Search your journal' }).fill('zzzz');
        const clear = page.getByText('No reflections match that search.').locator('..').getByRole('button', { name: 'Clear search' });
        await expect(clear).toBeVisible();
        expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
        expect(await seriousViolations(page)).toEqual([]);
        await clear.click();
        await expect(page.locator('a[href*="/journal/je_e2e-"]').first()).toBeVisible();
        expect(page.url()).not.toContain('zzzz');
      });
    });
  }
}

test('Undo on Today fills the blank editor with the restored entry, and no second entry is made', async ({ page }) => {
  await seedStorage(page, storedJournal([0]));
  await page.goto('#/journal/je_e2e-0');
  await settle(page);
  await page.getByRole('button', { name: 'Delete this entry' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('heading', { name: 'Nothing written yet' })).toBeVisible();
  await page.goto('#/?step=reflect'); // a change of hash, not a reload: the offer to undo is still there
  await expect(page.locator('#today-journal')).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  const reflect = page.getByRole('textbox', { name: /^Reflect/ });
  await expect(reflect).toHaveValue('Day 0: kept my voice low.');
  await reflect.fill('More to say.');
  await reflect.blur();
  await expect.poll(async () => (await journal(page))['je_e2e-0'].answers.reflect).toBe('More to say.');
  expect(Object.keys(await journal(page))).toEqual(['je_e2e-0']);
});

test('the same day written in two tabs: neither loses the other’s words', async ({ page, context }) => {
  await seedStorage(page, storedJournal([2]));
  await page.goto('#/?step=reflect');
  const other = await context.newPage();
  await other.goto('#/?step=reflect');
  const here = page.getByRole('textbox', { name: /^Reflect/ });
  const there = other.getByRole('textbox', { name: /^Reflect/ });
  await there.fill('First words.');
  await there.blur();
  await expect(here).toHaveValue('First words.');
  await there.fill('First words. A second paragraph.');
  await there.blur();
  await expect(here).toHaveValue('First words. A second paragraph.');
  await here.press('Control+End');
  await here.pressSequentially(' More from here.');
  await here.blur();
  await expect(there).toHaveValue('First words. A second paragraph. More from here.');
  expect(Object.keys(await journal(page))).toHaveLength(2);
});

for (const path of ['#/journal/je_e2e-1', '#/journal']) {
  test(`turning a tablet keeps the editor open at the caret (${path})`, async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await seedStorage(page, storedJournal([1, 3]));
    await page.goto(path);
    await settle(page);
    await page.getByRole('button', { name: 'Edit this reflection' }).click();
    const act = page.getByRole('textbox', { name: /^Act/ });
    await act.press('Control+End');
    await act.pressSequentially(' More');
    await act.press('ArrowLeft');
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.getByRole('button', { name: 'Journal', exact: true })).toBeVisible();
    await expect(act).toBeFocused();
    await expect(act).toBeInViewport({ ratio: 1 });
    await page.keyboard.type('X');
    await expect(act).toHaveValue('Pause before answering. MorXe');
  });
}

test('Edit brings the answer into view, and a keyboard delete goes straight to Undo', async ({ page }) => {
  await seedStorage(page, storedJournal([1, 3]));
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/journal/je_e2e-1');
  await settle(page);
  await page.getByRole('button', { name: 'Edit this reflection' }).click();
  await expect(page.getByRole('textbox', { name: /^Understand/ })).toBeInViewport({ ratio: 1 });
  await page.getByRole('button', { name: 'Delete this entry' }).press('Enter');
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).press('Enter');
  await expect(page).toHaveURL(/#\/journal$/);
  await expect(page.getByRole('heading', { name: 'Your reflections' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Undo' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('a[href*="/journal/je_e2e-1"]')).toBeFocused();
});
