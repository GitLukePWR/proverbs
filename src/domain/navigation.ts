/**
 * Pure navigation decisions shared by the app shell: when the header hides
 * on scroll, what counts as tapping the tab you are already on, which
 * screens open as a full page (no header, no tab bar), which tab is lit and
 * how a screen arrives. No React, no browser APIs, so the same rules can
 * drive the iOS app.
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
  return trimPath(pathname) === trimPath(tabPath);
}

const trimPath = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') || '/' : p);

/** The tabs' own addresses, in the order they are shown. */
export const TAB_PATHS = ['/', '/learn', '/journal', '/explore'] as const;
export type TabPath = (typeof TAB_PATHS)[number];

/** Screens with an address of their own that sit inside a tab. */
const INSIDE_TAB: ReadonlyMap<string, TabPath> = new Map([
  ['day', '/'],
  ['review', '/learn'],
  ['proverb', '/explore'],
  ['wisdom', '/explore'],
  ['journey', '/explore'],
]);

/** The tab a screen belongs to. A full page (Profile, Settings, Progress) belongs to none. */
function tabOf(pathname: string): TabPath | null {
  const path = trimPath(pathname);
  if (path === '/') return '/';
  const inside = INSIDE_TAB.get(path.split('/')[1]!);
  if (inside) return inside;
  return TAB_PATHS.find((tab) => tab !== '/' && (path === tab || path.startsWith(`${tab}/`))) ?? null;
}

/**
 * The tab to light up. `pending` is the address of a screen still loading:
 * its tab lights at once, so a tap is answered before the screen arrives. A
 * pending screen outside the tabs leaves the current one lit until it opens.
 */
export function litTab(pathname: string, pending: string | null = null): TabPath | null {
  return (pending === null ? null : tabOf(pending)) ?? tabOf(pathname);
}

/** What the tab says to a screen reader (`aria-current`): this very page, a page inside it, or neither. */
export function tabCurrent(pathname: string, tab: TabPath): 'page' | 'true' | undefined {
  if (tabOf(pathname) !== tab) return undefined;
  return isActiveTabTap(pathname, tab) ? 'page' : 'true';
}

/**
 * How a screen arrives: tabs fade, deeper screens slide in from the right,
 * back from the left. `beside`: the screen stays, and only the reflection
 * open beside the journal's list fades.
 */
export type ScreenMotion = 'fade' | 'forward' | 'back' | 'beside';

/**
 * Location state for a Back control that has no history to go back to (its
 * screen was opened directly), so its new entry still reads as going back.
 */
export const GOING_BACK = { goingBack: true } as const;

/** Location state for a control that moves on to the next in a row at a tab's address: Next day, arriving at today. */
export const GOING_FORWARD = { goingForward: true } as const;

export interface ScreenChange {
  /** The pathname left behind, or null for the first screen of the visit. */
  from: string | null;
  to: string;
  /** The queries of both, for the changes of screen that keep the pathname: an open lesson or review, and Today's one-page view. */
  fromSearch?: string;
  toSearch?: string;
  /** `POP` is the browser's Back or Forward (and `navigate(-1)`); the first screen is one too. */
  action: 'PUSH' | 'REPLACE' | 'POP';
  /** How far a `POP` moved through history (negative is back), or null where unknown. */
  steps?: number | null;
  /** A wide screen: the journal's list and an entry are one screen, side by side. */
  wide?: boolean;
  /** The new location's state, which may be `GOING_BACK` or `GOING_FORWARD`. */
  state?: unknown;
}

/** Position among screens that sit side by side in order: past days and chapters. */
function siblings(from: string, to: string): number | null {
  const chapter = /^\/explore\/chapter\/(\d+)$/;
  const a = chapter.exec(from);
  const b = chapter.exec(to);
  if (a && b) return Number(b[1]) - Number(a[1]);
  const day = /^\/day\/(\d{4}-\d{2}-\d{2})$/;
  const c = day.exec(from)?.[1];
  const d = day.exec(to)?.[1];
  // From today, every other day is an earlier one.
  if (d && from === '/') return -1;
  return c && d ? (d < c ? -1 : 1) : null;
}

const flagged = (state: unknown, flag: 'goingBack' | 'goingForward') => (state as Record<string, unknown> | null | undefined)?.[flag] === true;

/**
 * The same pathname with another query. Closing a lesson or a review goes
 * back; opening one is left to its first exercise, which slides in itself.
 * Today fades between the guided session and one page. Session steps bring
 * their own motion, and nothing else is a change of screen: a stale lesson
 * dropped from the address, an Explore section, a search.
 */
function withinPath(path: string, { fromSearch = '', toSearch = '', action, steps = null, state }: ScreenChange): ScreenMotion | null {
  const wasFocused = isFocusedPractice(path, fromSearch);
  const focused = isFocusedPractice(path, toSearch);
  const before = new URLSearchParams(fromSearch);
  const after = new URLSearchParams(toSearch);
  if (wasFocused && !focused) {
    // On to another step (Reflect, or Done), which slides in itself.
    if ((after.get('step') ?? 'practise') !== 'practise') return null;
    if (action === 'POP') return steps !== null && steps > 0 ? 'forward' : 'back';
    return flagged(state, 'goingBack') ? 'back' : null;
  }
  if (focused || tabOf(path) !== '/') return null;
  return before.get('view') === after.get('view') ? null : 'fade';
}

/**
 * How the new screen arrives, from the navigation alone, or null when the
 * screen has not changed, so nothing on the page moves.
 *
 * - The same address with a new query: see `withinPath`.
 * - Another entry beside the journal's list: `beside`.
 * - Back, by any control or the browser's own button: `back`. The browser's
 *   Forward: `forward`.
 * - A tab, from anywhere, and the first screen of a visit: `fade`.
 * - From one day or chapter to the next or the one before: the way they run.
 * - Anything else is a step deeper: `forward`.
 */
export function screenMotion(change: ScreenChange): ScreenMotion | null {
  const { from, to, action, steps = null, wide = false, state } = change;
  if (from === null) return 'fade';
  const a = trimPath(from);
  const b = trimPath(to);
  if (a === b) return withinPath(b, change);
  if (wide && tabOf(a) === '/journal' && tabOf(b) === '/journal') return 'beside';
  if (action === 'POP') return steps !== null && steps > 0 ? 'forward' : 'back';
  if (flagged(state, 'goingBack')) return 'back';
  if (flagged(state, 'goingForward')) return 'forward';
  if ((TAB_PATHS as readonly string[]).includes(b)) return 'fade';
  const order = siblings(a, b);
  return order !== null && order < 0 ? 'back' : 'forward';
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
