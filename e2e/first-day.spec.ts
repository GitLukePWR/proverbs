import { expect, test } from '@playwright/test';
import { VIEWPORTS, finishLesson, seriousViolations, settle, watchForErrors } from './helpers';

/*
 * A new visitor's first day, end to end: the welcome and its two choices,
 * then Read → Practise (today's lesson, by keyboard) → Reflect (autosaved) →
 * Done. Reloading keeps the day done and the welcome closed.
 */
for (const [size, viewport] of Object.entries(VIEWPORTS)) {
  test(`first day on ${size}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const errors = watchForErrors(page);
    await page.goto('./');
    await settle(page);

    // Welcome: two optional choices.
    const welcome = page.getByRole('region', { name: 'One proverb a day, put into practice' });
    await expect(welcome).toBeVisible();
    await welcome.getByRole('button', { name: 'Make it yours' }).click();
    await page.getByRole('button', { name: 'Speech' }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await page.getByText('Standard', { exact: true }).click();
    await page.getByRole('button', { name: 'Start with today’s proverb' }).click();
    await expect(page.getByRole('heading', { name: /How long would you like/ })).toHaveCount(0);

    // Read.
    const step = page.getByRole('region', { name: /^Step \d of 3|^Finished/ });
    await expect(step).toHaveAccessibleName('Step 1 of 3: Read');
    await expect(page.getByRole('heading', { name: 'In Today’s Words' })).toBeVisible();
    await page.getByRole('button', { name: 'Next: Practise' }).click();

    // Practise: today's lesson, answered by keyboard to the finish.
    await expect(step).toHaveAccessibleName('Step 2 of 3: Practise');
    await page.getByRole('button', { name: 'Start the lesson' }).click();
    const answered = await finishLesson(page);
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

    // A reload keeps the day done, and the welcome stays closed.
    await page.reload();
    await settle(page);
    await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'One proverb a day, put into practice' })).toHaveCount(0);

    // The reflection is in the journal.
    await page.goto('./#/journal');
    await settle(page);
    await expect(page.getByText('Answer gently when I am criticised at work.')).toBeVisible();

    expect(errors).toEqual([]);
  });
}
