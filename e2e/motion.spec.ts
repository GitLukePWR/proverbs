import { expect, test, type Page } from '@playwright/test';
import { VIEWPORTS, horizontalOverflow, seedStorage, settle, storedJournal } from './helpers';

/*
 * How screens arrive (UX-011) and how a tab answers a tap (UX-012). The
 * service worker is left out so a screen's file can be held back.
 */
test.use({ serviceWorkers: 'block' });

type Recorder = { __arrivals: string[] };

/** Record each screen's arrival, as the motion it was given. */
async function start(page: Page, path = '/', wroteDaysAgo = [1, 2]) {
  await seedStorage(page, storedJournal(wroteDaysAgo));
  await page.addInitScript(() => {
    const w = window as unknown as Recorder;
    w.__arrivals = [];
    document.addEventListener('animationstart', (event) => {
      const motion = (event.target as HTMLElement).dataset?.screenMotion;
      if (motion) w.__arrivals.push(motion);
    });
  });
  await page.goto(`/#${path}`);
  await settle(page);
}

/** The arrivals since the last call, once the page is still. */
async function arrivals(page: Page): Promise<string[]> {
  await page.waitForTimeout(100);
  await settle(page);
  await expect(page.locator('[data-screen-motion]')).toHaveCount(0);
  return page.evaluate(() => (window as unknown as Recorder).__arrivals.splice(0));
}

const tab = (page: Page, name: string) => page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name });

for (const [size, viewport] of Object.entries(VIEWPORTS)) {
  test.describe(size, () => {
    test.use({ viewport });

    test('tabs fade, deeper screens slide in and Back slides back', async ({ page }) => {
      await start(page);
      expect(await arrivals(page)).toEqual(['fade']);
      await tab(page, 'Explore').click();
      expect(await arrivals(page)).toEqual(['fade']);

      // A section of the same screen: the page stays still and focus stays put.
      await page.getByRole('tab', { name: /Chapters/ }).click();
      await expect(page).toHaveURL(/tab=chapters/);
      expect(await arrivals(page)).toEqual([]);
      await expect(page.getByRole('tab', { name: /Chapters/ })).toBeFocused();

      await page.locator('main a[href*="/explore/chapter/"]').first().click();
      expect(await arrivals(page)).toEqual(['forward']);
      // The next chapter arrives in the same screen, so the button keeps focus.
      const next = page.getByRole('button', { name: /next/i }).first();
      await next.click();
      expect(await arrivals(page)).toEqual(['forward']);
      await expect(next).toBeFocused();
      await page.goBack();
      expect(await arrivals(page)).toEqual(['back']);
      await page.goForward();
      expect(await arrivals(page)).toEqual(['forward']);

      await page.locator('#profile-button').click();
      expect(await arrivals(page)).toEqual(['forward']);
      await page.locator('main a[href*="/progress"]').first().click();
      expect(await arrivals(page)).toEqual(['forward']);
      await page.locator('[data-full-page-back]').click();
      expect(await arrivals(page)).toEqual(['back']);
    });

    test('nothing pinned moves, and nothing scrolls sideways, while a screen slides', async ({ page }) => {
      await start(page, '/explore?tab=chapters');
      await page.addStyleTag({ content: ':root { --motion-base: 5s !important; }' });
      await page.locator('main a[href*="/explore/chapter/"]').first().click();
      await expect(page.locator('[data-screen-motion="forward"]')).toHaveCount(1);
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
      const edges = await page.evaluate(() => {
        const bar = document.querySelector('.tab-bar')!.getBoundingClientRect();
        const header = document.querySelector('[data-app-header]')!.getBoundingClientRect();
        return { left: header.left, top: header.top, gap: bar.height ? innerHeight - bar.bottom : 0 };
      });
      expect(edges).toEqual({ left: 0, top: 0, gap: 0 });
    });

    test('the tapped tab lights up before its screen has loaded', async ({ page }) => {
      let release = () => {};
      const held = new Promise<void>((resolve) => (release = resolve));
      await page.route(/LearnScreen/, async (route) => {
        await held;
        await route.continue();
      });
      await start(page);
      const lit = (name: string) => tab(page, name).and(page.locator('.text-forest'));
      await expect(lit('Today')).toHaveCount(1);

      await tab(page, 'Learn').click();
      await expect(lit('Learn')).toHaveCount(1, { timeout: 250 });
      await expect(lit('Today')).toHaveCount(0);
      await expect(page).not.toHaveURL(/learn/);

      // Changing your mind: a tap on the tab you came from stays there.
      await tab(page, 'Today').click();
      await expect(lit('Today')).toHaveCount(1);
      await expect(page.locator('main')).not.toHaveAttribute('aria-busy', 'true');
      await tab(page, 'Learn').click();
      release();
      await expect(page).toHaveURL(/learn/);
      await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
      await expect(lit('Learn')).toHaveCount(1);
    });
  });
}

