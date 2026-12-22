import { describe, expect, it } from 'vitest';
import { dayPartAt, greetingFor, isReturnGreeting, nextDayPart, type Greeting, type GreetingFacts } from './greeting';
import type { WelcomeBack } from './habit';

/** A quiet morning with nothing stored: what a brand-new user has. */
const facts = (over: Partial<GreetingFacts> = {}): GreetingFacts => ({
  dayPart: 'morning',
  finished: false,
  practised: false,
  lesson: { answered: 0, total: 5 },
  away: null,
  topic: 'friendship',
  reflections: 0,
  plannedYesterday: false,
  arrived: false,
  name: null,
  ...over,
});
const missed = (daysAway: number): WelcomeBack => ({ daysAway, coveredDays: [], streakKept: false, streak: 0 });
const covered = (days: string[], streak: number): WelcomeBack => ({ daysAway: days.length, coveredDays: days, streakKept: true, streak });
const words = (g: Greeting) => `${g.opening}.${g.detail ? ` ${g.detail}` : ''}`;
const say = (over: Partial<GreetingFacts> = {}) => words(greetingFor(facts(over)));

describe('dayPartAt', () => {
  const at = (h: number, m = 0) => dayPartAt(new Date(2026, 11, 22, h, m));
  it('changes at 05:00, 12:00, 18:00 and midnight', () => {
    expect([at(0), at(4, 59), at(5), at(11, 59), at(12), at(17, 59), at(18), at(23, 59)]).toEqual([
      'night',
      'night',
      'morning',
      'morning',
      'afternoon',
      'afternoon',
      'evening',
      'evening',
    ]);
  });

  it('knows when the next part starts, across midnight and the end of the year', () => {
    expect(nextDayPart(new Date(2026, 11, 22, 7, 10))).toEqual(new Date(2026, 11, 22, 12));
    expect(nextDayPart(new Date(2026, 11, 22, 12))).toEqual(new Date(2026, 11, 22, 18));
    expect(nextDayPart(new Date(2026, 11, 31, 23, 10))).toEqual(new Date(2027, 0, 1));
    expect(nextDayPart(new Date(2027, 0, 1))).toEqual(new Date(2027, 0, 1, 5));
  });
});

