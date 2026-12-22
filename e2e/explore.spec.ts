import { expect, test, type Page } from '@playwright/test';
import { VIEWPORTS, horizontalOverflow, seriousViolations, settle, watchForErrors } from './helpers';

/*
 * Explore, end to end: the studies list a page at a time (by touch and by
 * keyboard), coming back to the same place in it from a study, a search with
 * no matches that leads somewhere.
 */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('wize.preferences') === null)
      localStorage.setItem('wize.preferences', JSON.stringify({ version: 1, data: { welcomeDismissed: true } }));
  });
});

const studies = (page: Page) => page.locator('[data-studies] > li');
const showMore = (page: Page) => page.getByRole('button', { name: /^Show more/ });
const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

for (const [size, viewport] of Object.entries(VIEWPORTS)) {
  test(`the studies list opens a page at a time, and Back returns to the same place, on ${size}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const errors = watchForErrors(page);
    await page.goto('#/explore');
    await settle(page);
    await expect(studies(page)).toHaveCount(20);

    // The next studies take the button's place: the page stays still.
    await showMore(page).scrollIntoViewIfNeeded();
    await settle(page);
    const before = await scrollY(page);
    await showMore(page).click();
    await expect(studies(page)).toHaveCount(40);
    await expect(studies(page).nth(20).getByRole('link')).toBeFocused();
    expect(await scrollY(page)).toBe(before);

    // By keyboard too.
    await showMore(page).focus();
    await page.keyboard.press('Enter');
    await expect(studies(page)).toHaveCount(60);
    await expect(studies(page).nth(40).getByRole('link')).toBeFocused();
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    expect(await seriousViolations(page)).toEqual([]);

    // Into a study well past the first page and out again, by the page's own Back and the browser's.
    const far = studies(page).nth(52).getByRole('link');
    await far.scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 120);
    await settle(page);
    await page.waitForTimeout(200);
    const place = await scrollY(page);
    expect(place).toBeGreaterThan(1500);
    for (const back of [() => page.getByRole('button', { name: 'Back', exact: true }).click(), () => page.goBack()]) {
      await far.click();
      await expect(page).toHaveURL(/#\/proverb\//);
      await settle(page);
      await back();
      await expect(studies(page)).toHaveCount(60);
      await expect.poll(() => scrollY(page)).toBe(place);
      await settle(page);
    }
    // Even when the study was reloaded in between.
    await far.click();
    await expect(page).toHaveURL(/#\/proverb\//);
    // The study is on screen before the reload: the address changes first.
    await expect(page.getByRole('button', { name: 'Back', exact: true })).toBeVisible();
    await settle(page);
    await page.reload();
    await settle(page);
    await page.goBack();
    await expect(studies(page)).toHaveCount(60);
    await expect.poll(() => scrollY(page)).toBe(place);

    // To the end: every study, and no button left.
    for (const count of [80, 100, 108]) {
      await showMore(page).click();
      await expect(studies(page)).toHaveCount(count);
    }
    await expect(showMore(page)).toHaveCount(0);

    // A new filter starts at its own first page.
    await page.getByRole('button', { name: 'Wisdom', exact: true }).click();
    await expect(page).not.toHaveURL(/show=/);
    // The address changes a moment before the list is drawn again.
    await expect.poll(() => studies(page).count()).toBeLessThanOrEqual(25);
    expect(errors).toEqual([]);
  });
}

for (const scheme of ['light', 'dark'] as const) {
  test(`a search with no matches leads on, ${scheme}`, async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.phone);
    await page.emulateMedia({ colorScheme: scheme });
    const errors = watchForErrors(page);
    await page.goto('#/explore?q=zebra');
    await settle(page);
    const empty = page.locator('[data-no-matches]');
    await expect(empty).toContainText('No guided studies match “zebra”.');
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    expect(await seriousViolations(page)).toEqual([]);
    await expect(empty.getByRole('link', { name: /^Read Proverbs \d+$/ })).toBeVisible();
    await empty.getByRole('button', { name: 'Work', exact: true }).click();
    // The topic chosen is in view in the row of topics, with focus, and has studies.
    const chip = page.getByRole('group', { name: 'Filter by topic' }).getByRole('button', { name: 'Work' });
    await expect(chip).toBeFocused();
    await expect(chip).toBeInViewport({ ratio: 1 });
    expect(await studies(page).count()).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });
}

test('a screen inside a tab lights that tab, and tapping it goes to the tab', async ({ page }) => {
  for (const viewport of Object.values(VIEWPORTS)) {
    await page.setViewportSize(viewport);
    const tab = (name: string) => page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name }).filter({ visible: true });
    for (const [path, name] of [['review', 'Learn'], ['proverb/prov-15-1', 'Explore'], ['journey/jr-words', 'Explore'], ['day/2026-12-01', 'Today']] as const) {
      await page.goto(`#/${path}`);
      await settle(page);
      await expect(tab(name)).toHaveAttribute('aria-current', 'true');
      await expect(tab(name)).toHaveClass(/text-forest/);
      await expect(page.locator('nav[aria-label="Primary"]:visible [aria-current]')).toHaveCount(1);
      await tab(name).click();
      await expect(tab(name)).toHaveAttribute('aria-current', 'page');
    }
  }
});
