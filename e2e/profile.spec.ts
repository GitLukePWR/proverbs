import { expect, test, type Page } from '@playwright/test';
import { VIEWPORTS, horizontalOverflow, seedStorage, seriousViolations, settle, storedJournal, untilStill, watchForErrors } from './helpers';

/*
 * A cleaner header and the profile (owner request, 2026-12-08):
 *  - the header slides away while scrolling down and returns on any scroll up;
 *  - tapping the tab you are on glides back to the top (at once with reduced motion);
 *  - the profile button opens Profile as a full page, with Back and Settings;
 *    Settings is a full page too, whose Back returns to Profile.
 */

const header = (page: Page) => page.locator('header[data-app-header]');
const activeTab = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name, exact: true }).filter({ visible: true });
const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

test.beforeEach(async ({ page }) => {
  await seedStorage(page, storedJournal([1, 3]));
});

for (const [size, viewport] of Object.entries(VIEWPORTS)) {
  test.describe(size, () => {
    test.use({ viewport });

    test('the header hides on scroll down, returns on scroll up, and never shifts the page', async ({ page }) => {
      const errors = watchForErrors(page);
      await page.goto('#/explore');
      await settle(page);
      await expect(header(page)).toHaveAttribute('data-hidden', 'false');
      const heading = page.getByRole('heading', { level: 1 });
      const before = await heading.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);

      await page.mouse.wheel(0, 800);
      await expect.poll(() => scrollY(page)).toBeGreaterThan(400);
      await expect(header(page)).toHaveAttribute('data-hidden', 'true');
      await untilStill(page);
      const box = await header(page).boundingBox();
      expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(0);
      // Transform only: the content has not moved in the page.
      expect(await heading.evaluate((el) => el.getBoundingClientRect().top + window.scrollY)).toBe(before);

      await page.mouse.wheel(0, -30);
      await expect(header(page)).toHaveAttribute('data-hidden', 'false');
      await untilStill(page);
      await expect(header(page)).toBeInViewport({ ratio: 1 });
      await expect(page.locator('#profile-button')).toBeInViewport();

      // Back at the top it is always shown.
      await page.mouse.wheel(0, 300);
      await expect(header(page)).toHaveAttribute('data-hidden', 'true');
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(header(page)).toHaveAttribute('data-hidden', 'false');
      expect(errors).toEqual([]);
    });

    test('tapping the tab you are on glides back to the top and keeps your place', async ({ page }) => {
      await page.goto('#/explore?tab=studies');
      await settle(page);
      await page.mouse.wheel(0, 1500);
      await expect.poll(() => scrollY(page)).toBeGreaterThan(800);
      // The header is out of view on desktop, where the tabs live in it: scroll up a touch to bring it back.
      if (size === 'desktop') {
        await page.mouse.wheel(0, -30);
        await expect(header(page)).toHaveAttribute('data-hidden', 'false');
      }
      const start = await scrollY(page);
      await activeTab(page, 'Explore').click();
      // Smooth: on its way, not there at once.
      expect(await scrollY(page)).toBeGreaterThan(0);
      expect(await scrollY(page)).toBeLessThanOrEqual(start);
      await expect.poll(() => scrollY(page)).toBe(0);
      await expect(page).toHaveURL(/#\/explore\?tab=studies$/);
      await expect(page.getByRole('heading', { level: 1, name: 'Explore' })).toBeFocused();
    });
  });
}

test('with reduced motion, tapping the tab you are on returns to the top at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/learn');
  await settle(page);
  await page.mouse.wheel(0, 1200);
  await expect.poll(() => scrollY(page)).toBeGreaterThan(500);
  await activeTab(page, 'Learn').click();
  expect(await scrollY(page)).toBe(0);
  await expect(page).toHaveURL(/#\/learn$/);
});

