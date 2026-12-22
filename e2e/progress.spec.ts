import { expect, test, type Page } from '@playwright/test';
import { VIEWPORTS, finishLesson, horizontalOverflow, seriousViolations, settle, watchForErrors } from './helpers';

/*
 * Progress: opening it from the goal ring's panel, a brand-new user's warm
 * empty state, an active user's summary and the locked detailed stats, the
 * achievements tab, and earning first achievements (on the lesson's finish
 * screen, in the Done card, or as a toast elsewhere). With axe throughout.
 */

const pad = (n: number) => String(n).padStart(2, '0');
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return dayKey(d);
};

/** An active user: practice on most of the last few weeks, two proverbs well known, a reflection. */
function activeUser() {
  const dailyXp: Record<string, number> = {};
  for (let i = 1; i < 40; i++) if (i % 5 !== 3) dailyXp[daysAgo(i)] = 10 + ((i * 7) % 18);
  const now = new Date().toISOString();
  const strong = { proverbId: 'prov-15-1', box: 6, due: daysAgo(-60), lastPractisedOn: daysAgo(1), correctCount: 6, missedCount: 0, updatedAt: now };
  const entry = {
    id: 'je_e2e',
    proverbId: 'prov-15-1',
    proverbReference: 'Proverbs 15:1',
    snapshot: { text: 'A gentle answer turns away wrath.', translationId: 'web', prompts: { understand: 'u', reflect: 'r', act: 'a' } },
    dailyDate: daysAgo(2),
    writtenOn: daysAgo(2),
    createdAt: now,
    updatedAt: now,
    answers: { understand: '', reflect: 'Kept my voice low.', act: '' },
    notes: '',
  };
  return {
    'wize.preferences': JSON.stringify({ version: 1, data: { welcomeDismissed: true } }),
    'wize.habit': JSON.stringify({ version: 1, data: { dailyXp, reflectionXp: {}, entryXp: {}, frozenDays: [], settledThrough: null, welcomeBackSeenOn: daysAgo(0) } }),
    'wize.learning': JSON.stringify({
      version: 1,
      data: { attempts: [], mastery: { 'prov-15-1': strong, 'prov-3-5-6': { ...strong, proverbId: 'prov-3-5-6', box: 2 } }, seed: { at: now, proverbs: 2 } },
    }),
    'wize.journal': JSON.stringify({ version: 1, data: { je_e2e: entry } }),
  };
}

/** Seed storage before the very first load only; later loads see what the app wrote. */
async function seed(page: Page, data: Record<string, string>) {
  await page.addInitScript((d) => {
    if (localStorage.getItem('wize.preferences') === null) for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v);
  }, data);
}