test('the day arrows, a closing lesson and the one-page view move as one screen', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await start(page, '/?step=practise');
  await arrivals(page);
  await page.getByRole('link', { name: /Previous day/ }).click();
  expect(await arrivals(page)).toEqual(['back']);
  await page.getByRole('link', { name: /Next day/ }).click();
  await expect(page).not.toHaveURL(/day/);
  expect(await arrivals(page)).toEqual(['forward']);

  await page.getByRole('button', { name: /as one page/ }).click();
  await expect(page).toHaveURL(/view=full/);
  expect(await arrivals(page)).toEqual(['fade']);
  await page.getByRole('button', { name: 'Guided session' }).click();
  await expect(page).not.toHaveURL(/view=full/);
  expect(await arrivals(page)).toEqual(['fade']);

  await tab(page, 'Learn').click();
  expect(await arrivals(page)).toEqual(['fade']);
  await page.locator('[data-up-next-start]').click();
  await expect(page).toHaveURL(/lesson=/);
  expect(await arrivals(page)).toEqual([]);
  await page.goBack();
  await expect(page).not.toHaveURL(/lesson=/);
  expect(await arrivals(page)).toEqual(['back']);
});

test('a swipe the browser has animated is not animated again, and the next Back is', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(PopStateEvent.prototype, 'hasUAVisualTransition', { get: () => (window as unknown as { __swipe: boolean }).__swipe });
  });
  await start(page);
  const swipe = (on: boolean) => page.evaluate((v) => void ((window as unknown as { __swipe: boolean }).__swipe = v), on);
  await tab(page, 'Learn').click();
  await expect(page).toHaveURL(/learn/);
  await tab(page, 'Explore').click();
  await expect(page).toHaveURL(/explore/);
  await arrivals(page);
  await swipe(true);
  await page.goBack();
  await expect(page).toHaveURL(/learn/);
  expect(await arrivals(page)).toEqual([]);
  await swipe(false);
  await page.goBack();
  await expect(page).not.toHaveURL(/learn/);
  expect(await arrivals(page)).toEqual(['back']);
});

test('tapping the current tab calls off a Back that is still loading, and keeps history whole', async ({ page }) => {
  // Learn's file is held on a fresh load, so going Back to it has to wait.
  await start(page, '/journal');
  await tab(page, 'Learn').click();
  await expect(page).toHaveURL(/learn/);
  await tab(page, 'Explore').click();
  await expect(page).toHaveURL(/explore/);
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/LearnScreen/, async (route) => {
    await held;
    await route.continue();
  });
  await page.reload();
  await settle(page);

  await page.evaluate(() => history.back());
  await expect(page).toHaveURL(/learn/);
  await tab(page, 'Explore').click();
  await expect(page).toHaveURL(/explore/);
  await expect(page.locator('main')).not.toHaveAttribute('aria-busy', 'true');
  await expect(page.getByRole('heading', { level: 1, name: 'Explore' })).toBeVisible();

  release();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Learn' })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/journal/);
});

test('reduced motion shows each screen at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(page);
  await tab(page, 'Journal').click();
  await page.locator('main a[href*="/journal/je_"]').first().click();
  await expect(page).toHaveURL(/je_e2e/);
  await page.goBack();
  expect(await arrivals(page)).toEqual([]);
});

test('writing never moves as it is saved', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  await start(page, '/?step=reflect');
  const field = page.locator('main textarea').first();
  const top = () => field.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const before = await top();
  await field.fill('Listen first.');
  expect(await top()).toBe(before);
  await expect(page.getByText(/Saved on this device/)).toBeVisible();
  expect(await top()).toBe(before);

  // A save that fails: said above the words in the same space, explained below them.
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Full', 'QuotaExceededError');
    };
  });
  await field.fill('Listen first, then speak.');
  await expect(page.getByText('Not saved yet. Keep this tab open.')).toBeInViewport();
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('storage is full');
  expect(await top()).toBe(before);

  // Writing on while it still fails: the same warning stays, and is not announced again.
  const first = await alert.elementHandle();
  await field.press('End');
  await field.pressSequentially(' Slowly.');
  expect(await first!.evaluate((el) => el.isConnected)).toBe(true);
  await expect(page.getByRole('status').filter({ hasText: 'Not saved yet' })).toBeVisible();
});

