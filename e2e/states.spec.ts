import { expect, test, type Page } from '@playwright/test';
import { VIEWPORTS, finishLesson, horizontalOverflow, seriousViolations, settle, untilStill, watchForErrors } from './helpers';

/*
 * The states a plain address cannot reach (routes.spec.ts covers those):
 * Premium on, a review in progress and its free limit, a locked unit and
 * the lesson limit on Learn, every onboarding step and the placement
 * result, a completed journey, a finished lesson, the loading skeleton and
 * the splash. Each at phone and desktop width, in light and in a dark theme
 * chosen in Settings (data-theme="dark"), with axe (WCAG 2 A and AA): no
 * serious or critical problems, one main heading, no sideways scrolling and
 * no console errors. Also: what happens when Wize's script cannot load, the
 * header on a short wide window (it hides on scroll down and returns on scroll up), and Today's wide layout during a lesson.
 */

// Screen chunks are held back with page.route; a service worker would serve them first.
test.use({ serviceWorkers: 'block' });

const pad = (n: number) => String(n).padStart(2, '0');
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysFrom = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dayKey(d);
};
const DUE_IDS = ['prov-3-5-6', 'prov-1-7', 'prov-4-23', 'prov-15-1', 'prov-27-17', 'prov-16-18', 'prov-18-21', 'prov-6-6-8'];
const JOURNEY_IDS = ['prov-18-21', 'prov-18-13', 'prov-15-1', 'prov-12-18', 'prov-25-11'];

type Theme = 'light' | 'dark';
interface Seed {
  /** Proverbs due for review today. */
  due?: number;
  /** Proverbs with a reflection in the journal. */
  reflected?: string[];
  /** Skip the first-run welcome (everyone but a new visitor). */
  returning?: boolean;
}

function storage(theme: Theme, { due = 0, reflected = [], returning = true }: Seed): Record<string, string> {
  const now = new Date().toISOString();
  const data: Record<string, string> = {
    'wize.preferences': JSON.stringify({ version: 1, data: { theme, ...(returning ? { welcomeDismissed: true } : {}) } }),
  };
  if (due) {
    const mastery: Record<string, unknown> = {};
    DUE_IDS.slice(0, due).forEach((proverbId, i) => {
      mastery[proverbId] = { proverbId, box: (i % 3) + 1, due: daysFrom(0), lastPractisedOn: daysFrom(-4), correctCount: 2, missedCount: 0, updatedAt: now };
    });
    data['wize.learning'] = JSON.stringify({ version: 1, data: { attempts: [], mastery, seed: { at: now, proverbs: 0 } } });
  }
  if (reflected.length) {
    const entries: Record<string, unknown> = {};
    reflected.forEach((proverbId, i) => {
      const id = `je_states-${i}`;
      const day = daysFrom(-(i + 1));
      entries[id] = {
        id,
        proverbId,
        proverbReference: `Proverbs ${proverbId.slice(5).replace('-', ':')}`,
        snapshot: { text: 'Words from the proverb.', translationId: 'web', prompts: { understand: 'u', reflect: 'r', act: 'a' } },
        dailyDate: day,
        writtenOn: day,
        createdAt: `${day}T09:00:00.000Z`,
        updatedAt: `${day}T09:00:00.000Z`,
        answers: { understand: '', reflect: `Step ${i + 1}: noticed my words.`, act: '' },
        notes: '',
      };
    });
    data['wize.journal'] = JSON.stringify({ version: 1, data: entries });
  }
  return data;
}

async function seed(page: Page, theme: Theme, options: Seed = {}) {
  await page.addInitScript((d) => {
    if (localStorage.getItem('wize.preferences') !== null) return;
    for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v);
  }, storage(theme, options));
}

/** Hold a screen's code chunk until `release` is called. */
async function holdChunk(page: Page, screen: string): Promise<() => void> {
  let release = () => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route(new RegExp(`/${screen}-[^/]*\\.js$`), async (route) => {
    await gate;
    await route.continue();
  });
  return release;
}

/** The checks every state passes. `heading` is false only for the splash, which has none yet. */
async function check(page: Page, errors: string[], { heading = true } = {}) {
  if (heading) await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  expect(await seriousViolations(page)).toEqual([]);
  expect(errors).toEqual([]);
}