describe('greetingFor', () => {
  it('greets by the time of day when there is nothing else to say, a new user included', () => {
    expect(say()).toBe('Good morning. Here’s today’s proverb.');
    expect(say({ dayPart: 'afternoon' })).toBe('Good afternoon. Here’s today’s proverb.');
    expect(say({ dayPart: 'evening' })).toBe('Good evening. There’s still room for one proverb.');
    // In the small hours the day has only just begun.
    expect(say({ dayPart: 'night' })).toBe('Hello. Here’s today’s proverb.');
  });

  it('only says hello once part of the session is done', () => {
    expect(say({ practised: true, dayPart: 'evening' })).toBe('Good evening.');
  });

  it('mentions yesterday’s plan, at any time of day', () => {
    expect(say({ plannedYesterday: true })).toBe('Good morning. Yesterday you planned one thing to try.');
    expect(say({ plannedYesterday: true, practised: true, dayPart: 'evening' })).toBe('Good evening. Yesterday you planned one thing to try.');
  });

  it('counts a lesson part-done, but not one unstarted, finished or empty', () => {
    expect(say({ lesson: { answered: 2, total: 5 } })).toBe('You’re 2 of 5 through today’s lesson.');
    expect(say({ lesson: { answered: 5, total: 5 }, practised: true })).toBe('Good morning.');
    expect(say({ lesson: { answered: 0, total: 0 } })).toBe('Good morning. Here’s today’s proverb.');
  });

  it('says when the day is finished', () => {
    expect(say({ finished: true })).toBe('That’s today done.');
  });

  it('varies by whole days missed: 1–2, 3–13, 14 or more', () => {
    const kinds = [1, 2, 3, 13, 14, 400].map((n) => greetingFor(facts({ away: missed(n), reflections: 14 })).kind);
    expect(kinds).toEqual(['back-soon', 'back-soon', 'back', 'back', 'back-long', 'back-long']);
    expect(say({ away: missed(1) })).toBe('Good to see you. Today’s proverb is about friendship.');
    expect(say({ away: missed(5), reflections: 14 })).toBe('Welcome back. Your 14 reflections are right where you left them.');
    expect(say({ away: missed(30) })).toBe('Welcome back. Start small: one proverb, two minutes.');
  });

  it('leaves out what it does not know', () => {
    expect(say({ away: missed(1), topic: null })).toBe('Good to see you. Here’s today’s proverb.');
    expect(say({ away: missed(5), reflections: 0 })).toBe('Welcome back. Here’s today’s proverb.');
    expect(say({ away: missed(5), reflections: 1 })).toBe('Welcome back. Your reflection is right where you left it.');
  });

  it('says a freeze covered the gap, whatever its length', () => {
    expect(say({ away: covered(['2026-12-21'], 9) })).toBe('A streak freeze covered yesterday. You’re on 9 days.');
    expect(say({ away: covered(['2026-12-21'], 1) })).toBe('A streak freeze covered yesterday. You’re on 1 day.');
    expect(say({ away: covered(['2026-12-19', '2026-12-20', '2026-12-21'], 21) })).toBe('Streak freezes covered the last 3 days. You’re on 21 days.');
  });

  it('takes the first rule that fits when several do', () => {
    const all = { finished: true, lesson: { answered: 2, total: 5 }, away: missed(5), reflections: 3, plannedYesterday: true, practised: true };
    expect(greetingFor(facts(all)).kind).toBe('finished');
    expect(greetingFor(facts({ ...all, finished: false })).kind).toBe('in-lesson');
    expect(greetingFor(facts({ ...all, finished: false, lesson: { answered: 0, total: 5 } })).kind).toBe('back');
    expect(greetingFor(facts({ ...all, finished: false, lesson: { answered: 0, total: 5 }, away: null })).kind).toBe('plan');
    expect(greetingFor(facts({ practised: true })).kind).toBe('practised');
  });

  it('marks only a return as one, and never speaks of loss or shouts', () => {
    const every = [
      facts(),
      facts({ dayPart: 'evening' }),
      facts({ practised: true }),
      facts({ plannedYesterday: true }),
      facts({ finished: true }),
      facts({ lesson: { answered: 1, total: 5 } }),
      facts({ away: missed(1) }),
      facts({ away: missed(4), reflections: 2 }),
      facts({ away: missed(40) }),
      facts({ away: covered(['2026-12-21'], 9) }),
    ].map(greetingFor);
    expect(every.map(isReturnGreeting)).toEqual([false, false, false, false, false, false, true, true, true, true]);
    for (const g of every) expect(words(g)).not.toMatch(/!|lost|lose|miss|broke|away/i);
  });
});

describe('a name', () => {
  const name = 'Ruth';
  it('joins a hello', () => {
    expect(say({ name })).toBe('Good morning, Ruth. Here’s today’s proverb.');
    expect(say({ name, plannedYesterday: true })).toBe('Good morning, Ruth. Yesterday you planned one thing to try.');
    expect(say({ name, away: missed(1) })).toBe('Good to see you, Ruth. Today’s proverb is about friendship.');
    expect(say({ name, away: missed(5), reflections: 3 })).toBe('Welcome back, Ruth. Your 3 reflections are right where you left them.');
    expect(say({ name, away: missed(30) })).toBe('Welcome back, Ruth. Start small: one proverb, two minutes.');
  });

  it('stays out of lines about progress', () => {
    expect(say({ name, finished: true })).toBe('That’s today done.');
    expect(say({ name, lesson: { answered: 2, total: 5 } })).toBe('You’re 2 of 5 through today’s lesson.');
    expect(say({ name, away: covered(['2026-12-21'], 9) })).toBe('A streak freeze covered yesterday. You’re on 9 days.');
  });
});

describe('arriving from onboarding', () => {
  it('says so, with or without a name, at any time of day', () => {
    expect(say({ arrived: true })).toBe('You’re all set. Here’s today’s proverb.');
    expect(say({ arrived: true, name: 'Ruth', dayPart: 'evening' })).toBe('You’re all set, Ruth. Here’s today’s proverb.');
  });

  it('gives way to what has been done since', () => {
    expect(say({ arrived: true, finished: true })).toBe('That’s today done.');
    expect(say({ arrived: true, lesson: { answered: 1, total: 5 } })).toBe('You’re 1 of 5 through today’s lesson.');
  });
});
