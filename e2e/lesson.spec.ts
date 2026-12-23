import { expect, test } from '@playwright/test';
import { VIEWPORTS, answerItem, finishLesson, horizontalOverflow, seriousViolations, settle, watchForErrors } from './helpers';

/*
 * Today's lesson, end to end: start it from Today › Practise, check the
 * first answers by keyboard, reload mid-way and pick up where you left off,
 * finish it (checking every exercise type and every feedback sheet with
 * axe, in light and dark), then on to Reflect. And the sound setting.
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
    test(`a lesson from Today on ${size}, ${scheme}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme: scheme });
      const errors = watchForErrors(page);
      await page.goto('#/?step=practise');
      await settle(page);

      const card = page.getByRole('region', { name: /short exercises on Proverbs/ });
      await expect(card).toBeVisible();
      expect(await seriousViolations(page)).toEqual([]);
      await card.getByRole('button', { name: 'Start the lesson' }).click();
      await expect(page).toHaveURL(/lesson=\d{4}-\d{2}-\d{2}/);

      const progress = page.getByRole('progressbar', { name: 'Lesson progress' });
      await expect(progress).toHaveAttribute('aria-valuenow', '0');
      // The question takes focus; Back/Next give way to the lesson.
      await expect(page.locator('[data-item-type] h2')).toBeFocused();
      await expect(page.getByRole('navigation', { name: 'Session', exact: true })).toHaveCount(0);

      // Answer one, then reload: the lesson resumes on the second exercise.
      await page.keyboard.press('1');
      await page.keyboard.press('Enter');
      await expect(page.locator('[data-tone]')).toBeFocused();
      await expect(progress).toHaveAttribute('aria-valuenow', '1');
      await page.reload();
      await settle(page);
      await expect(progress).toHaveAttribute('aria-valuenow', '1');

      const types = new Set<string>();
      await finishLesson(page, async (stage, type) => {
        types.add(type);
        await settle(page);
        expect(await horizontalOverflow(page), `${type} ${stage}: no sideways scroll`).toBeLessThanOrEqual(0);
        expect(await seriousViolations(page), `${type} ${stage}`).toEqual([]);
      });
      expect(types.size).toBeGreaterThanOrEqual(4);

      await settle(page);
      await expect(page.getByRole('heading', { name: 'Lesson complete' })).toBeFocused();
      await expect(page.getByText('Answered well')).toBeVisible();
      await expect(page.getByText('Accuracy')).toHaveCount(0);
      expect(await seriousViolations(page)).toEqual([]);

      // Every answer is in the learning record, once.
      const attempts = await page.evaluate(() => JSON.parse(localStorage.getItem('wize.learning') ?? 'null').data.attempts as { id: string }[]);
      expect(new Set(attempts.map((a) => a.id)).size).toBe(attempts.length);
      expect(attempts.length).toBeGreaterThanOrEqual(5);

      await page.getByRole('button', { name: 'Next: Reflect' }).click();
      await expect(page.getByRole('region', { name: 'Step 3 of 3: Reflect' })).toBeVisible();
      await expect(page).not.toHaveURL(/lesson=/);

      // Back on Practise, the lesson is summed up and Wisdom in Action is there to go deeper.
      await page.getByRole('navigation', { name: 'Session steps' }).getByRole('button', { name: /Practise/ }).click();
      await expect(page.getByRole('heading', { name: 'Lesson complete' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Start the lesson' })).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  }
}

test('Back closes the lesson and returns to its card, keeping the answers', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto('#/journal');
  await settle(page);
  await page.goto('#/?step=practise');
  await settle(page);
  await page.getByRole('button', { name: 'Start the lesson' }).click();
  await expect(page.locator('[data-item-type] h2')).toBeFocused();
  await page.keyboard.press('1');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-tone]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-tone]')).toHaveCount(0);

  await page.goBack();
  await expect(page).toHaveURL(/step=practise/);
  await expect(page).not.toHaveURL(/lesson=/);
  await expect(page.getByRole('button', { name: /Continue the lesson\W+1 of/ })).toBeVisible();

  // The close button does the same, and Back after that leaves Today as before.
  await page.getByRole('button', { name: /Continue the lesson/ }).click();
  await page.getByRole('button', { name: 'Leave the lesson for now' }).click();
  await expect(page.getByRole('button', { name: /Continue the lesson/ })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/#\/journal/);
  expect(errors).toEqual([]);
});

test('a lesson started before questions asked why carries on with the items it began with', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto('#/?step=practise&lesson=open');
  await expect(page.locator('[data-item-type="why"]')).toBeVisible();
  await answerItem(page);
  await expect(page.locator('[data-tone]')).toBeFocused();
  // The same answer, as it was saved by the version before: the first kind of lesson opened with "meaning".
  await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem('wize.learning')!);
    for (const a of stored.data.attempts) {
      a.lessonId = a.lessonId.replace(/deeper:(origin:)?/, '');
      a.id = `${a.lessonId}#meaning:${a.proverbId}`;
    }
    localStorage.setItem('wize.learning', JSON.stringify(stored));
  });
  await page.reload();
  await settle(page);
  await expect(page.getByRole('progressbar', { name: 'Lesson progress' })).toHaveAttribute('aria-valuenow', '1');
  const types = new Set<string>();
  await finishLesson(page, async (_stage, type) => void types.add(type));
  for (const later of ['why', 'weigh', 'scenes', 'yours']) expect([...types]).not.toContain(later);
  expect([...types]).toEqual(expect.arrayContaining(['complete', 'match', 'origin']));
  expect(errors).toEqual([]);
});

test('lesson sounds are off by default and can be turned on in Settings', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.goto('#/settings/appearance');
  await settle(page);
  const group = page.getByRole('group', { name: 'Lesson sounds' });
  await expect(group.getByRole('button', { name: 'Off' })).toHaveAttribute('aria-pressed', 'true');
  await group.getByRole('button', { name: 'On' }).click();
  await expect(group.getByRole('button', { name: 'On' })).toHaveAttribute('aria-pressed', 'true');
  expect(await seriousViolations(page)).toEqual([]);

  await page.reload();
  await settle(page);
  await expect(page.getByRole('group', { name: 'Lesson sounds' }).getByRole('button', { name: 'On' })).toHaveAttribute('aria-pressed', 'true');
  const prefs = await page.evaluate(() => JSON.parse(localStorage.getItem('wize.preferences') ?? 'null').data);
  expect(prefs).toMatchObject({ sounds: true, welcomeDismissed: true });

  // With sounds on, a lesson answer plays without errors.
  await page.goto('#/?step=practise&lesson=open');
  await settle(page);
  await page.keyboard.press('1');
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-tone]')).toBeVisible();
  expect(errors).toEqual([]);
});
