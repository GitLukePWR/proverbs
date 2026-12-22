import { expect, test, type Page } from '@playwright/test';
import { VIEWPORTS, horizontalOverflow, seriousViolations, settle, watchForErrors } from './helpers';

/*
 * Onboarding (a welcome and nine short steps, ending in the free trial or
 * Free), and the lesson difficulty it sets. Existing users are never sent
 * through it; Settings › Your level adjusts the level.
 */

const prefs = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('wize.preferences') ?? 'null')?.data);

/** Check every step on the way: axe, and nothing wider than the screen. */
async function checkScreen(page: Page) {
  await settle(page);
  expect(await seriousViolations(page)).toEqual([]);
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
}

/** How many options the lesson's first question offers (3 at Gentle, 4 above). */
async function firstQuestionOptions(page: Page): Promise<number> {
  await page.goto('./#/?step=practise');
  await settle(page);
  await page.getByRole('button', { name: /Start the lesson|Continue the lesson/ }).click();
  await expect(page.locator('[data-item-type]')).toBeVisible();
  return page.locator('[data-lesson-option]').count();
}

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: typeof name === 'string' });
const step = (page: Page, name: string) => page.locator(`[data-onboarding-step="${name}"]`);
const next = (page: Page) => button(page, 'Next').click();

for (const [size, viewport] of Object.entries(VIEWPORTS)) {
  test(`setting up, every step, ending in the free trial on ${size}`, async ({ page }) => {
    test.slow();
    await page.setViewportSize(viewport);
    const errors = watchForErrors(page);
    await page.goto('./');
    // A new visitor starts here, with nothing else on the screen.
    await expect(page).toHaveURL(/#\/welcome$/);
    await expect(page.getByRole('heading', { name: 'A little wisdom for the day you’re having' })).toBeFocused();
    for (const nav of await page.locator('nav[aria-label="Primary"]').all()) await expect(nav).not.toBeInViewport();
    await checkScreen(page);
    await button(page, 'Get started').click();

    await expect(page.getByRole('heading', { name: 'What brings you here?' })).toBeFocused();
    await expect(page.getByRole('progressbar', { name: 'Setting up Wize' })).toHaveAttribute('aria-valuetext', 'Step 1 of 9: Why you’re here');
    await page.getByText('Better words and relationships').click();
    await checkScreen(page);
    await next(page);

    await expect(page.getByRole('heading', { name: 'Where would some wisdom help most right now?' })).toBeFocused();
    await button(page, 'Speech').click();
    await checkScreen(page);
    await next(page);

    await expect(page.getByRole('heading', { name: 'Try one. There’s no score.' })).toBeFocused();
    await page.getByRole('group', { name: 'How do you respond?' }).locator('label').first().click();
    await expect(page.getByRole('heading', { name: 'How this might play out' })).toBeInViewport();
    await checkScreen(page);
    await next(page);

    // The level check, for someone who knows Proverbs well.
    await page.getByText('I know it well', { exact: true }).click();
    await checkScreen(page);
    await button(page, /Check my level/).click();
    for (let i = 0; i < 3; i++) {
      await expect(page.locator('[data-item-type]')).toBeVisible();
      if (i === 0) await checkScreen(page);
      await page.keyboard.press('1');
      await page.keyboard.press('Enter');
      await expect(page.locator('[data-tone]')).toBeFocused();
      await page.keyboard.press('Enter');
    }
    const result = page.getByRole('heading', { name: /^You’ll start on (Gentle|Standard|Stretching)$/ });
    await expect(result).toBeVisible();
    const label = ((await result.textContent()) ?? '').replace('You’ll start on ', '');
    await button(page, /Continue/).click();

    await expect(page.getByRole('heading', { name: 'How long feels right for most days?' })).toBeFocused();
    await page.getByText('About 2 minutes').click();
    await checkScreen(page);
    await next(page);
    await page.getByText('Evening', { exact: true }).click();
    await checkScreen(page);
    await next(page);
    await page.getByRole('textbox', { name: 'First name' }).fill('Ruth');
    await checkScreen(page);
    await page.getByRole('textbox', { name: 'First name' }).press('Enter');

    await expect(page.getByRole('heading', { name: 'Your first week in Wize' })).toBeFocused();
    await expect(page.getByText('Built from your answers. Each day, one proverb to help you listen, speak and treat people well.')).toBeVisible();
    await expect(page.getByText('“Words that build”: a journey about speech')).toBeVisible();
    await expect(page.getByText('About 2 minutes, in the evening')).toBeVisible();
    await checkScreen(page);
    await button(page, /Looks good/).click();

    // The offer: both choices the same size, and both in view without scrolling.
    await expect(page.getByRole('heading', { name: 'Want to go further than one a day?' })).toBeFocused();
    await settle(page);
    const trial = button(page, 'Try Premium for 14 days');
    const free = button(page, 'Continue with Free');
    await expect(trial).toBeInViewport({ ratio: 1 });
    await expect(free).toBeInViewport({ ratio: 1 });
    const [a, b] = [(await trial.boundingBox())!, (await free.boundingBox())!];
    expect([Math.round(b.width), Math.round(b.height)]).toEqual([Math.round(a.width), Math.round(a.height)]);
    await expect(page.getByText(/^Premium turns itself off on/)).toBeInViewport({ ratio: 1 });
    await checkScreen(page);
    await trial.click();

    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await expect(page.locator('[data-greeting="arrived"]')).toHaveText('You’re all set, Ruth. Here’s today’s proverb.');
    await expect(page.getByText(/^Premium is on until /)).toBeVisible();
    await checkScreen(page);
    const level = { Gentle: 1, Standard: 2, Stretching: 3 }[label];
    expect(await prefs(page)).toMatchObject({ name: 'Ruth', goal: 'relationships', familiarity: 'well', focusTopics: ['speech'], dailyTime: 'quick', dailyGoal: 'gentle', startingDifficulty: level, reminders: { enabled: false, time: '20:00' }, welcomeDismissed: true });
    // Nothing on the way counted as practice.
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('wize.learning') ?? '{"data":{"attempts":[]}}').data.attempts.length)).toBe(0);
    expect(await page.evaluate(() => localStorage.getItem('wize.wisdomInAction'))).toBeNull();

    // Setup is over for good: reloading, or going back, never opens it.
    await page.reload();
    await settle(page);
    await expect(page).not.toHaveURL(/welcome/);
    expect(await firstQuestionOptions(page)).toBe(level === 1 ? 3 : 4);

    // The trial, and how to end it.
    await page.goto('./#/settings/premium');
    await expect(page.locator('[data-premium-status]')).toContainText('free trial until');
    await checkScreen(page);
    await button(page, 'End the free trial now').click();
    await button(page, 'End Premium').click();
    await expect(page.locator('[data-premium-status]')).toContainText('Free plan');
    await page.goto('./#/settings/privacy');
    await expect(page.getByRole('heading', { name: 'Setup log' })).toBeVisible();
    await checkScreen(page);
    expect(errors).toEqual([]);
  });
}

