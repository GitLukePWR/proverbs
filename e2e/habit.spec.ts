import { expect, test, type Page } from '@playwright/test';
import { VIEWPORTS, horizontalOverflow, seriousViolations, settle, watchForErrors } from './helpers';

/*
 * The habit system: choosing a daily goal in onboarding, the goal ring
 * around the profile button filling as you practise, and "welcome back" after a gap, with
 * a streak freeze covering a missed day.
 */

const pad = (n: number) => String(n).padStart(2, '0');
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(9, 0, 0, 0);
  return d;
};

/** A journal with one reflection on each of the given days ago (as earlier versions of Wize stored it). */
function journalOn(daysBack: number[]) {
  const data: Record<string, unknown> = {};
  for (const n of daysBack) {
    const when = daysAgo(n);
    const day = dayKey(when);
    const id = `je_e2e-${n}`;
    data[id] = {
      id,
      proverbId: 'prov-15-1',
      proverbReference: 'Proverbs 15:1',
      snapshot: { text: 'A gentle answer turns away wrath.', translationId: 'web', prompts: { understand: 'u', reflect: 'r', act: 'a' } },
      dailyDate: day,
      writtenOn: day,
      createdAt: when.toISOString(),
      updatedAt: when.toISOString(),
      answers: { understand: '', reflect: `Day ${n}: kept my voice low.`, act: '' },
      notes: '',
    };
  }
  return {
    'wize.journal': JSON.stringify({ version: 1, data }),
    'wize.preferences': JSON.stringify({ version: 1, data: { translationId: 'web', readingSize: 'standard', theme: 'system', welcomeDismissed: true } }),
  };
}

/** Seed storage before the very first load only; later loads see what the app wrote. */
async function seed(page: Page, data: Record<string, string>) {
  await page.addInitScript((d) => {
    if (localStorage.getItem('wize.journal') === null) for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v);
  }, data);
}

const habitDoc = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('wize.habit') ?? 'null'));

test('the daily goal chosen in onboarding drives the header ring', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  const errors = watchForErrors(page);
  await page.goto('./');
  await settle(page);

  await expect(page.getByRole('link', { name: 'Profile: 0 of 20 XP today' })).toBeVisible();

  await page.getByRole('link', { name: 'Make it yours' }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Your daily rhythm' })).toBeFocused();
  await page.getByText('Quick', { exact: true }).click();
  // Quick suggests the Gentle goal.
  await expect(page.getByRole('radio', { name: /Gentle/ })).toBeChecked();
  await settle(page);
  expect(await seriousViolations(page)).toEqual([]);
  await page.getByText('Full', { exact: true }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await page.getByRole('button', { name: 'Skip and begin' }).click();
  // Finishing saves at once but returns to Today through the router, which loads
  // the lazy route first. The header ring is on /welcome too, so wait for Today
  // itself: a goto started while that navigation is still pending can be undone
  // by it, leaving Today on screen under a Settings URL.
  await expect(page).not.toHaveURL(/welcome/);
  await expect(page.locator('#day-heading')).toBeFocused();

  const prefs = await page.evaluate(() => JSON.parse(localStorage.getItem('wize.preferences') ?? 'null'));
  expect(prefs.data).toMatchObject({ dailyTime: 'quick', dailyGoal: 'full', welcomeDismissed: true });
  await expect(page.getByRole('link', { name: 'Profile: 0 of 30 XP today' })).toBeVisible();

  // Settings shows and changes the same goal. A hash-only goto resolves before the
  // router has loaded the lazy Settings screen, so wait for it before looking inside.
  await page.goto('./#/settings/practice');
  await expect(page.getByRole('heading', { level: 1, name: 'Your daily practice' })).toBeVisible({ timeout: 15_000 });
  await settle(page);
  const goal = page.getByRole('group', { name: 'Daily goal' });
  await expect(goal.getByRole('radio', { name: /Full/ })).toBeChecked();
  await goal.getByText('Gentle', { exact: true }).click();
  // A page of Settings (opened directly) goes Back to the menu, then to Profile, then on to Today.
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByRole('link', { name: /^Your daily practice/ })).toContainText('Gentle goal, 10 XP a day');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByRole('progressbar', { name: 'Today’s goal' })).toHaveAttribute('aria-valuetext', '0 of 10 XP');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Profile: 0 of 10 XP today' })).toBeVisible();
  expect(errors).toEqual([]);
});

