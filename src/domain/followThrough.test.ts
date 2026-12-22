import { describe, expect, it } from 'vitest';
import { getProverb } from '../content/library';
import {
  FOLLOW_THROUGH_LABELS,
  FOLLOW_THROUGH_OUTCOMES,
  FOLLOW_THROUGH_REPLIES,
  followThroughSummary,
  followUpStarter,
  hasFollowedUp,
  intentionDayName,
  isFollowThroughOutcome,
  latestIntention,
  latestPlan,
  withFollowThrough,
} from './followThrough';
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

describe('latestPlan', () => {
  it('is the plan written most recently, however old, with what was said about it', () => {
    const old = entry('2026-08-01', ' Ring Dad. ');
    const said = withFollowThrough(old, 'tried', '2026-08-02');
    expect(latestPlan([said, entry('2026-11-10', '  ')], today)).toEqual({
      entryId: old.id,
      day: '2026-08-01',
      proverbReference: 'Proverbs 15:1',
      text: 'Ring Dad.',
      followThrough: { outcome: 'tried', on: '2026-08-02' },
    });
  });

  it('counts today’s, goes by the day written, then by the last edit', () => {
    const caughtUp = entry('2026-10-01', 'caught up today', { writtenOn: today, at: '2026-11-12T08:00:00Z' });
    expect(latestPlan([entry('2026-11-11', 'yesterday'), caughtUp], today)).toMatchObject({ text: 'caught up today', day: today });
    const later = entry(today, 'later', { at: '2026-11-12T09:00:00Z' });
    expect(latestPlan([later, caughtUp], today)?.text).toBe('later');
  });

  it('says when an older reflection was edited today, as its plan may be new', () => {
    const edited = entry('2026-11-01', 'New plan', { at: '2026-11-12T12:00:00Z' });
    expect(latestPlan([edited], today)).toMatchObject({ day: '2026-11-01', editedToday: true });
    expect(latestPlan([entry('2026-11-01', 'Same day', { at: '2026-11-01T12:00:00Z' })], today)).not.toHaveProperty('editedToday');
  });

  it('is null with no plan, and ignores days still to come', () => {
    expect(latestPlan([], today)).toBeNull();
    expect(latestPlan([entry('2026-11-13', 'tomorrow')], today)).toBeNull();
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

describe('saying how a plan went', () => {
  const plan = entry('2026-11-11', 'Ask Sam how the interview went.');

  it('records the answer and the day it was given, and leaves updatedAt (and so the journal order) alone', () => {
    const answered = withFollowThrough(plan, 'tried', today);
    expect(answered.followThrough).toEqual({ outcome: 'tried', on: today });
    expect(answered.updatedAt).toBe(plan.updatedAt);
    expect(answered.answers).toEqual(plan.answers);
  });

  it('changes an answer, and takes it back with null', () => {
    const answered = withFollowThrough(withFollowThrough(plan, 'not-yet', '2026-11-12'), 'partly', '2026-11-13');
    expect(answered.followThrough).toEqual({ outcome: 'partly', on: '2026-11-13' });
    expect(withFollowThrough(answered, null, today)).not.toHaveProperty('followThrough');
  });

  it('never gives an answer to an entry with no plan', () => {
    expect(withFollowThrough(entry('2026-11-11', '   '), 'tried', today)).not.toHaveProperty('followThrough');
  });

  it('brings the answer back with the intention, so the check-in shows it', () => {
    const answered = withFollowThrough(plan, 'partly', today);
    expect(latestIntention([answered], today)?.followThrough).toEqual({ outcome: 'partly', on: today });
    expect(latestIntention([plan], today)).not.toHaveProperty('followThrough');
  });

  it('every outcome has a label and a calm reply, and the outcome guard matches them', () => {
    for (const o of FOLLOW_THROUGH_OUTCOMES) {
      expect(isFollowThroughOutcome(o)).toBe(true);
      expect(FOLLOW_THROUGH_LABELS[o]).toBeTruthy();
      expect(FOLLOW_THROUGH_REPLIES[o]).not.toMatch(/fail|should|lost|behind/i);
    }
    expect(isFollowThroughOutcome('done')).toBe(false);
    expect(isFollowThroughOutcome(undefined)).toBe(false);
  });
});

describe('followThroughSummary', () => {
  it('counts reflections, the plans among them, and plans tried fully or in part; empty entries count for nothing', () => {
    const entries = [
      withFollowThrough(entry('2026-11-08', 'a'), 'tried', today),
      withFollowThrough(entry('2026-11-09', 'b'), 'partly', today),
      withFollowThrough(entry('2026-11-10', 'c'), 'not-yet', today),
      entry('2026-11-11', 'd'),
      createEntry({ proverb, dailyDate: '2026-11-07', writtenOn: '2026-11-07', now: new Date('2026-11-07T09:00:00Z'), answers: { reflect: 'only a reflection' } }),
      createEntry({ proverb, dailyDate: '2026-11-06', writtenOn: '2026-11-06', now: new Date('2026-11-06T09:00:00Z'), answers: {} }),
    ];
    expect(followThroughSummary(entries)).toEqual({ reflections: 5, plans: 4, tried: 2 });
    expect(followThroughSummary([])).toEqual({ reflections: 0, plans: 0, tried: 0 });
  });
});
