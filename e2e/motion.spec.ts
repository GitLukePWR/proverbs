import { expect, test, type Page } from '@playwright/test';
import { VIEWPORTS, horizontalOverflow, seedStorage, settle, storedJournal } from './helpers';

/*
 * How screens arrive (UX-011) and how a tab answers a tap (UX-012). The
 * service worker is left out so a screen's file can be held back.
 */
test.use({ serviceWorkers: 'block' });

type Recorder = { __arrivals: string[] };

/** Record each screen's arrival, as the motion it was given. */
async function start(page: Page, path = '/') {
  await seedStorage(page, storedJournal([1, 2]));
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
  await expect(page.getByText('Not saved yet. Trying again.')).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('Keep this tab open');
  expect(await top()).toBe(before);
});