test('tapping Today during a step scrolls to the top without leaving the step', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/?step=read');
  await settle(page);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => scrollY(page)).toBeGreaterThan(100);
  await activeTab(page, 'Today').click();
  await expect.poll(() => scrollY(page)).toBe(0);
  await expect(page).toHaveURL(/step=read/);
});

for (const [size, viewport] of Object.entries(VIEWPORTS)) {
  test(`Profile opens full screen, Back returns focus to the profile button, and Settings returns to Profile on ${size}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const errors = watchForErrors(page);
    await page.goto('#/learn');
    await settle(page);

    const button = page.locator('#profile-button');
    await expect(button).toHaveAccessibleName(/^Profile: \d+ of 20 XP today/);
    await button.click();
    await expect(page).toHaveURL(/#\/profile$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Your profile' })).toBeFocused();
    // Nothing of the app behind it: no header, no tab bar.
    await expect(header(page)).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'Primary' })).toHaveCount(0);
    await settle(page);
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

    // Settings, and its Back to Profile.
    await page.getByRole('link', { name: 'Settings' }).click();
    await expect(page).toHaveURL(/#\/settings$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Settings & privacy' })).toBeFocused();
    await expect(page.getByRole('navigation', { name: 'Primary' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page).toHaveURL(/#\/profile$/);
    await expect(page.getByRole('link', { name: 'Settings' })).toBeFocused();

    // Back to where Profile was opened, on the profile button.
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page).toHaveURL(/#\/learn$/);
    await expect(button).toBeFocused();
    await expect(header(page)).toHaveAttribute('data-hidden', 'false');
    expect(errors).toEqual([]);
  });
}

test('a deep link to Profile works, and Back goes to Today', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/profile');
  await settle(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Your profile' })).toBeVisible();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL(/#\/(\?step=\w+)?$/);
  await expect(page.locator('#profile-button')).toBeFocused();
});

test('a deep link to Settings works, and Back goes to Profile', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/settings');
  await settle(page);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL(/#\/profile$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Your profile' })).toBeVisible();
  // And on to Today, never back round to Settings.
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL(/#\/(\?step=\w+)?$/);
  await expect(page.locator('#profile-button')).toBeFocused();
});

const back = (page: Page) => page.getByRole('button', { name: 'Back', exact: true }).click();
const menu = (page: Page) => page.getByRole('heading', { level: 1, name: 'Settings & privacy' });

test('Change daily goal on Profile lands on the goal, and Back goes to the menu, then Profile', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  const errors = watchForErrors(page);
  await page.goto('#/profile');
  await settle(page);
  await page.getByRole('link', { name: 'Change daily goal' }).click();
  await expect(page.getByRole('group', { name: 'Daily goal' })).toBeFocused();
  await expect(page.getByRole('group', { name: 'Daily goal' })).toBeInViewport({ ratio: 1 });
  await expect(page).toHaveURL(/#\/settings\/practice#daily-goal$/);
  // One menu and one page were added to history, however fast the machine.
  expect(await page.evaluate(() => (history.state as { idx: number }).idx)).toBe(2);
  await back(page);
  await expect(menu(page)).toBeVisible();
  await expect(page.getByRole('link', { name: /^Your daily practice/ })).toBeFocused();
  await back(page);
  await expect(page).toHaveURL(/#\/profile$/);
  // The browser's own Forward and Back pass through the same screens.
  await page.goForward();
  await expect(menu(page)).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1, name: 'Your daily practice' })).toBeVisible();
  await page.goBack();
  await expect(menu(page)).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/#\/profile$/);
  expect(errors).toEqual([]);
});

for (const [hash, title] of [
  ['reminders', 'Reminders'],
  ['premium', 'Premium'],
  ['level', 'Your level'],
  ['appearance', 'Appearance & reading'],
] as const) {
  test(`the old link #/settings#${hash} opens its page, with the menu then Profile behind it`, async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.phone);
    await page.goto(`#/settings#${hash}`);
    await expect(page).toHaveURL(new RegExp(`#/settings/${hash}$`));
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeFocused();
    // A reload keeps both the page and the way back.
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await back(page);
    await expect(menu(page)).toBeVisible();
    await back(page);
    await expect(page.getByRole('heading', { level: 1, name: 'Your profile' })).toBeVisible();
    await back(page);
    await expect(page.locator('#profile-button')).toBeFocused();
  });
}

