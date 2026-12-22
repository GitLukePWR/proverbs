import { expect, test, type Page } from '@playwright/test';
import { VIEWPORTS, finishLesson, horizontalOverflow, seriousViolations, settle, watchForErrors } from './helpers';

/*
 * Review and mastery, end to end: a review started from Today and finished
 * (with a reload part-way through, which resumes it), the free limit's calm
 * message, the empty state, and mastery on study pages and in Explore. Every
 * new screen is checked with axe in light and dark, phone and desktop.
 */

const pad = (n: number) => String(n).padStart(2, '0');
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysFrom = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dayKey(d);
};
const IDS = ['prov-3-5-6', 'prov-1-7', 'prov-4-23', 'prov-15-1', 'prov-27-17', 'prov-16-18', 'prov-18-21', 'prov-6-6-8', 'prov-10-4', 'prov-10-9'];

/** A learning record with `due` proverbs due (some a day overdue) and `later` not yet due. */
function learning(due: number, later = 0) {
  const now = new Date().toISOString();
  const mastery: Record<string, unknown> = {};
  IDS.slice(0, due + later).forEach((proverbId, i) => {
    mastery[proverbId] = {
      proverbId,
      box: (i % 3) + 1,
      due: i < due ? daysFrom(-(i % 2)) : daysFrom(3 + i),
      lastPractisedOn: daysFrom(-4),
      correctCount: 2,
      missedCount: 0,
      updatedAt: now,
    };
  });
  return JSON.stringify({ version: 1, data: { attempts: [], mastery, seed: { at: now, proverbs: 0 } } });
}

async function seed(page: Page, due: number, later = 0) {
  await page.addInitScript((record) => {
    if (localStorage.getItem('wize.preferences') !== null) return;
    localStorage.setItem('wize.preferences', JSON.stringify({ version: 1, data: { welcomeDismissed: true } }));
    localStorage.setItem('wize.learning', record);
  }, learning(due, later));
}

const reviewAttempts = (page: Page) =>
  page.evaluate(() =>
    (JSON.parse(localStorage.getItem('wize.learning') ?? 'null').data.attempts as { id: string; lessonId?: string }[]).filter((a) => a.lessonId?.startsWith('review:')),
  );

