/**
 * Pure navigation decisions shared by the app shell: when the header hides
 * on scroll, what counts as tapping the tab you are already on, and which
 * screens open as a full page (no header, no tab bar). No React, no browser
 * APIs, so the same rules can drive the iOS app.
 */

/** How the header follows scrolling. Distances are in CSS pixels. */
export const HEADER_SCROLL = {
  /** Within this distance of the top, the header is always shown. */
  topZone: 8,
  /** Movement smaller than this (in one direction) changes nothing, so jitter never toggles it. */
  threshold: 6,
} as const;

export interface HeaderScroll {
  hidden: boolean;
  /** Where the current run of scrolling started: direction is measured from here. */
  anchor: number;
}

export const SHOWN_AT_TOP: HeaderScroll = { hidden: false, anchor: 0 };

/**
 * The header's next state for a scroll position `y`. `maxY` is the furthest
 * the page can scroll: positions beyond either end (a phone's rubber-band
 * bounce) are clamped, so a bounce at the bottom never reads as scrolling up.
 *
 * - Near the top it is always shown.
 * - Scrolling down by at least the threshold hides it; scrolling up by at
 *   least the threshold shows it.
 * - Smaller movements keep both the state and the anchor, so a slow,
 *   steady scroll still adds up to a change.
 */
export function nextHeaderScroll(state: HeaderScroll, y: number, maxY: number, options: { topZone?: number; threshold?: number } = {}): HeaderScroll {
  const topZone = options.topZone ?? HEADER_SCROLL.topZone;
  const threshold = options.threshold ?? HEADER_SCROLL.threshold;
  const safeMax = Number.isFinite(maxY) ? Math.max(0, maxY) : 0;
  const at = Math.min(Math.max(Number.isFinite(y) ? y : 0, 0), safeMax);

  if (at <= topZone) return state.hidden || state.anchor !== at ? { hidden: false, anchor: at } : state;

  const delta = at - state.anchor;
  if (Math.abs(delta) < threshold) return state;
  const hidden = delta > 0;
  return { hidden, anchor: at };
}

/**
 * Whether a tap on a tab is a tap on the tab you are already on: the same
 * screen, whatever its query (a Today step, an Explore section, an open
 * lesson). That tap scrolls to the top and keeps where you are; a tap on a
 * tab whose screen is not the one open navigates as usual (including from
 * a screen inside the tab, such as a journal entry, back to its list).
 */
export function isActiveTabTap(pathname: string, tabPath: string): boolean {
  const trim = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);
  return trim(pathname) === trim(tabPath);
}

/**
 * Screens that open as a full page: no app header and no tab bar, with Back
 * at the top left. Profile and what is reached from it.
 */
export const FULL_PAGE_PATHS = ['/profile', '/settings', '/progress'] as const;

export function isFullPage(pathname: string): boolean {
  return FULL_PAGE_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/**
 * Screens in focused practice: a lesson or a review under way. Like a
 * Duolingo lesson, the exercise owns the screen, so the tab bar steps aside
 * (the lesson's own close control leaves it). An address is focused when it
 * carries an open lesson or review:
 * - Today or a past day with `?lesson=<date>` (the daily lesson);
 * - Learn with `?lesson=<proverb>&round=<n>`;
 * - Review with `?session=<id>`;
 * - the first-run welcome (`/welcome`) and the level check (`/level`): short
 *   step-by-step tasks with their own close or Back, so tabs and header there
 *   would only compete with the step in hand.
 * Screens drop parameters that open nothing, so a stale one is short-lived.
 */
export function isFocusedPractice(pathname: string, search: string): boolean {
  const params = new URLSearchParams(search);
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (path === '/' || path.startsWith('/day/')) return params.has('lesson') && params.get('step') === 'practise';
  if (path === '/learn') return params.has('lesson') && params.has('round');
  if (path === '/review') return params.has('session');
  return path === '/welcome' || path === '/level';
}

const plural =(n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * The profile button's accessible name: one sentence with today's goal and
 * the streak. "Profile: 16 of 20 XP today, 2-day streak".
 */
export function profileLabel(xp: number, target: number, met: boolean, streak: number): string {
  const goal = met ? `daily goal reached, ${xp} XP today` : `${xp} of ${target} XP today`;
  return streak > 0 ? `Profile: ${goal}, ${streak}-day streak` : `Profile: ${goal}`;
}

/** "2 days in a row", for the profile page. */
export const daysInARow = (n: number) => `${plural(n, 'day', 'days')} in a row`;
