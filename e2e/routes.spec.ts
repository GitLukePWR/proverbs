import { expect, test } from '@playwright/test';
import { SCREEN_WIDTHS, horizontalOverflow, seedStorage, seriousViolations, settle, storedJournal, watchForErrors } from './helpers';

/*
 * Every screen and every state it can be in (empty, filled, not found), at
 * phone, tablet and desktop widths, in light and dark: no console errors,
 * no sideways scrolling, a main heading, and no serious or critical
 * accessibility problems (axe, WCAG 2 A and AA). The audit table in
 * docs/UX-AUDIT.md (S13) lists the same routes.
 *
 * States: `new` is a first visit with nothing stored; `returning` has
 * reflections from yesterday and three days ago; `away` last practised ten
 * days ago, so Today opens with "welcome back".
 */
type State = 'new' | 'returning' | 'away';
const ROUTES: { name: string; path: string; state?: State }[] = [
  // Today
  { name: 'today: first visit', path: '#/' },
  { name: 'today: read', path: '#/?step=read', state: 'returning' },
  { name: 'today: practise', path: '#/?step=practise' },
  { name: 'today: lesson', path: '#/?step=practise&lesson=open' },
  { name: 'today: reflect', path: '#/?step=reflect', state: 'returning' },
  { name: 'today: done', path: '#/?step=done', state: 'returning' },
  { name: 'today: one page', path: '#/?view=full' },
  { name: 'today: welcome back', path: '#/', state: 'away' },
  { name: 'today: an earlier day', path: '#/day/2026-01-05', state: 'returning' },
  // Learn
  { name: 'learn: new', path: '#/learn' },
  { name: 'learn: returning', path: '#/learn', state: 'returning' },
  { name: 'learn: lesson', path: '#/learn?lesson=prov-18-21&round=1' },
  // Journal
  { name: 'journal: empty', path: '#/journal' },
  { name: 'journal: entries', path: '#/journal', state: 'returning' },
  { name: 'journal: filtered to nothing', path: '#/journal?month=1999-01', state: 'returning' },
  { name: 'journal: entry', path: '#/journal/je_e2e-1', state: 'returning' },
  { name: 'journal: entry not found', path: '#/journal/je_missing', state: 'returning' },
  // Explore
  { name: 'explore: studies', path: '#/explore?tab=studies' },
  { name: 'explore: chapters', path: '#/explore?tab=chapters' },
  { name: 'explore: scenarios', path: '#/explore?tab=wisdom' },
  { name: 'explore: saved, empty', path: '#/explore?tab=saved' },
  { name: 'chapter', path: '#/explore/chapter/3' },
  { name: 'chapter not found', path: '#/explore/chapter/99' },
  { name: 'proverb', path: '#/proverb/prov-15-1', state: 'returning' },
  { name: 'proverb not found', path: '#/proverb/no-such-study' },
  { name: 'wisdom', path: '#/wisdom/sc-unfair-criticism' },
  { name: 'wisdom not found', path: '#/wisdom/no-such-scenario' },
  { name: 'journey', path: '#/journey/jr-words' },
  { name: 'journey not found', path: '#/journey/no-such-journey' },
  // Review and progress
  { name: 'review: nothing yet', path: '#/review' },
  { name: 'review: returning', path: '#/review', state: 'returning' },
  { name: 'progress: first steps', path: '#/progress' },
  { name: 'progress: returning', path: '#/progress', state: 'returning' },
  { name: 'progress: achievements', path: '#/progress?tab=achievements' },
  // Profile (a full page) and what opens from it
  { name: 'profile: new', path: '#/profile' },
  { name: 'profile: returning', path: '#/profile', state: 'returning' },
  // Premium, settings, onboarding
  { name: 'premium', path: '#/premium' },
  { name: 'premium: from a locked feature', path: '#/premium?from=review' },
  { name: 'settings', path: '#/settings' },
  { name: 'settings: returning', path: '#/settings', state: 'returning' },
  { name: 'settings: appearance', path: '#/settings/appearance', state: 'returning' },
  { name: 'settings: practice', path: '#/settings/practice', state: 'returning' },
  { name: 'settings: reminders', path: '#/settings/reminders', state: 'returning' },
  { name: 'settings: level', path: '#/settings/level', state: 'returning' },
  { name: 'settings: premium', path: '#/settings/premium', state: 'returning' },
  { name: 'settings: data', path: '#/settings/data', state: 'returning' },
  { name: 'settings: privacy', path: '#/settings/privacy', state: 'returning' },
  { name: 'settings: about', path: '#/settings/about', state: 'returning' },
  { name: 'welcome', path: '#/welcome' },
  { name: 'level', path: '#/level' },
  { name: 'not found', path: '#/no-such-page' },
];

for (const scheme of ['light', 'dark'] as const) {
  for (const [size, viewport] of Object.entries(SCREEN_WIDTHS)) {
    test.describe(`${size}, ${scheme}`, () => {
      test.use({ viewport, colorScheme: scheme });

      for (const route of ROUTES) {
        test(route.name, async ({ page }) => {
          const errors = watchForErrors(page);
          if (route.state === 'returning') await seedStorage(page, storedJournal([1, 3]));
          if (route.state === 'away') await seedStorage(page, storedJournal([10]));
          await page.goto(route.path);
          await settle(page);

          await expect(page.locator('h1'), 'one main heading').toHaveCount(1);
          expect(await horizontalOverflow(page), 'no sideways scrolling').toBeLessThanOrEqual(0);
          expect(await seriousViolations(page), 'no serious or critical axe violations').toEqual([]);
          expect(errors, 'no console errors').toEqual([]);
        });
      }
    });
  }
}