test('Settings opens and leaves a page by keyboard, landing back on its row, and an unknown page shows the menu', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.desktop);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('#/settings/no-such-page');
  await expect(page).toHaveURL(/#\/settings$/);
  await expect(menu(page)).toBeFocused();
  for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /^Reminders/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Reminders' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: /^Reminders/ })).toBeFocused();
});

for (const [size, viewport] of Object.entries(VIEWPORTS)) {
  test(`Profile shows the latest plan, opens it and comes back, and never puts its words in the address, on ${size}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const errors = watchForErrors(page);
    await page.goto('#/profile');
    await settle(page);
    const plan = page.locator('[data-profile-plan]');
    await expect(plan).toContainText('Pause before answering.');
    await expect(plan).toContainText('How did it go?');
    await expect(page.locator('[data-profile-since] time')).toHaveCount(1);
    for (const href of await page.locator('main a').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''))) expect(href).not.toMatch(/pause/i);

    await plan.click();
    await expect(page).toHaveURL(/#\/journal\/je_e2e-1$/);
    // The row asked a question: the entry opens where it is answered, whole and
    // clear of the tab bar, with the plan's words still on screen above it.
    const question = page.locator('[data-entry-plan]');
    await expect(question).toBeFocused();
    const bar = page.locator('nav.tab-bar');
    const floor = (await bar.isVisible()) ? (await bar.boundingBox())!.y : viewport.height;
    await expect.poll(async () => { const box = (await question.boundingBox())!; return box.y >= 64 && box.y + box.height <= floor; }).toBe(true);
    await expect(page.locator('#main .own-words', { hasText: 'Pause before answering.' }).last()).toBeInViewport();
    await page.getByRole('button', { name: 'I tried it' }).click();
    // A phone's entry has its own Back, which says where it goes.
    if (size === 'phone') {
      await expect(page.getByRole('button', { name: 'Journal', exact: true })).toHaveCount(0);
      await page.getByRole('button', { name: 'Back', exact: true }).click();
    } else await page.goBack();
    await expect(page).toHaveURL(/#\/profile$/);
    await expect(plan).toContainText('You tried it');
    expect(errors).toEqual([]);
  });
}

test('every control on Profile is at least 44px tall, for a new user and a returning one', async ({ page, browser }) => {
  const small = (p: Page) =>
    p.locator('main :is(a, button, summary)').evaluateAll((els) => els.map((el) => ({ text: el.textContent, box: el.getBoundingClientRect() })).filter(({ box }) => box.height < 44 || box.width < 44).map(({ text }) => text));
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/profile');
  await settle(page);
  expect(await small(page)).toEqual([]);

  const fresh = await browser.newPage({ viewport: VIEWPORTS.phone });
  await fresh.goto(page.url());
  await settle(fresh);
  await expect(fresh.locator('[data-profile-words]')).toHaveCount(0);
  await expect(fresh.locator('[data-profile-row="achievement"]')).toContainText('First lesson');
  expect(await small(fresh)).toEqual([]);
  await fresh.close();
});

test('How XP works opens by keyboard, and nothing above it moves', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/profile');
  await settle(page);
  const summary = page.getByText('How XP works');
  await summary.scrollIntoViewIfNeeded();
  await page.locator('[data-profile-xp] summary').focus();
  await untilStill(page);
  const before = (await summary.boundingBox())!.y;
  await page.keyboard.press('Enter');
  await expect(page.getByText(/XP comes only from practice/)).toBeVisible();
  await untilStill(page);
  expect((await summary.boundingBox())!.y).toBe(before);
});

test('Change focus areas on Profile lands on them in Settings', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/profile');
  await settle(page);
  await page.getByRole('link', { name: 'Choose focus areas' }).click();
  await expect(page.getByRole('group', { name: 'Focus areas' })).toBeFocused();
  await page.getByRole('button', { name: /^Speech/ }).click();
  // The Settings menu is behind the page, and Profile behind that.
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Settings & privacy' })).toBeVisible();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.locator('[data-profile-focus] li')).toHaveText(['Speech']);
  await expect(page.getByRole('link', { name: 'Change focus areas' })).toBeVisible();
});

for (const scheme of ['light', 'dark'] as const) {
  for (const path of ['#/profile', '#/settings', '#/settings/practice']) {
    test(`${path} passes axe in ${scheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize(VIEWPORTS.phone);
      await page.goto(path);
      await settle(page);
      await expect(page.locator('h1')).toHaveCount(1);
      expect(await seriousViolations(page)).toEqual([]);
    });
  }
}

