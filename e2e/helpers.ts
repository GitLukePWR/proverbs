import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export const VIEWPORTS = {
  phone: { width: 375, height: 812 },
  desktop: { width: 1366, height: 900 },
} as const;

/** The widths every screen is checked at (routes.spec.ts): phone, portrait tablet and desktop. */
export const SCREEN_WIDTHS = {
  phone: VIEWPORTS.phone,
  tablet: { width: 768, height: 1024 },
  desktop: VIEWPORTS.desktop,
} as const;

const pad = (n: number) => String(n).padStart(2, '0');
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/**
 * Storage for a returning user: one reflection (id `je_e2e-<n>`) on each of
 * the given days ago, and the first-run welcome already dismissed.
 */
export function storedJournal(daysBack: number[]): Record<string, string> {
  const data: Record<string, unknown> = {};
  for (const n of daysBack) {
    const when = new Date();
    when.setDate(when.getDate() - n);
    when.setHours(9, 0, 0, 0);
    const day = dayKey(when);
    const id = `je_e2e-${n}`;
    data[id] = {
      id,
      proverbId: 'prov-15-1',
      proverbReference: 'Proverbs 15:1',
      snapshot: { text: 'A gentle answer turns away wrath, but a harsh word stirs up anger.', translationId: 'web', prompts: { understand: 'u', reflect: 'r', act: 'a' } },
      dailyDate: day,
      writtenOn: day,
      createdAt: when.toISOString(),
      updatedAt: when.toISOString(),
      answers: { understand: 'Soft words calm things down.', reflect: `Day ${n}: kept my voice low.`, act: 'Pause before answering.' },
      notes: '',
    };
  }
  return {
    'wize.journal': JSON.stringify({ version: 1, data }),
    'wize.preferences': JSON.stringify({ version: 1, data: { translationId: 'web', readingSize: 'standard', theme: 'system', welcomeDismissed: true } }),
  };
}

/** Seed storage before the very first load only; later loads see what the app wrote. */
export async function seedStorage(page: Page, data: Record<string, string>): Promise<void> {
  await page.addInitScript((d) => {
    if (localStorage.getItem('wize.journal') === null) for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v);
  }, data);
}

/** Collects console errors and uncaught exceptions for the life of the page. */
export function watchForErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

/**
 * Wait until the screen has rendered (page loaded, fonts ready, no screen
 * still loading) and any entry animation has finished.
 */
export async function settle(page: Page): Promise<void> {
  await page.waitForLoadState('load');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('main')).not.toHaveAttribute('aria-busy', 'true');
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
}

/** Content wider than the viewport, i.e. a sideways scroll. */
export async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

/**
 * Wait until no finite animation or CSS transition is running (or about to
 * start), so a scan never sees an element mid-fade: a colour transition
 * caught half-way can fail contrast on a slow runner. Endless animations
 * (a spinner) are ignored. Not a retry: it waits for the page to be still.
 */
export async function untilStill(page: Page): Promise<void> {
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const moving = document.getAnimations().filter((a) => {
            const end = a.effect?.getComputedTiming().endTime;
            return (a.playState === 'running' || a.pending) && typeof end === 'number' && Number.isFinite(end);
          });
          await Promise.all(moving.map((a) => a.finished.catch(() => undefined)));
          // Two frames, so transitions started by the last change have been created too.
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          return document.getAnimations().filter((a) => {
            const end = a.effect?.getComputedTiming().endTime;
            return (a.playState === 'running' || a.pending) && typeof end === 'number' && Number.isFinite(end);
          }).length;
        }),
      { message: 'animations and transitions settle before an accessibility scan', timeout: 10_000 },
    )
    .toBe(0);
}

/** Serious or critical WCAG 2 A/AA violations, summarised for a readable failure. Scans only once the page is still. */
export async function seriousViolations(page: Page): Promise<string[]> {
  await untilStill(page);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  return results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

/** Answer the exercise on screen with its first options, and check it. */
export async function answerItem(page: Page, type?: string) {
  const item = page.locator('[data-item-type]');
  const kind = type ?? (await item.getAttribute('data-item-type'));
  if (kind === 'match') {
    const lists = item.getByRole('list');
    const proverbs = lists.nth(0).getByRole('button');
    const count = await proverbs.count();
    for (let i = 0; i < count; i++) {
      await proverbs.nth(i).click();
      await lists.nth(1).getByRole('button').nth(i).click();
    }
    await page.getByRole('button', { name: 'Check', exact: true }).click();
  } else if (kind === 'scenes') {
    const yes = item.getByRole('button', { name: 'Yes', exact: true });
    const count = await yes.count();
    for (let i = 0; i < count; i++) await yes.nth(i).click();
    await page.getByRole('button', { name: 'Check', exact: true }).click();
  } else {
    await page.keyboard.press('1');
    await page.keyboard.press('Enter');
  }
}

/**
 * Answer the lesson on screen to the end, by keyboard where it can be:
 * a number key picks, Enter checks and Enter continues. A match is paired,
 * and scenes are judged, by clicking. `onStep` runs on each exercise and each feedback sheet.
 * Returns how many exercises were answered. A review passes its own
 * finish heading.
 */
export async function finishLesson(
  page: Page,
  onStep?: (stage: 'item' | 'feedback', type: string) => Promise<void>,
  doneHeading = 'Lesson complete',
): Promise<number> {
  let answered = 0;
  for (;;) {
    const item = page.locator('[data-item-type]');
    const done = page.getByRole('heading', { name: doneHeading });
    await expect(item.or(done)).toBeVisible();
    if (await done.isVisible()) return answered;
    const type = (await item.getAttribute('data-item-type')) ?? '';
    await onStep?.('item', type);
    await answerItem(page, type);
    const sheet = page.locator('[data-tone]');
    await expect(sheet).toBeFocused();
    await onStep?.('feedback', type);
    await page.keyboard.press('Enter');
    await expect(sheet).toHaveCount(0);
    answered++;
  }
}
