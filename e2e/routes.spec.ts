import { expect, test } from '@playwright/test';
import { VIEWPORTS, horizontalOverflow, seriousViolations, settle, watchForErrors } from './helpers';

/*
 * Every screen, at phone and desktop widths, in light and dark: no console
 * errors, no sideways scrolling, and no serious or critical accessibility
 * problems (axe, WCAG 2 A and AA). The same routes as the audit (docs/audit.md).
 */
const ROUTES: { name: string; path: string }[] = [
  { name: 'today: read', path: '#/?step=read' },
  { name: 'today: practise', path: '#/?step=practise' },
  { name: 'today: lesson', path: '#/?step=practise&lesson=open' },
  { name: 'today: reflect', path: '#/?step=reflect' },
  { name: 'today: done', path: '#/?step=done' },
  { name: 'today: one page', path: '#/?view=full' },
  { name: 'journal', path: '#/journal' },
  { name: 'explore: studies', path: '#/explore?tab=studies' },
  { name: 'explore: chapters', path: '#/explore?tab=chapters' },
  { name: 'explore: scenarios', path: '#/explore?tab=wisdom' },
  { name: 'explore: saved', path: '#/explore?tab=saved' },
  { name: 'chapter', path: '#/explore/chapter/3' },
  { name: 'proverb', path: '#/proverb/prov-15-1' },
  { name: 'wisdom', path: '#/wisdom/sc-unfair-criticism' },
  { name: 'journey', path: '#/journey/jr-words' },
  { name: 'learn', path: '#/learn' },
  { name: 'learn: lesson', path: '#/learn?lesson=prov-18-21&round=1' },
  { name: 'review', path: '#/review' },
  { name: 'progress', path: '#/progress' },
  { name: 'progress: achievements', path: '#/progress?tab=achievements' },
  { name: 'settings', path: '#/settings' },
  { name: 'not found', path: '#/no-such-page' },
];

for (const scheme of ['light', 'dark'] as const) {
  for (const [size, viewport] of Object.entries(VIEWPORTS)) {
    test.describe(`${size}, ${scheme}`, () => {
      test.use({ viewport, colorScheme: scheme });

      for (const route of ROUTES) {
        test(route.name, async ({ page }) => {
          const errors = watchForErrors(page);
          await page.goto(route.path);
          await settle(page);

          expect(await horizontalOverflow(page), 'no sideways scrolling').toBeLessThanOrEqual(0);
          expect(await seriousViolations(page), 'no serious or critical axe violations').toEqual([]);
          expect(errors, 'no console errors').toEqual([]);
        });
      }
    });
  }
}