for (const scheme of ['light', 'dark'] as const) {
  for (const [size, viewport] of Object.entries(VIEWPORTS)) {
    test(`a new user opens Progress from Profile on ${size}, ${scheme}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme: scheme });
      await seed(page, { 'wize.preferences': JSON.stringify({ version: 1, data: { welcomeDismissed: true } }) });
      const errors = watchForErrors(page);
      await page.goto('./');
      await settle(page);

      await page.getByRole('link', { name: /^Profile: 0 of 20 XP/ }).click();
      await page.getByRole('link', { name: 'Your progress' }).click();
      await expect(page).toHaveURL(/#\/progress$/);
      await settle(page);
      await expect(page.getByRole('heading', { level: 1, name: 'Your progress' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Your progress starts here' })).toBeVisible();
      await expect(page.getByRole('region', { name: 'Detailed stats' })).toContainText('Included with Wize Premium');
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      expect(await seriousViolations(page)).toEqual([]);

      await page.getByRole('tab', { name: /Achievements/ }).click();
      await expect(page).toHaveURL(/tab=achievements/);
      await settle(page);
      await expect(page.locator('[data-earned="true"]')).toHaveCount(0);
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      expect(await seriousViolations(page)).toEqual([]);
      expect(errors).toEqual([]);
    });

    test(`an active user's progress on ${size}, ${scheme}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme: scheme });
      await seed(page, activeUser());
      const errors = watchForErrors(page);
      await page.goto('#/progress');
      await settle(page);

      await expect(page.getByRole('heading', { name: 'Your progress starts here' })).toHaveCount(0);
      await expect(page.locator('[data-progress-lead]')).toHaveText(/1 reflection written/);
      await expect(page.getByText('XP in all')).toBeVisible();
      await expect(page.getByRole('list', { name: 'This week, Monday to Sunday' }).getByRole('listitem')).toHaveCount(7);
      await expect(page.getByText(/^\d+ of 43 reached/)).toBeVisible();
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      expect(await seriousViolations(page)).toEqual([]);
      // Already reached before this device ever looked: noted quietly, no toast.
      await expect(page.getByText(/Achievement reached/)).toHaveCount(0);

      await page.getByRole('button', { name: 'See achievements' }).click();
      await settle(page);
      await expect(page.locator('[data-achievement="first-reflection"]')).toHaveAttribute('data-earned', 'true');
      // Reached ones lead; what is further off is behind one button.
      await expect(page.locator('[data-achievement]').first()).toHaveAttribute('data-earned', 'true');
      await expect(page.locator('[data-achievement="mastered-10"]')).toHaveCount(0);
      await page.getByRole('button', { name: /^Show \d+ more$/ }).click();
      // One card for each set, plus those reached; the hidden ones are only counted.
      expect(await page.locator('[data-achievement]').count()).toBeGreaterThan(15);
      await expect(page.locator('[data-achievements-hidden]')).toBeVisible();
      await expect(page.locator('[data-achievement="mastered-10"]')).toHaveAttribute('data-earned', 'false');
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      expect(await seriousViolations(page)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

test('earning first achievements: a moment on the lesson’s finish, then one in the Done card', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await seed(page, { 'wize.preferences': JSON.stringify({ version: 1, data: { welcomeDismissed: true } }) });
  const errors = watchForErrors(page);
  await page.goto('#/?step=practise');
  await settle(page);

  await page.getByRole('button', { name: 'Start the lesson' }).click();
  await finishLesson(page, async (stage) => {
    // Nothing interrupts the lesson itself.
    if (stage === 'feedback') await expect(page.getByText(/Achievement reached/)).toHaveCount(0);
  });
  const moment = page.getByRole('region', { name: 'Achievement reached' });
  await expect(moment).toContainText('First lesson');
  await settle(page);
  expect(await seriousViolations(page)).toEqual([]);
  // Celebrated here, so no toast repeats it.
  await expect(page.getByRole('status').filter({ hasText: 'Achievement reached' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Next: Reflect' }).click();
  await page.getByRole('textbox', { name: /^Reflect/ }).fill('Answer gently when I am criticised at work.');
  // Never while writing, nor when the field is left: it waits for Done.
  await page.waitForTimeout(1200);
  await page.getByRole('textbox', { name: /^Reflect/ }).blur();
  await expect(page.getByText(/Achievement reached/)).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Session', exact: true }).getByRole('button', { name: /Finish|Next: Done/ }).click();
  // In the card, with nothing floating over it.
  const card = page.getByRole('region', { name: 'Done for today' });
  await expect(card.getByRole('region', { name: 'Achievement reached' })).toContainText('Achievement reached: First reflection');
  await settle(page);
  await expect(page.getByRole('status').filter({ hasText: 'Achievement reached' })).toHaveCount(0);
  expect(await seriousViolations(page)).toEqual([]);
  // Turning a tablet (one column to two and back) doesn't lose it.
  await page.setViewportSize(VIEWPORTS.desktop);
  await settle(page);
  await expect(card.getByRole('region', { name: 'Achievement reached' })).toBeVisible();
  await page.setViewportSize(VIEWPORTS.phone);
  await card.getByRole('link', { name: 'See your achievements' }).click();

  await expect(page).toHaveURL(/#\/progress\?tab=achievements/);
  await settle(page);
  await expect(page.locator('[data-achievement="first-lesson"]')).toHaveAttribute('data-earned', 'true');
  await expect(page.locator('[data-achievement="first-reflection"]')).toHaveAttribute('data-earned', 'true');
  await expect(page.locator('[data-achievement="first-reflection"]')).toContainText('Reached');

  // Celebrated once: a reload brings no second toast, and the journal text is nowhere in the log.
  await page.reload();
  await settle(page);
  await expect(page.getByText(/Achievement reached/)).toHaveCount(0);
  const log = await page.evaluate(() => localStorage.getItem('wize.achievements') ?? '');
  expect(log).toContain('first-reflection');
  expect(log).not.toContain('criticised');
  expect(errors).toEqual([]);
});

test('an achievement reached on Reflect still comes as a toast when you leave without finishing', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await seed(page, { 'wize.preferences': JSON.stringify({ version: 1, data: { welcomeDismissed: true } }) });
  await page.goto('#/?step=reflect');
  await settle(page);
  await page.getByRole('textbox', { name: /^Reflect/ }).fill('Answer gently.');
  await expect(page.getByText(/Saved on this device/)).toBeVisible();
  await page.getByRole('textbox', { name: /^Reflect/ }).blur();
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Learn' }).click();
  const toast = page.getByRole('status').filter({ hasText: 'Achievement reached: First reflection' });
  await expect(toast).toBeVisible();
  await toast.getByRole('button', { name: 'See it' }).click();
  await expect(page).toHaveURL(/#\/progress\?tab=achievements/);

  // Said once: Done doesn't say it again.
  await page.goto('#/?step=done');
  await settle(page);
  await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Achievement reached' })).toHaveCount(0);
});
