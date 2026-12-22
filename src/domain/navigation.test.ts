import { describe, expect, it } from 'vitest';
import { GOING_BACK, GOING_FORWARD, SHOWN_AT_TOP, isActiveTabTap, isFocusedPractice, isFullPage, litTab, nextHeaderScroll, profileLabel, screenMotion, tabCurrent, type HeaderScroll } from './navigation';

const MAX = 5000;
/** Run a series of scroll positions through the decision, from the top. */
const run = (ys: number[], start: HeaderScroll = SHOWN_AT_TOP) => ys.reduce((s, y) => nextHeaderScroll(s, y, MAX), start);

describe('nextHeaderScroll', () => {
  it('hides on scrolling down and shows again on any scroll up', () => {
    expect(run([40]).hidden).toBe(true);
    expect(run([40, 200]).hidden).toBe(true);
    expect(run([40, 200, 190]).hidden).toBe(false);
    expect(run([40, 200, 190, 260]).hidden).toBe(true);
  });

  it('is always shown near the top', () => {
    expect(run([300, 400, 8]).hidden).toBe(false);
    expect(run([300, 400, 0]).hidden).toBe(false);
    // Moving down within the top zone does not hide it.
    expect(run([2, 5, 8]).hidden).toBe(false);
  });

  it('ignores jitter smaller than the threshold', () => {
    const hidden = run([400]);
    expect(hidden.hidden).toBe(true);
    // Up by a few pixels, then back: still hidden, and the anchor has not moved.
    const jittered = run([397, 399, 396], hidden);
    expect(jittered).toEqual(hidden);
    const shown = run([300, 200]);
    expect(run([203, 201, 204], { ...shown, hidden: false }).hidden).toBe(false);
  });

  it('adds up slow, steady scrolling from where the run started', () => {
    const shown = { hidden: false, anchor: 500 };
    expect(run([502, 504, 506], shown).hidden).toBe(true);
    const hidden = { hidden: true, anchor: 500 };
    expect(run([498, 496, 494], hidden).hidden).toBe(false);
  });

  it('clamps a rubber-band bounce at either end', () => {
    const atBottom = run([MAX - 100, MAX]);
    expect(atBottom.hidden).toBe(true);
    // Overscrolling past the end and settling back is not a scroll up.
    expect(run([MAX + 60, MAX + 20, MAX], atBottom).hidden).toBe(true);
    expect(run([-40]).hidden).toBe(false);
  });

  it('honours custom thresholds and survives odd input', () => {
    expect(nextHeaderScroll(SHOWN_AT_TOP, 30, MAX, { topZone: 50 }).hidden).toBe(false);
    expect(nextHeaderScroll({ hidden: false, anchor: 100 }, 110, MAX, { threshold: 20 }).hidden).toBe(false);
    expect(nextHeaderScroll({ hidden: true, anchor: 100 }, Number.NaN, MAX)).toEqual(SHOWN_AT_TOP);
    expect(nextHeaderScroll({ hidden: true, anchor: 100 }, 300, Number.NaN)).toEqual(SHOWN_AT_TOP);
  });

  it('returns the same object when nothing changes', () => {
    expect(nextHeaderScroll(SHOWN_AT_TOP, 0, MAX)).toBe(SHOWN_AT_TOP);
    const s = { hidden: true, anchor: 300 };
    expect(nextHeaderScroll(s, 302, MAX)).toBe(s);
  });
});

describe('isActiveTabTap', () => {
  it('is the tab whose screen is open, whatever its query', () => {
    expect(isActiveTabTap('/', '/')).toBe(true);
    expect(isActiveTabTap('/learn', '/learn')).toBe(true);
    expect(isActiveTabTap('/learn/', '/learn')).toBe(true);
    expect(isActiveTabTap('/explore', '/explore')).toBe(true);
  });

  it('is not a screen inside the tab or another tab', () => {
    expect(isActiveTabTap('/journal/je_1', '/journal')).toBe(false);
    expect(isActiveTabTap('/day/2026-01-05', '/')).toBe(false);
    expect(isActiveTabTap('/learn', '/')).toBe(false);
    expect(isActiveTabTap('/', '/learn')).toBe(false);
  });
});

