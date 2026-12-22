import { expect, test, type Page } from '@playwright/test';
import { VIEWPORTS, horizontalOverflow, seriousViolations, settle, watchForErrors } from './helpers';

/*
 * S10: onboarding (goal, familiarity, focus, daily rhythm and an optional
 * three-question level check) and the lesson difficulty it sets. Existing
 * users are never sent through it again; Settings › Your level adjusts it.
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

for (const [size, viewport] of Object.entries(VIEWPORTS)) {
  test(`full onboarding with the level check on ${size}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const errors = watchForErrors(page);
    await page.goto('./');
    await settle(page);

    // The welcome is compact: on a phone, today's proverb still starts on the first screen.
    const welcome = page.getByRole('region', { name: 'One proverb a day, put into practice' });
    await expect(welcome).toBeVisible();
    // The verse's first line ends above the bottom navigation (or the screen's edge on desktop).
    const firstLineBottom = await page.locator('[id^="proverb-"] blockquote').first().evaluate((el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP) });
      const text = walker.nextNode();
      if (!text) return Infinity;
      const range = document.createRange();
      range.setStart(text, 0);
      range.setEnd(text, 1);
      return range.getClientRects()[0]?.bottom ?? Infinity;
    });
    const bottomNav = page.locator('nav[aria-label="Primary"]').last();
    const limit = (await bottomNav.isVisible()) ? ((await bottomNav.boundingBox())?.y ?? viewport.height) : viewport.height;
    expect(firstLineBottom).toBeLessThan(limit);
    await checkScreen(page);

    await welcome.getByRole('link', { name: 'Make it yours' }).click();
    await expect(page.getByRole('heading', { name: 'A little about you' })).toBeVisible();
    await expect(page.getByRole('progressbar', { name: 'Setting up Wize' })).toHaveAttribute('aria-valuetext', 'Step 1 of 4: About you');
    await page.getByRole('textbox', { name: 'What should we call you?' }).fill('Ruth');
    await page.getByText('Better words and relationships').click();
    await page.getByText('New to it', { exact: true }).click();
    await checkScreen(page);
    await page.getByRole('button', { name: 'Next', exact: true }).click();

    // Focus areas, suggested from the goal.
    await expect(page.getByRole('heading', { name: 'What would you like wisdom for?' })).toBeFocused();
    await expect(page.getByRole('button', { name: 'Speech' })).toHaveAttribute('aria-pressed', 'true');
    await checkScreen(page);
    await page.getByRole('button', { name: 'Next', exact: true }).click();

    await expect(page.getByRole('heading', { name: 'Your daily rhythm' })).toBeFocused();
    await page.getByText('Quick', { exact: true }).click();
    await checkScreen(page);
    await page.getByRole('button', { name: 'Next', exact: true }).click();

    // The level check: offered, optional, three questions.
    await expect(page.getByRole('heading', { name: 'Find your level' })).toBeFocused();
    await expect(page.getByText(/Skip it and you’ll start on Gentle/)).toBeVisible();
    await checkScreen(page);
    await page.getByRole('button', { name: /Try three questions/ }).click();
    for (let i = 0; i < 3; i++) {
      await expect(page.locator('[data-item-type]')).toBeVisible();
      if (i === 0) await checkScreen(page);
      await page.keyboard.press('1');
      await page.keyboard.press('Enter');
      await expect(page.locator('[data-tone]')).toBeFocused();
      if (i === 0) await checkScreen(page);
      await page.keyboard.press('Enter');
    }
    const result = page.getByRole('heading', { name: /^You’ll start on (Gentle|Standard|Stretching)$/ });
    await expect(result).toBeVisible();
    await checkScreen(page);
    const label = ((await result.textContent()) ?? '').replace('You’ll start on ', '');
    await page.getByRole('button', { name: /Begin with today’s proverb/ }).click();

    // Back on Today: the welcome is gone for good, and nothing was recorded as practice.
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await expect(page.locator('[data-greeting="arrived"]')).toHaveText('You’re all set, Ruth. Here’s today’s proverb.');
    await expect(welcome).toHaveCount(0);
    await checkScreen(page);
    const saved = await prefs(page);
    const level = { Gentle: 1, Standard: 2, Stretching: 3 }[label];
    expect(saved).toMatchObject({ name: 'Ruth', goal: 'relationships', familiarity: 'new', dailyTime: 'quick', dailyGoal: 'gentle', startingDifficulty: level, welcomeDismissed: true });
    expect(saved.focusTopics).toEqual(['speech', 'relationships', 'emotions']);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('wize.learning') ?? '{"data":{"attempts":[]}}').data.attempts.length)).toBe(0);

    // Today's lesson starts at that level.
    expect(await firstQuestionOptions(page)).toBe(level === 1 ? 3 : 4);
    await page.reload();
    await settle(page);
    await expect(page.getByRole('region', { name: 'One proverb a day, put into practice' })).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

test('skipping the level check starts from familiarity', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  const errors = watchForErrors(page);
  await page.goto('./#/welcome');
  await settle(page);
  await page.getByText('I know it well', { exact: true }).click();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText(/Skip it and you’ll start on Stretching/)).toBeVisible();
  await page.getByRole('button', { name: 'Skip and begin' }).click();

  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  expect(await prefs(page)).toMatchObject({ familiarity: 'well', startingDifficulty: null, welcomeDismissed: true });
  // Stretching: four options, and the extra "which proverb says this?" item.
  expect(await firstQuestionOptions(page)).toBe(4);
  expect(errors).toEqual([]);
});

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
  await expect(page.getByRole('region', { name: 'One proverb a day, put into practice' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Make it yours' })).toHaveCount(0);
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
  test(`a double tap on Next never presses a button on the level step (${viewport.width}x${viewport.height})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('./#/welcome');
    await settle(page);
    for (let step = 1; step < 3; step++) {
      await page.getByRole('button', { name: 'Next', exact: true }).click();
      await settle(page);
    }
    await page.getByRole('button', { name: 'Next', exact: true }).dblclick();
    await settle(page);
    await expect(page.getByRole('heading', { name: 'Find your level' })).toBeVisible();
    // The step's own buttons still take a single tap.
    await page.getByRole('button', { name: 'Skip and begin' }).click();
    await expect(page.getByRole('heading', { name: 'Find your level' })).toBeHidden();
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