test('writing never moves in an open journal entry, at the width where the message only just fits', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await start(page, '/journal/je_e2e-1');
  await page.getByRole('button', { name: 'Edit this reflection' }).click();
  await settle(page);
  const field = page.locator('main textarea').first();
  const top = () => field.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  const before = await top();
  await field.fill('Listen first.');
  await expect(page.locator('[data-save-status="pending"]')).toBeVisible();
  expect(await top()).toBe(before);
  await expect(page.locator('[data-save-status="saved"]')).toBeVisible();
  expect(await top()).toBe(before);
});

for (const [size, viewport] of Object.entries(VIEWPORTS)) {
  test(`one tap on Next is enough when saving fails (${size})`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await start(page, '/?step=reflect');
    await page.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('Full', 'QuotaExceededError');
      };
    });
    // Notes sit just above Next, so both are on screen.
    await page.locator('main textarea').last().pressSequentially('Listen first.');
    const next = page.getByRole('navigation', { name: 'Session' }).getByRole('button', { name: /Next|Finish/ });
    await next.scrollIntoViewIfNeeded();
    const box = (await next.boundingBox())!;
    // Leaving the field saves at once, and the save fails while the button is held.
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect(page.getByRole('alert')).toBeVisible();
    // Within a pixel: a pressed button shrinks slightly.
    expect(Math.abs((await next.boundingBox())!.y - box.y)).toBeLessThan(1);
    await page.mouse.up();
    await expect(page).toHaveURL(/step=done/);
  });
}

test.describe('finishing the day', () => {
  test.use({ viewport: VIEWPORTS.phone });

  /** Write a line and finish; returns how long the ring of light took in all, in ms (0 if none was drawn), and whether it moved. */
  async function finish(page: Page) {
    await page.getByRole('textbox', { name: /^Reflect/ }).fill('Answer gently.');
    await page.getByRole('navigation', { name: 'Session', exact: true }).getByRole('button', { name: /Finish|Next: Done/ }).click();
    await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
    return page.locator('.animate-glow-out').evaluateAll((sparks) =>
      Math.max(0, ...sparks.filter((s) => s.getClientRects().length > 0).map((s) => Number(s.getAnimations()[0]?.effect?.getComputedTiming().endTime ?? 0))),
    );
  }

  test('plays the ring of light once, under 900ms, and not on a reload or a return', async ({ page }) => {
    await start(page, '/?step=reflect');
    const took = await finish(page);
    expect(took).toBeGreaterThan(0);
    expect(took).toBeLessThan(900);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await settle(page);
    // The page jumped to its top: the header is back with it.
    await expect(page.locator('.app-header')).toHaveAttribute('data-hidden', 'false');

    await page.getByRole('button', { name: 'Review your reflection' }).click();
    await page.getByRole('navigation', { name: 'Session', exact: true }).getByRole('button', { name: 'Finish' }).click();
    await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
    await expect(page.locator('.animate-glow-out')).toHaveCount(0);
    await page.reload();
    await settle(page);
    await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
    await expect(page.locator('.animate-glow-out')).toHaveCount(0);
  });

  test('a day finished on one page is celebrated once on coming back to the guided session, achievement in the card', async ({ page }) => {
    await start(page, '/?view=full', []);
    await page.getByRole('textbox', { name: /^Reflect/ }).fill('Answer gently.');
    await page.getByRole('button', { name: 'Guided session' }).click();
    await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
    await expect(page.locator('[data-celebrate]')).toHaveCount(1);
    await expect(page.locator('main').getByText('Achievement reached: First reflection')).toBeVisible();
    await expect(page.getByText('Achievement reached: First reflection')).toHaveCount(1);
    await page.getByRole('button', { name: 'Show today as one page' }).click();
    await page.getByRole('button', { name: 'Guided session' }).click();
    await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
    await expect(page.locator('[data-celebrate]')).toHaveCount(0);
  });

  test('with reduced motion, Done is simply there', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await start(page, '/?step=reflect');
    expect(await finish(page)).toBe(0);
  });
});