test('closed part-way, it opens again on the same step; the phone’s Back goes a step back', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  const errors = watchForErrors(page);
  await page.goto('./');
  await button(page, 'Get started').click();
  await page.getByText('Growing in character').click();
  await next(page);
  await button(page, 'Humility').click();
  await next(page);
  await expect(step(page, 'try')).toBeVisible();

  // A new visit, at the plain address.
  await page.goto('about:blank');
  await page.goto('./');
  await expect(step(page, 'try')).toBeVisible();
  await button(page, 'Back').click();
  await expect(button(page, 'Humility')).toHaveAttribute('aria-pressed', 'true');
  await next(page);
  await expect(step(page, 'try')).toBeVisible();
  await page.goBack();
  await expect(step(page, 'where')).toBeVisible();

  // Skipping keeps the answers, and Back from Today leaves Wize rather than reopening setup.
  await button(page, 'Skip setup').click();
  await expect(page.locator('#day-heading')).toBeFocused();
  expect(await prefs(page)).toMatchObject({ goal: 'character', focusTopics: ['humility'], welcomeDismissed: true });
  await page.goBack();
  await page.waitForTimeout(300);
  await expect(page.locator('[data-onboarding-step]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('a shared proverb opens the proverb; setup waits for Today', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('./#/proverb/prov-15-1');
  await settle(page);
  await expect(page.locator('[data-onboarding-step]')).toHaveCount(0);
  await page.getByRole('link', { name: 'Today' }).locator('visible=true').first().click();
  await expect(step(page, 'welcome')).toBeVisible();
  await button(page, 'Skip setup').click();
  await expect(page.locator('#day-heading')).toBeFocused();
});

test('a browser that blocks storage says so, makes no offer and still finishes', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError');
      },
    });
  });
  await page.goto('./');
  await expect(page.getByText(/your answers last only while this tab is open/)).toBeVisible();
  await button(page, 'Get started').click();
  await expect(page.getByRole('progressbar', { name: 'Setting up Wize' })).toHaveAttribute('aria-valuemax', '8');
  for (let i = 0; i < 7; i++) await next(page);
  await button(page, /Looks good/).click();
  await expect(page.locator('#day-heading')).toBeFocused();
});