/*
 * Only keyboard focus keeps the header in view. Focus that a tap or click
 * leaves in it (the profile button after Back, a nav link after navigating)
 * does not, or the header would never hide again.
 */
test('after Back from Profile by tap, scrolling down still hides the header', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/explore');
  await settle(page);
  await page.locator('#profile-button').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Your profile' })).toBeFocused();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.locator('#profile-button')).toBeFocused();
  // Past the moment after a screen change when scrolling is the browser placing the page.
  await settle(page);
  await page.waitForTimeout(200);
  await page.mouse.move(200, 500);
  await page.mouse.wheel(0, 500);
  await expect.poll(() => scrollY(page)).toBeGreaterThan(300);
  await expect(header(page)).toHaveAttribute('data-hidden', 'true');
});

test('after clicking a header link on desktop, scrolling down still hides the header', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.desktop);
  await page.goto('#/');
  await settle(page);
  await header(page).getByRole('link', { name: 'Explore', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Explore' })).toBeVisible();
  await settle(page);
  await expect(header(page).getByRole('link', { name: 'Explore', exact: true })).toBeFocused();
  await page.mouse.move(600, 600);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => scrollY(page)).toBeGreaterThan(300);
  await expect(header(page)).toHaveAttribute('data-hidden', 'true');
});

test('tabbing into the header keeps it shown while scrolling', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/explore');
  await settle(page);
  await page.mouse.wheel(0, 500);
  await expect(header(page)).toHaveAttribute('data-hidden', 'true');
  // The skip link, then the Wize name: keyboard focus inside the header.
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(header(page).getByRole('link').first()).toBeFocused();
  await expect(header(page)).toHaveAttribute('data-hidden', 'false');
  await page.mouse.wheel(0, 600);
  await expect.poll(() => scrollY(page)).toBeGreaterThan(900);
  await expect(header(page)).toHaveAttribute('data-hidden', 'false');
});

test('Explore’s section tabs are part of the page: they scroll away, and nothing is pinned over the list', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/explore');
  await settle(page);
  const tabs = page.getByRole('tablist', { name: 'Explore sections' });
  const startY = Math.round((await tabs.boundingBox())?.y ?? -1);
  await page.mouse.wheel(0, 900);
  await untilStill(page);
  expect(Math.round((await tabs.boundingBox())?.y ?? 0)).toBeLessThan(startY - 800);
});

test('while you write, the tab bar steps aside, and it comes back when the field is left', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await page.goto('#/?step=reflect');
  await settle(page);
  const bar = page.locator('nav.tab-bar');
  await expect(bar).toHaveAttribute('data-hidden', 'false');
  const field = page.locator('textarea').first();
  await field.click();
  await expect(bar).toHaveAttribute('data-hidden', 'true');
  // Moving on to the next answer keeps it away: no flicker between fields.
  await page.locator('textarea').nth(1).click();
  await expect(bar).toHaveAttribute('data-hidden', 'true');
  await page.locator('textarea').nth(1).blur();
  await expect(bar).toHaveAttribute('data-hidden', 'false');
});