for (const theme of ['light', 'dark'] as const) {
  for (const [size, viewport] of Object.entries(VIEWPORTS)) {
    test.describe(`${size}, ${theme}`, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize(viewport);
      });

      test('the theme chosen in Settings applies', async ({ page }) => {
        await seed(page, theme);
        await page.goto('#/settings');
        await settle(page);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      });

      test('Premium, once on', async ({ page }) => {
        const errors = watchForErrors(page);
        await seed(page, theme);
        await page.goto('#/premium');
        await settle(page);
        await page.getByRole('button', { name: 'Try Premium free (demo)' }).click();
        await expect(page.getByRole('heading', { name: 'Premium is on' })).toBeFocused();
        await check(page, errors);
        await page.reload();
        await expect(page.getByRole('heading', { name: 'You have Premium' })).toBeVisible();
        await settle(page);
        await check(page, errors);
      });

      test('a review in progress, then the free limit', async ({ page }) => {
        const errors = watchForErrors(page);
        await seed(page, theme, { due: 6 });
        await page.goto('#/review');
        await settle(page);
        await page.getByRole('button', { name: 'Start review' }).click();
        await expect(page.locator('[data-item-type]')).toBeVisible();
        await check(page, errors);
        await finishLesson(page, undefined, 'Review complete');
        await page.getByRole('button', { name: 'Done' }).click();
        await expect(page.locator('[data-review-state="limit"]')).toBeVisible();
        await settle(page);
        await check(page, errors);
      });

      test('Learn: a locked unit, a finished lesson and the lesson limit', async ({ page }) => {
        const errors = watchForErrors(page);
        await seed(page, theme);
        await page.goto('#/learn');
        await settle(page);
        await page.locator('[data-locked="true"]').first().scrollIntoViewIfNeeded();
        await check(page, errors);
        for (const id of ['prov-18-21', 'prov-18-13']) {
          await page.locator(`[data-node="${id}"]`).click();
          await finishLesson(page);
          if (id === 'prov-18-21') await check(page, errors);
          await page.getByRole('button', { name: /Back to the path/ }).click();
        }
        await expect(page.locator('[data-up-next]')).toHaveAttribute('data-at-limit', 'true');
        await settle(page);
        await check(page, errors);
      });

      test('every onboarding step and the placement result', async ({ page }) => {
        const errors = watchForErrors(page);
        await seed(page, theme, { returning: false });
        await page.goto('#/welcome');
        await settle(page);
        const step = (name: string) => page.locator(`[data-onboarding-step="${name}"]`);
        const next = page.getByRole('button', { name: 'Next', exact: true });
        await expect(step('welcome')).toBeVisible();
        await check(page, errors);
        await page.getByRole('button', { name: 'Get started' }).click();
        for (const name of ['why', 'where', 'try', 'know', 'time', 'when', 'name', 'week', 'offer']) {
          await expect(step(name)).toBeVisible();
          await settle(page);
          if (name === 'try') await page.getByRole('group', { name: 'How do you respond?' }).locator('label').first().click();
          if (name === 'know') await page.getByText('I know it well', { exact: true }).click();
          await check(page, errors);
          if (name === 'week') await page.getByRole('button', { name: /Looks good/ }).click();
          else if (name !== 'offer') await next.click();
        }
        // The level check, back on step 4.
        for (let i = 0; i < 5; i++) await page.goBack();
        await expect(step('know')).toBeVisible();
        await settle(page);
        await page.getByRole('button', { name: /Check my level/ }).click();
        for (let i = 0; i < 3; i++) {
          await expect(page.locator('[data-item-type]')).toBeVisible();
          if (i === 0) await check(page, errors);
          await page.keyboard.press('1');
          await page.keyboard.press('Enter');
          await expect(page.locator('[data-tone]')).toBeFocused();
          await page.keyboard.press('Enter');
        }
        await expect(page.getByRole('heading', { name: /^You’ll start on/ })).toBeVisible();
        await check(page, errors);
      });

      test('a journey, complete', async ({ page }) => {
        const errors = watchForErrors(page);
        await seed(page, theme, { reflected: JOURNEY_IDS });
        await page.goto('#/journey/jr-words');
        await settle(page);
        await expect(page.getByText('Journey complete.')).toBeVisible();
        await check(page, errors);
      });

      test('Today: a lesson, finished', async ({ page }) => {
        const errors = watchForErrors(page);
        await seed(page, theme);
        await page.goto('#/?step=practise&lesson=open');
        await settle(page);
        await finishLesson(page);
        await check(page, errors);
      });

      test('the loading skeleton, on a slow connection', async ({ page }) => {
        const errors = watchForErrors(page);
        await seed(page, theme);
        const release = await holdChunk(page, 'JournalScreen');
        await page.goto('#/');
        await settle(page);
        await page.getByRole('link', { name: 'Journal' }).first().click();
        await expect(page.locator('[data-skeleton]')).toBeVisible();
        await check(page, errors);
        release();
        await expect(page.locator('[data-skeleton]')).toHaveCount(0);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      });

      test('the splash, on a cold deep link', async ({ page }) => {
        const errors = watchForErrors(page);
        await seed(page, theme);
        const release = await holdChunk(page, 'SettingsScreen');
        await page.goto('#/settings', { waitUntil: 'commit' });
        await expect(page.locator('.wize-splash')).toBeVisible();
        await check(page, errors, { heading: false });
        release();
        await expect(page.locator('.wize-splash')).toHaveCount(0);
        await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible();
      });
    });
  }
}