test('with reduced motion, nothing slides', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await button(page, 'Get started').click();
  await expect(step(page, 'why')).toBeVisible();
  const longest = await page.evaluate(() => Math.max(0, ...document.getAnimations().map((a) => Number(a.effect?.getTiming().duration ?? 0))));
  expect(longest).toBeLessThanOrEqual(1);
});

for (const [label, size, zoom] of [['320px', { width: 320, height: 568 }, '100%'], ['200% text', { width: 375, height: 667 }, '200%'], ['landscape', { width: 667, height: 375 }, '100%']] as const) {
  test(`every step fits: ${label}`, async ({ page }) => {
    test.slow();
    await page.setViewportSize(size);
    await page.addInitScript((z) => addEventListener('DOMContentLoaded', () => (document.documentElement.style.fontSize = z)), zoom);
    await page.goto('./');
    await button(page, 'Get started').click();
    for (const name of ['why', 'where', 'try', 'know', 'time', 'when', 'name', 'week', 'offer']) {
      await expect(step(page, name)).toBeVisible();
      await settle(page);
      expect(await horizontalOverflow(page), name).toBeLessThanOrEqual(0);
      if (name === 'offer') break;
      await button(page, name === 'week' ? /Looks good/ : 'Next').click();
    }
    // The last line can still be scrolled clear of the buttons.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const last = (await page.getByText('Free keeps today’s session').boundingBox())!;
    const first = (await button(page, 'Try Premium for 14 days').boundingBox())!;
    expect(last.y + last.height).toBeLessThanOrEqual(first.y);
    await button(page, 'Continue with Free').click();
    await expect(page.locator('#day-heading')).toBeFocused();
  });
}

test('someone who onboarded before is never sent through it again', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  // Preferences saved before S10: no goal, familiarity or level.
  await page.addInitScript(() => {
    if (localStorage.getItem('wize.preferences') === null)
      localStorage.setItem('wize.preferences', JSON.stringify({ version: 1, data: { welcomeDismissed: true, focusTopics: ['work'], dailyTime: 'deep' } }));
  });
  const errors = watchForErrors(page);
  await page.goto('./');
  await settle(page);
  await expect(page.locator('#day-heading')).toBeVisible();
  await expect(page).not.toHaveURL(/welcome/);

  // Their choices are intact, and lessons stay at standard until they adjust it.
  expect(await prefs(page)).toMatchObject({ welcomeDismissed: true, focusTopics: ['work'], dailyTime: 'deep' });
  await page.goto('./#/settings/level');
  await settle(page);
  await expect(page.getByText(/Lessons are on Standard now/)).toBeVisible();
  expect(await firstQuestionOptions(page)).toBe(4);
  expect(errors).toEqual([]);
});

