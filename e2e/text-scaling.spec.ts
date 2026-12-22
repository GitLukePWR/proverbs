import { expect, test, type Page } from '@playwright/test';
import { horizontalOverflow, seedStorage, settle, storedJournal, watchForErrors } from './helpers';

/*
 * Large text (WCAG 1.4.4 resize text, 1.4.10 reflow). Every size in Wize is
 * in rem, so it follows the browser's text-size setting and zoom. Checked:
 *  - a browser default text size of 32px (twice the usual 16px), on a phone,
 *    a tablet and a desktop;
 *  - 200% zoom of a 1366px window, which lays the page out at 683 CSS px;
 *  - reflow at 320 CSS px (a 1280px window at 400%).
 * On each, no screen scrolls sideways and no text is cut off. Previews that
 * deliberately show the start of a longer text (line-clamp, with the full
 * text one tap away) and decorative text hidden from assistive technology
 * are not counted as cut off.
 */
const CASES = [
  { name: '32px text, phone', viewport: { width: 375, height: 812 }, fontSize: 32 },
  { name: '32px text, tablet', viewport: { width: 768, height: 1024 }, fontSize: 32 },
  { name: '32px text, desktop', viewport: { width: 1366, height: 900 }, fontSize: 32 },
  { name: '200% zoom', viewport: { width: 683, height: 450 }, fontSize: 16 },
  { name: 'reflow at 320px', viewport: { width: 320, height: 640 }, fontSize: 16 },
] as const;

const ROUTES = [
  '#/?step=read',
  '#/?step=practise',
  '#/?step=practise&lesson=open',
  '#/?step=reflect',
  '#/?step=done',
  '#/learn',
  '#/learn?lesson=prov-18-21&round=1',
  '#/journal',
  '#/journal/je_e2e-1',
  '#/explore?tab=studies',
  '#/explore?tab=chapters',
  '#/explore?tab=wisdom',
  '#/explore/chapter/3',
  '#/proverb/prov-15-1',
  '#/wisdom/sc-unfair-criticism',
  '#/journey/jr-words',
  '#/review',
  '#/progress',
  '#/progress?tab=achievements',
  '#/premium',
  '#/profile',
  '#/settings',
  '#/settings/appearance',
  '#/settings/practice',
  '#/settings/reminders',
  '#/settings/data',
  '#/welcome',
  '#/level',
];

/** Elements whose text is cut off: content wider or taller than a box that hides overflow. */
function clippedText(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>('main *, header *, nav *, [data-action-bar] *, [data-tone] *')) {
      if (el.closest('[aria-hidden="true"], .sr-only')) continue;
      const style = getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden') continue;
      if (style.webkitLineClamp !== 'none' && style.webkitLineClamp !== '') continue;
      const hides = /hidden|clip/.test(`${style.overflowX} ${style.overflowY}`) || style.textOverflow === 'ellipsis';
      if (!hides || !el.textContent?.trim()) continue;
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
        out.push(`${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 40)}" (${el.scrollWidth}×${el.scrollHeight} in ${el.clientWidth}×${el.clientHeight})`);
      }
    }
    return out;
  });
}

/** Buttons in the pinned bar that run past the screen's edge: a fixed bar cannot be scrolled to, nor does it widen the page. */
function offScreenActions(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-action-bar] button, [data-tone] button')]
      .filter((el) => el.getBoundingClientRect().left < 0 || el.getBoundingClientRect().right > window.innerWidth)
      .map((el) => el.textContent?.trim() ?? ''),
  );
}

for (const c of CASES) {
  test.describe(c.name, () => {
    test.use({ viewport: c.viewport });

    for (const path of ROUTES) {
      test(path, async ({ page, context }) => {
        const errors = watchForErrors(page);
        await seedStorage(page, storedJournal([1, 3]));
        if (c.fontSize !== 16) {
          const cdp = await context.newCDPSession(page);
          await cdp.send('Page.enable');
          await cdp.send('Page.setFontSizes', { fontSizes: { standard: c.fontSize } });
        }
        await page.goto(path);
        await settle(page);

        expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe(`${c.fontSize}px`);
        expect(await horizontalOverflow(page), 'no sideways scrolling').toBeLessThanOrEqual(0);
        expect(await clippedText(page), 'no text cut off').toEqual([]);
        expect(await offScreenActions(page), 'no action off the screen').toEqual([]);
        expect(errors, 'no console errors').toEqual([]);
      });
    }

    test('every onboarding step', async ({ page, context }) => {
      if (c.fontSize !== 16) {
        const cdp = await context.newCDPSession(page);
        await cdp.send('Page.enable');
        await cdp.send('Page.setFontSizes', { fontSizes: { standard: c.fontSize } });
      }
      await page.goto('#/welcome');
      await settle(page);
      await page.getByRole('button', { name: 'Get started' }).click();
      for (const name of ['why', 'where', 'try', 'know', 'time', 'when', 'name', 'week', 'offer']) {
        await expect(page.locator(`[data-onboarding-step="${name}"]`)).toBeVisible();
        await settle(page);
        if (name === 'try') await page.getByRole('group', { name: 'How do you respond?' }).locator('label').first().click();
        expect(await horizontalOverflow(page), `${name}: no sideways scrolling`).toBeLessThanOrEqual(0);
        expect(await clippedText(page), `${name}: no text cut off`).toEqual([]);
        expect(await offScreenActions(page), `${name}: no action off the screen`).toEqual([]);
        if (name !== 'offer') await page.getByRole('button', { name: name === 'week' ? /Looks good/ : /^Next/ }).click();
      }
    });
  });
}