test('if Wize’s script cannot load, the splash says so and offers a reload', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  let block = true;
  await page.route(/\/assets\/index-[^/]*\.js$/, (route) => (block ? route.abort() : route.continue()));
  await page.goto('#/');
  const alert = page.getByRole('alert');
  await expect(alert).toHaveText('Wize couldn’t load. Check your connection.');
  const reload = page.getByRole('button', { name: 'Reload' });
  await expect(reload).toBeVisible();
  await untilStill(page);
  expect(await seriousViolations(page)).toEqual([]);
  // Once the connection is back, Reload starts Wize.
  block = false;
  await reload.click();
  await expect(page.locator('main')).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('on a short wide window (a phone on its side) the header comes back in reach', async ({ page }) => {
  await page.setViewportSize({ width: 932, height: 430 });
  await page.goto('#/explore');
  await settle(page);
  // No tab bar at this width: the header is the only navigation.
  await expect(page.locator('nav[aria-label="Primary"]').last()).toBeHidden();
  const header = page.locator('header[data-app-header]');
  await page.mouse.wheel(0, 1500);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
  // Scrolling down slides it away; any scroll up brings it straight back, pinned to the top.
  await expect(header).toHaveAttribute('data-hidden', 'true');
  await page.mouse.wheel(0, -40);
  await expect(header).toHaveAttribute('data-hidden', 'false');
  await untilStill(page);
  expect((await header.boundingBox())?.y).toBe(0);
  await expect(header.getByRole('link', { name: 'Journal' })).toBeInViewport();
  // A keyboard user reaches it too: tabbing into it brings it back and keeps it in view.
  await page.mouse.wheel(0, 400);
  await expect(header).toHaveAttribute('data-hidden', 'true');
  await header.getByRole('link', { name: 'Learn' }).focus();
  await page.keyboard.press('Tab');
  await expect(header.getByRole('link', { name: 'Journal' })).toBeFocused();
  await expect(header).toHaveAttribute('data-hidden', 'false');
  await untilStill(page);
  await expect(header.getByRole('link', { name: 'Journal' })).toBeInViewport();
});

test('Today gives an open lesson the whole screen, at every width', async ({ page }) => {
  for (const viewport of [VIEWPORTS.phone, VIEWPORTS.desktop]) {
    await page.setViewportSize(viewport);
    await page.goto('#/?step=practise&lesson=open');
    await settle(page);
    await expect(page.locator('[data-item-type]')).toBeVisible();
    await expect(page.locator('aside')).toHaveCount(0);
    await expect(page.getByRole('navigation', { name: 'Session steps' })).toHaveCount(0);
    // The first answer and Check fit on a phone screen without scrolling.
    if (viewport === VIEWPORTS.phone) {
      await expect(page.locator('[data-item-type] button, [data-item-type] [role=radio]').first()).toBeInViewport();
    }
  }
});
