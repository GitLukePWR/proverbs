import { expect, test } from '@playwright/test';
import { VIEWPORTS, horizontalOverflow, seriousViolations, settle } from './helpers';

/* A browser that blocks storage: Wize must never say writing is saved. */
for (const [name, viewport] of Object.entries(VIEWPORTS)) {
  test(`blocked storage: writing is never called saved (${name})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Blocked', 'SecurityError');
        },
      });
    });
    await page.goto('./#/?step=reflect');
    await settle(page);
    const editor = page.locator('#today-journal');
    await expect(editor.getByText(/will be lost when you close or reload this tab/)).toBeVisible();

    await expect(page.getByText(/saves as you type/)).toHaveCount(0);

    await editor.getByRole('textbox').first().fill('A gentle answer.');
    await editor.getByRole('textbox').first().blur();
    await expect(editor.getByRole('status')).toHaveText('Not saved. Kept only while this tab is open.');
    await expect(page.getByText(/Saved on this device/)).toHaveCount(0);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    expect(await seriousViolations(page)).toEqual([]);

    // The same entry, reopened from the Journal.
    await page.getByRole('link', { name: 'Journal' }).locator('visible=true').first().click();
    await expect(page.getByText(/kept only while this tab is open/i).first()).toBeVisible();
    await expect(page.getByText(/stored privately on this device/)).toHaveCount(0);
  });
}