for (const [size, viewport] of Object.entries(VIEWPORTS)) {
  test(`the ring fills as you reflect, and Profile shows it on ${size}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const errors = watchForErrors(page);
    await seed(page, journalOn([]));
    await page.goto('./#/?step=reflect');
    await settle(page);

    await page.getByRole('textbox', { name: /^Reflect/ }).fill('Answer gently when I am criticised at work.');
    await expect(page.getByText(/Saved on this device/)).toBeVisible();
    const ring = page.getByRole('link', { name: 'Profile: 5 of 20 XP today, 1-day streak' });
    await expect(ring).toBeVisible();
    await expect(page.getByTestId('goal-ring-fill').first()).toHaveAttribute('stroke-dashoffset', /.+/);

    await page.getByRole('textbox', { name: /^Understand/ }).fill('Soft words calm people.');
    await expect(page.getByRole('link', { name: 'Profile: 10 of 20 XP today, 1-day streak' })).toBeVisible();

    // The day's XP is stored, so it survives the entry being deleted later.
    await expect.poll(async () => (await habitDoc(page))?.data.reflectionXp[dayKey(new Date())]).toBe(10);

    await page.getByRole('link', { name: /^Profile: 10 of 20 XP/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Your profile' })).toBeFocused();
    await expect(page.getByRole('progressbar', { name: 'Today’s goal' })).toHaveAttribute('aria-valuetext', '10 of 20 XP');
    await settle(page);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    expect(await seriousViolations(page)).toEqual([]);
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page.locator('#profile-button')).toBeFocused();
    expect(errors).toEqual([]);
  });
}

test('welcome back after a missed day: a streak freeze covers it and the streak carries on', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  const errors = watchForErrors(page);
  // Seven days of reflection, ending two days ago: one freeze earned, yesterday missed.
  await seed(page, journalOn([8, 7, 6, 5, 4, 3, 2]));
  await page.goto('./');
  await settle(page);

  const panel = page.getByRole('region', { name: 'Your streak carried on' });
  await expect(panel).toBeVisible();
  await expect(panel).toContainText('A streak freeze covered yesterday, so your 7-day streak carries on.');
  await expect(panel).toContainText('A short catch-up');
  await expect(panel).not.toContainText(/lost|lose/i);
  await expect(page.getByRole('link', { name: 'Profile: 0 of 20 XP today, 7-day streak' })).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);

  const habit = await habitDoc(page);
  expect(habit.data.frozenDays).toEqual([dayKey(daysAgo(1))]);
  expect(habit.data.welcomeBackSeenOn).toBe(dayKey(new Date()));

  // "Start with today's proverb" closes it and takes you to the reading.
  await panel.getByRole('button', { name: /Start with today’s proverb/ }).click();
  await expect(panel).toHaveCount(0);

  // Once a day: a reload doesn't bring it back.
  await page.reload();
  await settle(page);
  await expect(page.getByRole('region', { name: /Welcome back|Your streak carried on|Good to see you again/ })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('welcome back after a longer break never mentions a lost streak, and offers up to three reviews in a review session', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.desktop);
  const errors = watchForErrors(page);
  const due = dayKey(daysAgo(1));
  const mastery = Object.fromEntries(
    ['prov-15-1', 'prov-3-5-6', 'prov-4-23', 'prov-16-18'].map((id) => [
      id,
      { proverbId: id, box: 2, due, lastPractisedOn: dayKey(daysAgo(10)), correctCount: 2, missedCount: 0, updatedAt: daysAgo(10).toISOString() },
    ]),
  );
  await seed(page, {
    ...journalOn([12, 11, 10]),
    'wize.learning': JSON.stringify({ version: 1, data: { attempts: [], mastery, seed: { at: daysAgo(12).toISOString(), proverbs: 0 } } }),
  });
  await page.goto('./');
  await settle(page);

  const panel = page.getByRole('region', { name: 'Good to see you again' });
  await expect(panel).toBeVisible();
  await expect(panel).toContainText('Everything you’ve done is still here: 3 days of practice. Here’s a short way back in.');
  await expect(panel).not.toContainText(/lost|lose|broke/i);
  await expect(panel.getByRole('listitem').filter({ hasText: 'Due for review' })).toHaveCount(3);
  expect(await seriousViolations(page)).toEqual([]);

  // "Start review" opens the review session (S6), and Back returns to Today.
  await panel.getByRole('button', { name: 'Start review' }).click();
  await expect(page).toHaveURL(/#\/review\?session=/);
  await expect(page.locator('[data-item-type]')).toBeVisible();
  await page.goBack();
  await settle(page);
  // Welcome back is shown once a day, so it is gone after the review.
  await expect(panel).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('welcome back closes, handing focus to the day', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.desktop);
  const errors = watchForErrors(page);
  await seed(page, journalOn([12, 11, 10]));
  await page.goto('./');
  await settle(page);
  const panel = page.getByRole('region', { name: 'Good to see you again' });
  await expect(panel).toBeVisible();

  await panel.getByRole('button', { name: 'Close welcome back' }).click();
  await expect(panel).toHaveCount(0);
  // Focus moves to the day's heading, not to the top of the page.
  await expect(page.locator('#day-heading')).toBeFocused();
  expect(errors).toEqual([]);
});