describe('screenMotion', () => {
  const push = (from: string, to: string, state?: unknown) => screenMotion({ from, to, action: 'PUSH', state });

  it('fades between tabs, and for the first screen of a visit', () => {
    expect(push('/', '/journal')).toBe('fade');
    expect(push('/learn', '/explore')).toBe('fade');
    expect(push('/proverb/prov-15-1', '/')).toBe('fade');
    expect(screenMotion({ from: null, to: '/settings', action: 'POP' })).toBe('fade');
  });

  it('goes forward to a deeper screen', () => {
    expect(push('/journal', '/journal/je_1')).toBe('forward');
    expect(push('/', '/profile')).toBe('forward');
    expect(push('/profile', '/progress')).toBe('forward');
    expect(push('/proverb/prov-15-1', '/proverb/prov-16-9')).toBe('forward');
    // The next step of a journey takes the last one's place in history, and is still onward.
    expect(screenMotion({ from: '/proverb/prov-15-1', to: '/proverb/prov-16-9', action: 'REPLACE' })).toBe('forward');
  });

  it('counts the browser’s Back as back, between tabs too, and its Forward as forward', () => {
    expect(screenMotion({ from: '/journal/je_1', to: '/journal', action: 'POP', steps: -1 })).toBe('back');
    expect(screenMotion({ from: '/progress', to: '/profile', action: 'POP', steps: -1 })).toBe('back');
    expect(screenMotion({ from: '/learn', to: '/', action: 'POP', steps: -3 })).toBe('back');
    expect(screenMotion({ from: '/', to: '/learn', action: 'POP', steps: 1 })).toBe('forward');
    // Unknown distance: Back is by far the likelier.
    expect(screenMotion({ from: '/learn', to: '/', action: 'POP' })).toBe('back');
  });

  it('goes back when a Back control has no history to use', () => {
    expect(push('/proverb/prov-15-1', '/explore', GOING_BACK)).toBe('back');
    expect(screenMotion({ from: '/settings', to: '/profile', action: 'REPLACE', state: { viaFallback: true, ...GOING_BACK } })).toBe('back');
    expect(push('/proverb/prov-15-1', '/explore', 'anything else')).toBe('fade');
  });

  it('never moves for a new query on the same screen', () => {
    expect(push('/explore', '/explore')).toBeNull();
    expect(push('/learn/', '/learn')).toBeNull();
    expect(screenMotion({ from: '/', to: '/', action: 'POP', steps: -1 })).toBeNull();
  });

  it('goes back when a lesson or a review closes, and leaves its opening to the first exercise', () => {
    const lesson = '?lesson=prov-15-1&round=1';
    const at = (path: string, fromSearch: string, toSearch: string) => ({ from: path, to: path, fromSearch, toSearch });
    expect(screenMotion({ ...at('/learn', lesson, ''), action: 'POP', steps: -1 })).toBe('back');
    expect(screenMotion({ ...at('/review', '?session=r1', ''), action: 'POP', steps: -1 })).toBe('back');
    expect(screenMotion({ ...at('/learn', lesson, ''), action: 'REPLACE', state: GOING_BACK })).toBe('back');
    expect(screenMotion({ ...at('/learn', '', lesson), action: 'PUSH' })).toBeNull();
    // An address that opened nothing is dropped without a sound.
    expect(screenMotion({ ...at('/learn', lesson, ''), action: 'REPLACE' })).toBeNull();
    // Today: closed goes back to Practise; finished goes on to a step that slides in itself.
    const daily = '?step=practise&lesson=2026-12-22';
    expect(screenMotion({ ...at('/', daily, '?step=practise'), action: 'POP', steps: -1 })).toBe('back');
    expect(screenMotion({ ...at('/', daily, '?step=reflect'), action: 'REPLACE' })).toBeNull();
  });

  it('fades between Today’s guided session and one page, and nowhere else for a query', () => {
    const at = (from: string, to: string, path = '/') => screenMotion({ from: path, to: path, fromSearch: from, toSearch: to, action: 'REPLACE' });
    expect(at('?step=read', '?step=read&view=full')).toBe('fade');
    expect(at('?view=full', '', '/day/2026-12-20')).toBe('fade');
    expect(at('?step=read', '?step=practise')).toBeNull();
    expect(at('', '?tab=chapters', '/explore')).toBeNull();
    expect(at('', '?q=anger', '/journal')).toBeNull();
  });

  it('keeps the journal still where the list and the entry are side by side', () => {
    const open = { from: '/journal', to: '/journal/je_1', action: 'PUSH' } as const;
    expect(screenMotion({ ...open, wide: true })).toBe('beside');
    expect(screenMotion({ from: '/journal/je_1', to: '/journal/je_2', action: 'POP', steps: -1, wide: true })).toBe('beside');
    expect(screenMotion({ from: '/', to: '/journal', action: 'PUSH', wide: true })).toBe('fade');
    expect(screenMotion({ from: '/explore', to: '/explore/chapter/3', action: 'PUSH', wide: true })).toBe('forward');
  });

  it('follows the order of days and chapters', () => {
    expect(push('/', '/day/2026-12-20')).toBe('back');
    expect(push('/day/2026-12-20', '/day/2026-12-19')).toBe('back');
    expect(push('/day/2026-12-19', '/day/2026-12-20')).toBe('forward');
    // Next day arriving at today, unlike the Today tab.
    expect(push('/day/2026-12-21', '/', GOING_FORWARD)).toBe('forward');
    expect(push('/day/2026-12-21', '/')).toBe('fade');
    expect(screenMotion({ from: '/explore/chapter/9', to: '/explore/chapter/10', action: 'REPLACE' })).toBe('forward');
    expect(screenMotion({ from: '/explore/chapter/10', to: '/explore/chapter/9', action: 'REPLACE' })).toBe('back');
  });
});

