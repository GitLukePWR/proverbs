import { expect, test } from '@playwright/test';
import { VIEWPORTS, finishLesson, seriousViolations, settle, watchForErrors } from './helpers';

/*
 * A new visitor's first day, end to end: the welcome, onboarding (skipping
 * the level check), then Read → Practise (today's lesson, by keyboard) →
 * Reflect (autosaved) → Done. Reloading keeps the day done and the welcome
 * closed.
 */
for (const [size, viewport] of Object.entries(VIEWPORTS)) {
  test(`first day on ${size}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const errors = watchForErrors(page);
    await page.goto('./');
    await settle(page);

    // Welcome, then onboarding: every choice optional.
    const welcome = page.getByRole('region', { name: 'One proverb a day, put into practice' });
    await expect(welcome).toBeVisible();
    await welcome.getByRole('link', { name: 'Make it yours' }).click();
    await page.getByText('I know some', { exact: true }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByRole('button', { name: 'Speech' }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByText('Standard', { exact: true }).click();
    await page.getByText('Steady', { exact: true }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByRole('button', { name: 'Skip and begin' }).click();
    await expect(page.getByRole('heading', { name: 'Find your level' })).toHaveCount(0);
    await settle(page);

    // Read.
    const step = page.getByRole('region', { name: /^Step \d of 3|^Finished/ });
    await expect(step).toHaveAccessibleName('Step 1 of 3: Read');
    await expect(page.getByRole('heading', { name: 'In Today’s Words' })).toBeVisible();
    await page.getByRole('button', { name: 'Next: Practise' }).click();

    // Practise: today's lesson, answered by keyboard to the finish.
    await expect(step).toHaveAccessibleName('Step 2 of 3: Practise');
    await page.getByRole('button', { name: 'Start the lesson' }).click();
    let scenarios = 0;
    const answered = await finishLesson(page, async (stage, type) => {
      if (stage === 'item' && type === 'apply') scenarios++;
    });
    expect(answered).toBeGreaterThanOrEqual(5);
    await settle(page);
    expect(await seriousViolations(page)).toEqual([]);
    await page.getByRole('button', { name: 'Next: Reflect' }).click();

    // Reflect: type, and it saves by itself.
    await expect(step).toHaveAccessibleName('Step 3 of 3: Reflect');
    await page.getByRole('textbox', { name: /^Reflect/ }).fill('Answer gently when I am criticised at work.');
    await expect(page.getByText(/Saved on this device/)).toBeVisible();
    await page.getByRole('button', { name: 'Finish' }).click();

    // Done.
    await expect(step).toHaveAccessibleName('Finished');
    await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'What you did' })).toContainText('Finished today’s lesson, done');
    // The header ring, toward the Steady goal of 20: 1 or 2 XP for each exercise
    // (missed or not), 5 more for a Wisdom in Action scenario if the day's
    // proverb has one, and 5 for one reflection answer.
    const profile = page.getByRole('link', { name: /^Profile: (\d+ of 20 XP today|daily goal reached, \d+ XP today), 1-day streak$/ });
    await expect(profile).toBeVisible();
    const xp = Number(/(\d+)(?: of 20)? XP today/.exec((await profile.getAttribute('aria-label'))!)![1]);
    expect(xp).toBeGreaterThanOrEqual(answered + 5 * scenarios + 5);
    expect(xp).toBeLessThanOrEqual(2 * answered + 5 * scenarios + 5);

    // A reload keeps the day done, and the welcome stays closed.
    await page.reload();
    await settle(page);
    await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'One proverb a day, put into practice' })).toHaveCount(0);

    // The reflection is in the journal's list (and, on a wide screen, open beside it).
    await page.goto('./#/journal');
    await settle(page);
    await expect(page.getByRole('link', { name: /Proverbs/ }).getByText('Answer gently when I am criticised at work.')).toBeVisible();
    if (size === 'desktop') {
      await expect(page.getByRole('region', { name: 'Open reflection' }).getByRole('textbox', { name: /^Reflect/ })).toHaveValue('Answer gently when I am criticised at work.');
    }

    expect(errors).toEqual([]);
  });
}