test('Settings › Your level adjusts the level, and offers the check again', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.desktop);
  await page.addInitScript(() => {
    if (localStorage.getItem('wize.preferences') === null) localStorage.setItem('wize.preferences', JSON.stringify({ version: 1, data: { welcomeDismissed: true } }));
  });
  const errors = watchForErrors(page);
  await page.goto('./#/settings/level');
  await settle(page);

  const group = page.getByRole('group', { name: 'Adjust your level' });
  await expect(group.getByRole('radio', { name: /Standard/ })).toBeChecked();
  await group.getByText('Gentle', { exact: true }).click();
  await expect(group.getByRole('radio', { name: /Gentle/ })).toBeChecked();
  expect(await prefs(page)).toMatchObject({ startingDifficulty: 1 });
  expect(await seriousViolations(page)).toEqual([]);

  // Today's lesson (not started) follows it.
  expect(await firstQuestionOptions(page)).toBe(3);

  // The check on its own.
  await page.goto('./#/settings/level');
  await settle(page);
  await page.getByRole('link', { name: /Take the three-question check/ }).click();
  await expect(page.getByRole('heading', { name: 'Find your level' })).toBeVisible();
  await expect(page.getByText(/Lessons are on Gentle now/)).toBeVisible();
  await checkScreen(page);
  await page.getByRole('button', { name: /Try three questions/ }).click();
  for (let i = 0; i < 3; i++) {
    await expect(page.locator('[data-item-type]')).toBeVisible();
    await page.keyboard.press('2');
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-tone]')).toBeFocused();
    await page.keyboard.press('Enter');
  }
  await expect(page.getByRole('heading', { name: /^You’ll start on/ })).toBeVisible();
  await page.getByRole('button', { name: /Save this level/ }).click();
  await expect(page).toHaveURL(/#\/settings\/level$/);
  await expect(page.getByRole('heading', { name: 'Your level' })).toBeVisible();
  expect((await prefs(page)).startingDifficultySetAt).not.toBeNull();
  expect(errors).toEqual([]);
});

for (const viewport of [{ width: 360, height: 640 }, { width: 375, height: 667 }]) {
  test(`a double tap never answers the step after (${viewport.width}x${viewport.height})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('./#/welcome');
    await settle(page);
    await button(page, 'Get started').dblclick();
    for (const name of ['why', 'where', 'try', 'know', 'time', 'when', 'name']) {
      await expect(step(page, name)).toBeVisible();
      await settle(page);
      await button(page, 'Next').dblclick();
    }
    await expect(step(page, 'week')).toBeVisible();
    await settle(page);
    // Looks good gives way to the offer: the second tap must not start a trial.
    await button(page, /Looks good/).dblclick();
    await expect(step(page, 'offer')).toBeVisible();
    await page.waitForTimeout(1000);
    await expect(step(page, 'offer')).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('wize.entitlement'))).toBeNull();
  });
}

test('the longest name fits everywhere it shows, on the narrowest phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const name = 'Wilhelminaalexandrinabernadett';
  await page.addInitScript((n) => localStorage.setItem('wize.preferences', JSON.stringify({ version: 1, data: { welcomeDismissed: true, name: n } })), name);
  for (const path of ['./', './#/profile', './#/settings', './#/settings/name']) {
    await page.goto(path);
    if (path.endsWith('name')) await expect(page.getByRole('textbox', { name: 'What should we call you?' })).toHaveValue(name);
    else await expect(page.locator('main').getByText(name).first()).toBeVisible();
    await checkScreen(page);
  }
});
