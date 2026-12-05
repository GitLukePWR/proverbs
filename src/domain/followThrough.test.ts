import { describe, expect, it } from 'vitest';
import { getProverb } from '../content/library';
import { followUpStarter, hasFollowedUp, intentionDayName, latestIntention } from './followThrough';
import { createEntry } from './journal';
import type { DateKey } from './types';

const proverb = getProverb('prov-15-1')!;
const today: DateKey = '2026-11-12'; // a Thursday

function entry(day: DateKey | null, act: string, opts: { writtenOn?: DateKey; at?: string } = {}) {
  const e = createEntry({ proverb, dailyDate: day, writtenOn: opts.writtenOn ?? day ?? today, now: new Date(opts.at ?? '2026-11-01T09:00:00Z'), answers: { act } });
  return opts.at ? { ...e, updatedAt: opts.at } : e;
}

describe('latestIntention', () => {
  it('brings back yesterday’s Act answer, trimmed, with where it came from', () => {
    const e = entry('2026-11-11', '  Ask Sam how the interview went.  ');
    expect(latestIntention([e], today)).toEqual({
      entryId: e.id,
      day: '2026-11-11',
      proverbReference: 'Proverbs 15:1',
      text: 'Ask Sam how the interview went.',
    });
  });

  it('ignores today’s own entry, future days, empty Act answers and anything older than the window', () => {
    const entries = [
      entry(today, 'today'),
      entry('2026-11-13', 'tomorrow'),
      entry('2026-11-11', '   '),
      entry('2026-11-08', 'four days ago'),
    ];
    expect(latestIntention(entries, today)).toBeNull();
    expect(latestIntention([entry('2026-11-09', 'three days ago')], today)?.text).toBe('three days ago');
  });

  it('picks the most recent day, then the most recent edit', () => {
    const older = entry('2026-11-10', 'older day');
    const early = entry('2026-11-11', 'first edit', { at: '2026-11-11T08:00:00Z' });
    const late = entry('2026-11-11', 'later edit', { at: '2026-11-11T21:00:00Z' });
    expect(latestIntention([older, late, early], today)?.text).toBe('later edit');
    expect(latestIntention([early, older], today)?.text).toBe('first edit');
  });

  it('skips a plan written today, even for an earlier day’s proverb', () => {
    expect(latestIntention([entry('2026-11-11', 'caught up just now', { writtenOn: today })], today)).toBeNull();
  });

  it('uses the day written on for entries journaled from Explore', () => {
    const fromExplore = entry(null, 'Write the thank-you note.', { writtenOn: '2026-11-11' });
    expect(latestIntention([fromExplore], today)?.day).toBe('2026-11-11');
  });

  it('returns nothing when there is no journal yet', () => {
    expect(latestIntention([], today)).toBeNull();
  });
});

describe('intention wording', () => {
  it('says “yesterday” for the day before, and the weekday otherwise', () => {
    expect(intentionDayName('2026-11-11', today, 'en-GB')).toBe('yesterday');
    expect(intentionDayName('2026-11-10', today, 'en-GB')).toBe('Tuesday');
  });

  it('starts the follow-up note in the user’s voice', () => {
    expect(followUpStarter('yesterday')).toBe('How yesterday’s plan went: ');
    expect(followUpStarter('Tuesday')).toBe('How Tuesday’s plan went: ');
  });

  it('knows when today’s notes already follow up, so the check-in can step aside', () => {
    expect(hasFollowedUp(undefined, 'yesterday')).toBe(false);
    expect(hasFollowedUp('', 'yesterday')).toBe(false);
    expect(hasFollowedUp('How yesterday’s plan went: I paused first.', 'yesterday')).toBe(true);
    expect(hasFollowedUp('How yesterday’s plan went:', 'yesterday')).toBe(true);
    expect(hasFollowedUp('How yesterday’s plan went: fine', 'Tuesday')).toBe(false);
  });
});
