import { expect, test } from '@playwright/test';
import { VIEWPORTS, finishLesson, horizontalOverflow, seriousViolations, settle, watchForErrors } from './helpers';

/*
 * Learn, end to end: open the path from the tab bar, start the suggested
 * lesson, reload mid-way and carry on, finish it, and come back to the path
 * with the node's mastery updated and the next lesson suggested. A free
 * user sees locked units calmly. Checked with axe at phone and desktop
 * widths, in light and dark.
 */

test.beforeEach(async ({ page }) => {
  // Skip the first-run welcome: it is covered by first-day.spec.ts.
  await page.addInitScript(() => {
    if (localStorage.getItem('wize.preferences') === null)
      localStorage.setItem('wize.preferences', JSON.stringify({ version: 1, data: { welcomeDismissed: true } }));
  });
});

for (const scheme of ['light', 'dark'] as const) {
  for (const [size, viewport] of Object.entries(VIEWPORTS)) {
    test(`a lesson from the path on ${size}, ${scheme}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme: scheme });
      const errors = watchForErrors(page);
      await page.goto('#/');
      await settle(page);

      await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Learn' }).filter({ visible: true }).click();
      await expect(page).toHaveURL(/#\/learn$/);
      await settle(page);
      await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      expect(await seriousViolations(page)).toEqual([]);

      // The first lesson is suggested, on the card and on the path.
      const node = page.locator('[data-node="prov-18-21"]');
      await expect(node).toHaveAttribute('data-next', 'true');
      await expect(node).toHaveAccessibleName(/Proverbs 18:21: Words carry weight\. Mastery: New\. Up next\. Start/);
      await node.click();
      await expect(page).toHaveURL(/lesson=prov-18-21&round=1/);
      const progress = page.getByRole('progressbar', { name: 'Lesson progress' });
      await expect(progress).toHaveAttribute('aria-valuenow', '0');
      await expect(page.locator('[data-item-type] h2')).toBeFocused();

      // Answer one, reload: the same lesson resumes.
      await page.keyboard.press('1');
      await page.keyboard.press('Enter');
      await expect(page.locator('[data-tone]')).toBeFocused();
      await page.reload();
      await settle(page);
      await expect(progress).toHaveAttribute('aria-valuenow', '1');

      await finishLesson(page);
      await settle(page);
      await expect(page.getByRole('heading', { name: 'Lesson complete' })).toBeFocused();
      await expect(page.getByText(/\d+ XP from this lesson/)).toBeVisible();
      // A path lesson is a lesson: its finish marks the first-lesson achievement, as the daily lesson's does.
      await expect(page.getByRole('region', { name: 'Achievement reached' })).toContainText('First lesson');
      expect(await seriousViolations(page)).toEqual([]);

      // Path attempts never use a daily or review lesson id.
      const ids = await page.evaluate(() => (JSON.parse(localStorage.getItem('wize.learning') ?? 'null').data.attempts as { lessonId: string }[]).map((a) => a.lessonId));
      expect(ids.length).toBeGreaterThanOrEqual(5);
      for (const id of ids) expect(id).toBe('lesson:prov-18-21:2:deeper:path:prov-18-21:1');

      await page.getByRole('button', { name: /Back to the path/ }).click();
      await expect(page).toHaveURL(/#\/learn$/);
      await expect(node).toBeFocused();
      await expect(node).toHaveAccessibleName(/Mastery: Learning\. Practise again/);
      // The step just earned fills in once, though the lesson was reloaded part-way.
      await expect(node.locator('[data-gained="filled"]')).toHaveCount(1);
      await expect(page.locator('[data-gained]')).toHaveCount(1);
      await expect(page.locator('[data-node="prov-18-13"]')).toHaveAttribute('data-next', 'true');
      await expect(page.getByRole('region', { name: 'Words that build' })).toContainText('1 of 5 practised');
      expect(errors).toEqual([]);
    });
  }
}

test('a free user sees locked units calmly, and a locked lesson’s address shows the path', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto('#/learn');
  await settle(page);
  const locked = page.locator('[data-locked="true"]');
  expect(await locked.count()).toBeGreaterThan(0);
  const first = locked.first();
  await first.scrollIntoViewIfNeeded();
  await expect(first.getByText('Included with Wize Premium')).toBeVisible();
  await expect(first.getByRole('button')).toHaveCount(0);
  expect(await seriousViolations(page)).toEqual([]);

  // Opening a locked lesson by address does not get round the free rule.
  const unit = await first.getAttribute('data-unit');
  const proverb = await first.locator('[data-proverb]').first().getAttribute('data-proverb');
  expect(proverb).toMatch(/^prov-/);
  await page.goto(`#/learn?lesson=${proverb}&round=1`);
  await settle(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveCount(0);
  await expect(page).not.toHaveURL(/lesson=/);
  // A calm word on why, with its unit in view.
  await expect(page.getByRole('status')).toContainText('That lesson is included with Wize Premium');
  await expect(page.locator(`[data-unit="${unit}"]`)).toBeInViewport();

  // Further locked units are folded into one disclosure.
  const more = page.getByRole('button', { name: /more units with Wize Premium/ });
  await expect(more).toHaveAttribute('aria-expanded', 'false');
  await more.click();
  await expect(more).toHaveAttribute('aria-expanded', 'true');
  expect(await page.locator('[data-locked="true"]').count()).toBeGreaterThan(2);
  // Every locked unit, light or dark, stays readable at AA: the lock is shown by an icon, a label and a dashed border, never by fading.
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
    expect(await seriousViolations(page)).toEqual([]);
  }
  expect(errors).toEqual([]);
});

test('a free user gets two extra lessons a day, then a calm limit; a started one can be finished', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto('#/learn');
  await settle(page);
  for (const id of ['prov-18-21', 'prov-18-13']) {
    await page.locator(`[data-node="${id}"]`).click();
    await finishLesson(page);
    await page.getByRole('button', { name: /Back to the path/ }).click();
    await expect(page.locator(`[data-node="${id}"]`)).toBeFocused();
  }
  const upNext = page.locator('[data-up-next]');
  await expect(upNext).toHaveAttribute('data-at-limit', 'true');
  await expect(upNext).toContainText('You’ve had today’s 2 extra lessons. More tomorrow, or unlimited with Wize Premium.');
  // Mastery still shows on every node.
  await expect(page.locator('[data-node="prov-18-21"]')).toHaveAccessibleName(/Mastery: Learning/);
  await page.locator('[data-node="prov-15-1"]').click();
  await expect(page).not.toHaveURL(/lesson=/);
  await expect(page.getByRole('status')).toContainText('extra lessons');
  expect(await seriousViolations(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test('Explore and a journey link to Learn, and a journey opens its unit', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto('#/explore');
  await settle(page);
  await page.getByRole('link', { name: 'Practise them in Learn' }).click();
  await expect(page).toHaveURL(/#\/learn$/);

  await page.goto('#/journey/jr-words');
  await settle(page);
  await page.getByRole('link', { name: /Practise these proverbs in Learn/ }).click();
  await expect(page).toHaveURL(/#\/learn\?unit=jr-words/);
  await expect(page.getByRole('region', { name: 'Words that build' })).toBeInViewport();
  expect(errors).toEqual([]);
});

test('Learn opens at the top from the tab, and a lesson closed comes back to where it was started', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/');
  await settle(page);
  await page.mouse.wheel(0, 600);
  const tabs = page.getByRole('navigation', { name: 'Primary' });
  const scrollY = () => page.evaluate(() => Math.round(window.scrollY));

  // From the tab: the top, with Up next in view, and nothing scrolls by itself after.
  await tabs.getByRole('link', { name: 'Learn' }).filter({ visible: true }).click();
  await settle(page);
  const upNext = page.locator('[data-up-next-start]');
  await expect(upNext).toBeInViewport();
  expect(await scrollY()).toBe(0);
  await page.waitForTimeout(400);
  expect(await scrollY()).toBe(0);

  // Started from Up next, closed: back at the top, on Up next.
  await upNext.click();
  await expect(page).toHaveURL(/lesson=/);
  await page.getByRole('button', { name: 'Leave the lesson for now' }).click();
  await expect(page).toHaveURL(/#\/learn$/);
  await expect(upNext).toBeFocused();
  expect(await scrollY()).toBe(0);

  // Started from its node further down, closed: the same place, on the node.
  const node = page.locator('[data-node="prov-18-13"]');
  await node.scrollIntoViewIfNeeded();
  await settle(page);
  const before = await scrollY();
  expect(before).toBeGreaterThan(0);
  await node.click();
  await expect(page).toHaveURL(/lesson=prov-18-13/);
  await page.getByRole('button', { name: 'Leave the lesson for now' }).click();
  await expect(node).toBeFocused();
  expect(await scrollY()).toBe(before);
});

test('a mastery step earned from Up next waits until its lesson is in view, and never moves with reduced motion', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/learn');
  await settle(page);
  await page.locator('[data-up-next-start]').click();
  await finishLesson(page);
  await page.getByRole('button', { name: /Back to the path/ }).click();
  await settle(page);
  const step = page.locator('[data-node="prov-18-21"] [data-gained]');
  await expect(step).toHaveAttribute('data-gained', 'waiting');
  await page.locator('[data-node="prov-15-1"]').scrollIntoViewIfNeeded();
  await expect(step).toHaveAttribute('data-gained', 'filled');
  // Told once: Forward into the lesson and Back, or another visit, shows it as it is.
  await page.goForward();
  await expect(page).toHaveURL(/lesson=prov-18-21/);
  await page.goBack();
  await expect(page).not.toHaveURL(/lesson=/);
  await expect(page.locator('[data-gained]')).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Journal' }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/#\/journal/);
  await page.goBack();
  await expect(page.locator('[data-node="prov-18-21"]')).toHaveAccessibleName(/Mastery: Learning/);
  await expect(page.locator('[data-gained]')).toHaveCount(0);

  // Reduced motion, left by the browser's own Back: filled at once, with no animation.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('[data-node="prov-18-13"]').click();
  await finishLesson(page);
  await page.goBack();
  const still = page.locator('[data-node="prov-18-13"] [data-gained] > span');
  await expect(still).toHaveCount(1);
  expect(await still.evaluate((el) => [getComputedStyle(el).animationName, el.getBoundingClientRect().height > 9])).toEqual(['none', true]);
});