describe('litTab', () => {
  it('lights the tab the screen belongs to', () => {
    expect(litTab('/')).toBe('/');
    expect(litTab('/day/2026-12-20')).toBe('/');
    expect(litTab('/journal/je_1')).toBe('/journal');
    expect(litTab('/explore/chapter/3')).toBe('/explore');
    expect(litTab('/review')).toBe('/learn');
    expect(litTab('/proverb/prov-15-1')).toBe('/explore');
    expect(litTab('/wisdom/sc-1')).toBe('/explore');
    expect(litTab('/journey/jr-words')).toBe('/explore');
    expect(litTab('/learning')).toBeNull();
    expect(litTab('/premium')).toBeNull();
  });

  it('lights the tab on its way at once', () => {
    expect(litTab('/', '/learn')).toBe('/learn');
    expect(litTab('/review', '/')).toBe('/');
    expect(litTab('/', '/proverb/prov-15-1')).toBe('/explore');
    // A screen outside the tabs leaves the current one lit.
    expect(litTab('/explore', '/profile')).toBe('/explore');
  });

  it('says which tab is the page and which only holds it', () => {
    expect(tabCurrent('/learn', '/learn')).toBe('page');
    expect(tabCurrent('/review', '/learn')).toBe('true');
    expect(tabCurrent('/journal/je_1', '/journal')).toBe('true');
    expect(tabCurrent('/review', '/explore')).toBeUndefined();
    expect(tabCurrent('/profile', '/')).toBeUndefined();
  });
});

describe('isFullPage', () => {
  it('covers Profile, Settings, Progress and Premium only', () => {
    expect(isFullPage('/profile')).toBe(true);
    expect(isFullPage('/settings')).toBe(true);
    expect(isFullPage('/progress')).toBe(true);
    expect(isFullPage('/')).toBe(false);
    expect(isFullPage('/premium')).toBe(true);
    expect(isFullPage('/profiles')).toBe(false);
    expect(isFullPage('/learn')).toBe(false);
  });
});

describe('profileLabel', () => {
  it('reads as one sentence', () => {
    expect(profileLabel(0, 20, false, 0)).toBe('Profile: 0 of 20 XP today');
    expect(profileLabel(16, 20, false, 2)).toBe('Profile: 16 of 20 XP today, 2-day streak');
    expect(profileLabel(25, 20, true, 1)).toBe('Profile: daily goal reached, 25 XP today, 1-day streak');
  });
});

describe('isFocusedPractice', () => {
  it('is on while a daily lesson is open, today or on a past day', () => {
    expect(isFocusedPractice('/', '?step=practise&lesson=2026-12-08')).toBe(true);
    expect(isFocusedPractice('/day/2026-12-01', '?step=practise&lesson=2026-12-01')).toBe(true);
  });

  it('is off on Today without an open lesson', () => {
    expect(isFocusedPractice('/', '')).toBe(false);
    expect(isFocusedPractice('/', '?step=practise')).toBe(false);
    expect(isFocusedPractice('/', '?step=reflect&lesson=2026-12-08')).toBe(false);
  });

  it('treats onboarding and the level check as focused', () => {
    expect(isFocusedPractice('/welcome', '')).toBe(true);
    expect(isFocusedPractice('/level', '')).toBe(true);
    expect(isFocusedPractice('/level/', '')).toBe(true);
    expect(isFocusedPractice('/journal', '')).toBe(false);
  });

  it('is on for a Learn lesson only with its round', () => {
    expect(isFocusedPractice('/learn', '?lesson=prov-15-1&round=1')).toBe(true);
    expect(isFocusedPractice('/learn/', '?lesson=prov-15-1&round=1')).toBe(true);
    expect(isFocusedPractice('/learn', '?lesson=prov-15-1')).toBe(false);
    expect(isFocusedPractice('/learn', '?unit=speech')).toBe(false);
  });

  it('is on for a review session', () => {
    expect(isFocusedPractice('/review', '?session=r1')).toBe(true);
    expect(isFocusedPractice('/review', '')).toBe(false);
  });

  it('is off everywhere else, whatever the query', () => {
    expect(isFocusedPractice('/journal', '?lesson=x&round=1')).toBe(false);
    expect(isFocusedPractice('/explore', '?session=x')).toBe(false);
  });
});