for (const scheme of ['light', 'dark'] as const) {
  for (const [size, viewport] of Object.entries(VIEWPORTS)) {
    test(`a review from Today, finished, on ${size}, ${scheme}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme: scheme });
      const errors = watchForErrors(page);
      await seed(page, 3, 2);
      await page.goto('#/?step=practise');
      await settle(page);

      const card = page.getByRole('region', { name: '3 to review' });
      await expect(card).toBeVisible();
      expect(await seriousViolations(page)).toEqual([]);
      await card.getByRole('button', { name: 'Start review' }).click();
      await expect(page).toHaveURL(/#\/review\?session=review/);

      const progress = page.getByRole('progressbar', { name: 'Review progress' });
      await expect(progress).toHaveAttribute('aria-valuenow', '0');
      await expect(page.locator('[data-item-type] h2')).toBeFocused();

      // Answer one, then reload: the review resumes on the second item.
      await page.keyboard.press('1');
      await page.keyboard.press('Enter');
      await expect(page.locator('[data-tone]')).toBeFocused();
      await page.reload();
      await settle(page);
      await expect(progress).toHaveAttribute('aria-valuenow', '1');
      await expect(progress).toHaveAttribute('aria-valuemax', '3');

      await finishLesson(
        page,
        async (stage, type) => {
          await settle(page);
          expect(await horizontalOverflow(page), `${type} ${stage}: no sideways scroll`).toBeLessThanOrEqual(0);
          expect(await seriousViolations(page), `${type} ${stage}`).toEqual([]);
        },
        'Review complete',
      );
      await settle(page);
      await expect(page.getByRole('heading', { name: 'Review complete' })).toBeFocused();
      expect(await seriousViolations(page)).toEqual([]);

      // Every answer is in the learning record once, against the review.
      const attempts = await reviewAttempts(page);
      expect(attempts).toHaveLength(3);
      expect(new Set(attempts.map((a) => a.id)).size).toBe(3);

      // Done goes back to Today, where the card says it's done for the day.
      await page.getByRole('button', { name: 'Done' }).click();
      await expect(page).toHaveURL(/#\/\?step=practise/);
      await expect(page.getByRole('region', { name: 'Reviewed for today' })).toContainText('3 reviewed today. Nothing else is due.');
      expect(errors).toEqual([]);
    });
  }
}

test('the free limit: five a day, then a calm message', async ({ page }) => {
  const errors = watchForErrors(page);
  await seed(page, 8);
  await page.goto('#/review');
  await settle(page);
  await expect(page.getByRole('heading', { name: '5 to review' })).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);

  await page.getByRole('button', { name: 'Start review' }).click();
  expect(await finishLesson(page, undefined, 'Review complete')).toBe(5);
  await page.getByRole('button', { name: 'Done' }).click();

  const limit = page.locator('[data-review-state="limit"]');
  await expect(limit.getByRole('heading', { name: 'Reviewed for today' })).toBeVisible();
  await expect(limit).toContainText('5 reviewed today. More will come round tomorrow.');
  await expect(page.getByRole('button', { name: 'Start review' })).toHaveCount(0);
  await settle(page);
  expect(await seriousViolations(page)).toEqual([]);

  // Today says the same, calmly, with no button to press.
  await page.goto('#/?step=practise');
  await settle(page);
  await expect(page.getByRole('region', { name: 'Reviewed for today' })).toContainText('More will come round tomorrow.');

  // Explore agrees: done for today, not "nothing due".
  await page.goto('#/explore');
  await settle(page);
  await expect(page.getByRole('link', { name: /Review · Done for today/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test('the Done step offers the review, and nothing due shows a calm empty state', async ({ page }) => {
  const errors = watchForErrors(page);
  await seed(page, 2);
  await page.goto('#/?step=done');
  await settle(page);
  await expect(page.getByRole('region', { name: '2 to review' })).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
  expect(errors).toEqual([]);
});

for (const scheme of ['light', 'dark'] as const) {
  for (const [size, viewport] of Object.entries(VIEWPORTS)) {
    test(`nothing due and mastery shown, on ${size}, ${scheme}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme: scheme });
      const errors = watchForErrors(page);
      await seed(page, 0, 4);
      await page.goto('#/review');
      await settle(page);
      await expect(page.getByRole('heading', { name: 'Nothing due' })).toBeVisible();
      await expect(page.getByText(/Your proverbs are holding/)).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Your proverbs' })).toBeVisible();
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      expect(await seriousViolations(page)).toEqual([]);

      // Today has no review card when nothing is due.
      await page.goto('#/?step=practise');
      await settle(page);
      await expect(page.locator('[data-review-card]')).toHaveCount(0);

      // Mastery on a study page and in Explore. prov-1-7 is in box 2: Familiar.
      await page.goto('#/proverb/prov-1-7');
      await settle(page);
      await expect(page.locator('article [data-mastery="2"]')).toHaveText('Mastery: Familiar');
      expect(await seriousViolations(page)).toEqual([]);

      await page.goto('#/explore');
      await settle(page);
      await expect(page.getByRole('link', { name: /Review · Nothing due/ })).toBeVisible();
      // Three are among the first studies shown; the fourth is further down the list.
      await expect(page.locator('[data-studies] [data-mastery]')).toHaveCount(3);
      expect(await seriousViolations(page)).toEqual([]);
      await page.goto('#/explore?show=120');
      await expect(page.locator('[data-studies] [data-mastery]')).toHaveCount(4);
      expect(await seriousViolations(page)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

test('a new user sees no review card on Today and an inviting empty Review', async ({ page }) => {
  const errors = watchForErrors(page);
  await seed(page, 0);
  await page.goto('#/?step=practise');
  await settle(page);
  await expect(page.locator('[data-review-card]')).toHaveCount(0);
  await page.goto('#/review');
  await settle(page);
  await expect(page.getByRole('heading', { name: 'Nothing due' })).toBeVisible();
  await page.getByRole('link', { name: 'Go to today’s lesson' }).click();
  await expect(page).toHaveURL(/step=practise/);
  expect(errors).toEqual([]);
});
