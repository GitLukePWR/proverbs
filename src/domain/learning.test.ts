import { describe, expect, it } from 'vitest';
import { getProverb } from '../content/library';
import { STUDIES } from '../content/studies';
import { addDays } from './dates';
import { createEntry } from './journal';
import {
  applyResult,
  type Attempt,
  BOX_INTERVALS,
  daysOverdue,
  dueItems,
  emptyLearningRecord,
  EXERCISE_KINDS,
  isDue,
  isExerciseKind,
  isFading,
  MASTERY_LABELS,
  masteryLevel,
  type MasteryBox,
  type MasteryState,
  MAX_ATTEMPTS,
  mergeLearning,
  newMastery,
  normaliseAttempts,
  preferMastery,
  recordAttempt,
  seedDueDate,
  SEED_DUE_PER_DAY,
  seedMastery,
  TOP_BOX_REPEAT_INTERVAL,
} from './learning';
import type { JournalEntry, ScenarioProgress } from './types';

const AT = '2026-11-01T09:00:00.000Z';
const state = (overrides: Partial<MasteryState> = {}): MasteryState => ({ ...newMastery('prov-15-1', '2026-11-01', AT), ...overrides });

const attempt = (id: string, answeredAt: string, overrides: Partial<Attempt> = {}): Attempt => ({
  id,
  proverbId: 'prov-15-1',
  kind: 'meaning',
  correct: true,
  answeredAt,
  dateKey: answeredAt.slice(0, 10),
  ...overrides,
});

describe('exercise kinds', () => {
  it('lists every kind lessons will use, and recognises only those', () => {
    expect(EXERCISE_KINDS).toEqual(['meaning', 'match', 'complete', 'origin', 'misreading', 'apply', 'recall']);
    expect(isExerciseKind('recall')).toBe(true);
    expect(isExerciseKind('Recall')).toBe(false);
    expect(isExerciseKind(undefined)).toBe(false);
  });
});

describe('applyResult', () => {
  it('moves a new proverb into box 1, due tomorrow, on a correct answer', () => {
    const next = applyResult(state(), true, '2026-11-01', '2026-11-01T10:00:00.000Z');
    expect(next).toMatchObject({ box: 1, due: '2026-11-02', lastPractisedOn: '2026-11-01', correctCount: 1, missedCount: 0, updatedAt: '2026-11-01T10:00:00.000Z' });
  });

  it('climbs one box per due correct answer, with widening intervals counted from the answer day', () => {
    let s = state();
    let day = '2026-11-01';
    const seen: [MasteryBox, string][] = [];
    for (let i = 0; i < 6; i++) {
      s = applyResult(s, true, day, `${day}T09:00:00.000Z`);
      seen.push([s.box, s.due]);
      day = s.due;
    }
    expect(seen.map(([box]) => box)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(seen.map(([, due]) => due)).toEqual(['2026-11-02', '2026-11-05', '2026-11-12', '2026-11-26', '2026-12-26', '2027-02-24']);
    expect(Object.values(BOX_INTERVALS)).toEqual([1, 3, 7, 14, 30, 60]);
  });

  it('keeps the top box on a correct answer and spaces it further out', () => {
    const next = applyResult(state({ box: 6, due: '2026-11-01' }), true, '2026-11-03', AT);
    expect(next.box).toBe(6);
    expect(next.due).toBe(addDays('2026-11-03', TOP_BOX_REPEAT_INTERVAL));
  });

  it('counts a late answer from the day it is given, not the day it was due', () => {
    const next = applyResult(state({ box: 2, due: '2026-11-01' }), true, '2026-11-20', AT);
    expect(next).toMatchObject({ box: 3, due: '2026-11-27' });
  });

  it('sends a missed proverb back to box 1, due tomorrow, from any box and even before it is due', () => {
    for (const box of [0, 1, 3, 6] as MasteryBox[]) {
      const next = applyResult(state({ box, due: '2026-12-25', correctCount: 4, missedCount: 1 }), false, '2026-11-10', AT);
      expect(next).toMatchObject({ box: 1, due: '2026-11-11', lastPractisedOn: '2026-11-10', correctCount: 4, missedCount: 2 });
    }
  });

  it('moves only once for several correct answers on the same day', () => {
    let s = state();
    for (let i = 0; i < 6; i++) s = applyResult(s, true, '2026-11-01', AT);
    expect(s).toMatchObject({ box: 1, due: '2026-11-02', correctCount: 6 });
  });

  it('does not let early practice skip the spacing', () => {
    const next = applyResult(state({ box: 3, due: '2026-11-08' }), true, '2026-11-05', AT);
    expect(next).toMatchObject({ box: 3, due: '2026-11-08', lastPractisedOn: '2026-11-05', correctCount: 1 });
  });

  it('a miss then a correct answer on the same day leaves the proverb in box 1, due tomorrow', () => {
    const missed = applyResult(state({ box: 4, due: '2026-11-01' }), false, '2026-11-01', AT);
    const next = applyResult(missed, true, '2026-11-01', AT);
    expect(next).toMatchObject({ box: 1, due: '2026-11-02', correctCount: 1, missedCount: 1 });
  });

  it('records a judgement answer (null) as practice without moving box or due date', () => {
    const before = state({ box: 2, due: '2026-11-04', lastPractisedOn: '2026-11-01' });
    const next = applyResult(before, null, '2026-11-03', '2026-11-03T08:00:00.000Z');
    expect(next).toEqual({ ...before, lastPractisedOn: '2026-11-03', updatedAt: '2026-11-03T08:00:00.000Z' });
    const fresh = applyResult(state(), null, '2026-11-01', AT);
    expect(fresh.box).toBe(0);
    expect(isDue(fresh, '2026-12-01')).toBe(false);
  });

  it('never moves the last-practised day backwards', () => {
    const next = applyResult(state({ box: 1, lastPractisedOn: '2026-11-05' }), null, '2026-11-02', AT);
    expect(next.lastPractisedOn).toBe('2026-11-05');
  });

  it('clears the seeded mark on the first answer, and does not change its input', () => {
    const seeded = { ...state({ box: 1 }), seeded: true as const };
    const next = applyResult(seeded, true, '2026-11-01', AT);
    expect(next.seeded).toBeUndefined();
    expect(seeded.seeded).toBe(true);
  });

  it('crosses month, year and daylight-saving boundaries by whole calendar days', () => {
    expect(applyResult(state({ box: 1, due: '2026-03-28' }), true, '2026-03-28', AT).due).toBe('2026-03-31'); // UK clocks change 29 March
    expect(applyResult(state({ box: 2, due: '2026-10-24' }), true, '2026-10-24', AT).due).toBe('2026-10-31'); // and 25 October
    expect(applyResult(state({ box: 4, due: '2026-12-20' }), true, '2026-12-20', AT).due).toBe('2027-01-19');
    expect(applyResult(state(), false, '2028-02-28', AT).due).toBe('2028-02-29');
  });
});

describe('due and fading', () => {
  it('is due on and after its day, and fading only after it', () => {
    const s = state({ box: 2, due: '2026-11-05' });
    expect([isDue(s, '2026-11-04'), isDue(s, '2026-11-05'), isDue(s, '2026-11-06')]).toEqual([false, true, true]);
    expect([isFading(s, '2026-11-05'), isFading(s, '2026-11-06')]).toEqual([false, true]);
    expect([daysOverdue(s, '2026-11-04'), daysOverdue(s, '2026-11-05'), daysOverdue(s, '2026-11-09')]).toEqual([0, 0, 4]);
  });

  it('never treats a new proverb as due or fading', () => {
    const s = state({ box: 0, due: '2026-01-01' });
    expect(isDue(s, '2026-11-05')).toBe(false);
    expect(isFading(s, '2026-11-05')).toBe(false);
  });
});

describe('masteryLevel', () => {
  it('maps boxes to six display levels', () => {
    expect(([0, 1, 2, 3, 4, 5, 6] as MasteryBox[]).map((box) => masteryLevel({ box }))).toEqual([0, 1, 2, 3, 4, 4, 5]);
    expect(Object.values(MASTERY_LABELS)).toEqual(['New', 'Learning', 'Familiar', 'Growing', 'Strong', 'Mastered']);
  });
});

describe('dueItems', () => {
  const today = '2026-11-10';
  const items = [
    state({ proverbId: 'a', box: 3, due: '2026-11-08' }),
    state({ proverbId: 'b', box: 1, due: '2026-11-08' }),
    state({ proverbId: 'c', box: 2, due: '2026-11-01' }),
    state({ proverbId: 'd', box: 1, due: '2026-11-10' }),
    state({ proverbId: 'e', box: 1, due: '2026-11-11' }), // not yet
    state({ proverbId: 'f', box: 0, due: '2026-10-01' }), // new
    state({ proverbId: 'g', box: 3, due: '2026-11-08' }),
  ];

  it('orders the most overdue first, then the lowest box, then by ID', () => {
    expect(dueItems(items, today).map((s) => s.proverbId)).toEqual(['c', 'b', 'a', 'g', 'd']);
  });

  it('respects a limit', () => {
    expect(dueItems(items, today, 2).map((s) => s.proverbId)).toEqual(['c', 'b']);
    expect(dueItems(items, today, 0)).toEqual([]);
    expect(dueItems([], today, 5)).toEqual([]);
  });

  it('guards odd limits: negative gives none, fractions round down, NaN means no limit', () => {
    expect(dueItems(items, today, -3)).toEqual([]);
    expect(dueItems(items, today, 2.9).map((s) => s.proverbId)).toEqual(['c', 'b']);
    expect(dueItems(items, today, Number.NaN)).toHaveLength(5);
  });
});

describe('attempts', () => {
  it('keeps one per id, oldest first, and only the newest MAX_ATTEMPTS', () => {
    const list = [attempt('b', '2026-11-02T00:00:00.000Z'), attempt('a', '2026-11-01T00:00:00.000Z'), attempt('b', '2026-11-03T00:00:00.000Z')];
    expect(normaliseAttempts(list).map((a) => a.id)).toEqual(['a', 'b']);

    const many = Array.from({ length: MAX_ATTEMPTS + 5 }, (_, i) => attempt(`x${String(i).padStart(5, '0')}`, new Date(Date.UTC(2026, 0, 1) + i * 60_000).toISOString()));
    const kept = normaliseAttempts(many);
    expect(kept).toHaveLength(MAX_ATTEMPTS);
    expect(kept[0]?.id).toBe('x00005');
  });

  it('records an attempt and updates mastery together', () => {
    let record = recordAttempt(emptyLearningRecord(), attempt('1', '2026-11-01T09:00:00.000Z'));
    record = recordAttempt(record, attempt('2', '2026-11-01T09:01:00.000Z', { correct: false, kind: 'complete' }));
    record = recordAttempt(record, attempt('3', '2026-11-01T09:02:00.000Z', { proverbId: 'prov-gone', correct: null, kind: 'apply' }));
    expect(record.attempts.map((a) => a.id)).toEqual(['1', '2', '3']);
    expect(record.mastery['prov-15-1']).toMatchObject({ box: 1, due: '2026-11-02', correctCount: 1, missedCount: 1 });
    expect(record.mastery['prov-gone']).toMatchObject({ box: 0, lastPractisedOn: '2026-11-01', correctCount: 0, missedCount: 0 });
  });

  it('keeps mastery when old attempts are trimmed', () => {
    let record = emptyLearningRecord();
    for (let i = 0; i < MAX_ATTEMPTS + 10; i++) record = recordAttempt(record, attempt(`a${String(i).padStart(5, '0')}`, '2026-11-01T09:00:00.000Z'));
    expect(record.attempts).toHaveLength(MAX_ATTEMPTS);
    expect(record.mastery['prov-15-1']?.correctCount).toBe(MAX_ATTEMPTS + 10);
  });
});

/* ------------------------------------------------------------------ */
/* Seeding                                                             */
/* ------------------------------------------------------------------ */

const journalOn = (proverbId: string, day: string, answers: Partial<JournalEntry['answers']> = { reflect: 'Something I noticed.' }, daily = true): JournalEntry => {
  const proverb = getProverb(proverbId) ?? getProverb('prov-15-1')!;
  const e = createEntry({ proverb, dailyDate: daily ? day : null, writtenOn: day, now: new Date(`${day}T20:00:00Z`), answers });
  return { ...e, proverbId };
};

const scenarioDone = (scenarioId: string, proverbId: string, day: string): ScenarioProgress => ({
  scenarioId,
  proverbId,
  selectedOptionId: 'b',
  viewedOptionIds: ['b'],
  completed: true,
  completedOn: day,
  completedAt: `${day}T08:00:00.000Z`,
  updatedAt: `${day}T08:00:00.000Z`,
  journalPrompted: false,
});

describe('seedDueDate follows the old recall schedule', () => {
  it.each([
    ['2026-11-10', '2026-11-10', '2026-11-13'], // today: 3 days on
    ['2026-11-07', '2026-11-10', '2026-11-10'], // exactly 3 days ago: due today
    ['2026-11-06', '2026-11-10', '2026-11-13'], // 4 days ago: the 7-day return
    ['2026-10-01', '2026-11-10', '2026-11-30'], // 40 days ago: the 60-day return
    ['2025-11-10', '2026-11-10', '2026-11-10'], // exactly 365 days: today
    ['2024-01-01', '2026-11-10', '2026-11-10'], // past the schedule: today
  ])('engaged %s, today %s → due %s', (engaged, today, due) => {
    expect(seedDueDate(engaged, today)).toBe(due);
  });
});

describe('seedMastery', () => {
  const today = '2026-11-10';

  it('gives nothing when there is no data', () => {
    expect(seedMastery({ journal: [], scenarioProgress: [] }, today)).toEqual({});
  });

  it('starts each engaged proverb in box 1, timed from the last engagement, never overdue', () => {
    const seeded = seedMastery(
      {
        journal: [journalOn('prov-15-1', '2026-11-01'), journalOn('prov-15-1', '2026-11-06'), journalOn('prov-3-5-6', '2026-11-07')],
        scenarioProgress: [scenarioDone('sc-x', 'prov-16-18', '2026-11-09')],
      },
      today,
    );
    expect(Object.keys(seeded).sort()).toEqual(['prov-15-1', 'prov-16-18', 'prov-3-5-6']);
    expect(seeded['prov-15-1']).toEqual({
      proverbId: 'prov-15-1',
      box: 1,
      due: '2026-11-13',
      lastPractisedOn: '2026-11-06',
      correctCount: 0,
      missedCount: 0,
      updatedAt: '2026-11-06T20:00:00.000Z',
      seeded: true,
    });
    expect(seeded['prov-3-5-6']?.due).toBe(today);
    expect(seeded['prov-16-18']).toMatchObject({ lastPractisedOn: '2026-11-09', due: '2026-11-12' });
    for (const s of Object.values(seeded)) expect(isFading(s, today)).toBe(false);
  });

  it('ignores empty drafts and scenarios with no proverb', () => {
    const seeded = seedMastery(
      { journal: [journalOn('prov-15-1', '2026-11-01', { reflect: '   ' })], scenarioProgress: [scenarioDone('sc-x', '', '2026-11-09')] },
      today,
    );
    expect(seeded).toEqual({});
  });

  it('takes the later of journal and scenario engagement, and uses the daily date for daily entries', () => {
    const seeded = seedMastery(
      { journal: [journalOn('prov-15-1', '2026-11-02')], scenarioProgress: [scenarioDone('sc-x', 'prov-15-1', '2026-11-08')] },
      today,
    );
    expect(seeded['prov-15-1']?.lastPractisedOn).toBe('2026-11-08');
    const explore = { ...journalOn('prov-15-1', '2026-11-05', undefined, false) };
    expect(seedMastery({ journal: [explore], scenarioProgress: [] }, today)['prov-15-1']?.lastPractisedOn).toBe('2026-11-05');
  });

  it('keeps proverbs that are no longer in the library', () => {
    const seeded = seedMastery({ journal: [journalOn('prov-retired-99', '2026-11-08')], scenarioProgress: [] }, today);
    expect(seeded['prov-retired-99']).toMatchObject({ box: 1, lastPractisedOn: '2026-11-08' });
  });

  it('treats a future date (a wrong clock) as today', () => {
    const seeded = seedMastery({ journal: [journalOn('prov-15-1', '2026-12-25')], scenarioProgress: [] }, today);
    expect(seeded['prov-15-1']).toMatchObject({ lastPractisedOn: today, due: '2026-11-13' });
  });

  it('handles a long history across the whole library', () => {
    const journal: JournalEntry[] = [];
    STUDIES.forEach((study, i) => {
      for (let k = 0; k < 4; k++) journal.push(journalOn(study.id, addDays('2026-01-01', i * 3 + k * 50)));
    });
    const seeded = seedMastery({ journal, scenarioProgress: [] }, today);
    expect(Object.keys(seeded)).toHaveLength(STUDIES.length);
    const perDay = new Map<string, number>();
    for (const s of Object.values(seeded)) {
      expect(s.box).toBe(1);
      expect(s.due >= today).toBe(true);
      perDay.set(s.due, (perDay.get(s.due) ?? 0) + 1);
    }
    expect(Math.max(...perDay.values())).toBeLessThanOrEqual(SEED_DUE_PER_DAY);
  });

  it('spreads proverbs that would all be due on one day, longest-unpractised first', () => {
    // Twelve proverbs last reflected on more than a year ago would all be due today.
    const journal = STUDIES.slice(0, 12).map((study, i) => journalOn(study.id, addDays('2024-01-01', i)));
    const seeded = seedMastery({ journal, scenarioProgress: [] }, today);
    const dues = STUDIES.slice(0, 12).map((study) => seeded[study.id]?.due);
    expect(dues).toEqual([
      ...Array(SEED_DUE_PER_DAY).fill(today),
      ...Array(SEED_DUE_PER_DAY).fill(addDays(today, 1)),
      addDays(today, 2),
      addDays(today, 2),
    ]);
  });
});

describe('merging', () => {
  const real = (updatedAt: string, box: MasteryBox = 3): MasteryState => state({ box, updatedAt });

  it('prefers the newer copy, and real answers over a seed whatever the dates', () => {
    expect(preferMastery(real('2026-11-01T00:00:00Z'), real('2026-11-02T00:00:00Z')).updatedAt).toBe('2026-11-02T00:00:00Z');
    expect(preferMastery(real('2026-11-02T00:00:00Z'), real('2026-11-01T00:00:00Z')).updatedAt).toBe('2026-11-02T00:00:00Z');
    const seed = { ...real('2026-12-01T00:00:00Z', 1), seeded: true as const };
    expect(preferMastery(seed, real('2026-10-01T00:00:00Z'))).not.toBe(seed);
    expect(preferMastery(real('2026-10-01T00:00:00Z'), seed)).not.toBe(seed);
    // A real state still in box 0 (judgement answers only) knows less than a seed.
    const box0 = real('2026-12-02T00:00:00Z', 0);
    expect(preferMastery(box0, seed)).toBe(seed);
    expect(preferMastery(seed, box0)).toBe(seed);
  });

  it('merges mastery by proverb and attempts by id, counting what changes', () => {
    const current = {
      ...emptyLearningRecord(),
      seed: { at: AT, proverbs: 2 },
      attempts: [attempt('1', '2026-11-01T09:00:00.000Z'), attempt('2', '2026-11-02T09:00:00.000Z')],
      mastery: { a: { ...real('2026-11-02T00:00:00Z'), proverbId: 'a' }, b: { ...real('2026-11-05T00:00:00Z'), proverbId: 'b' } },
    };
    const incoming = {
      attempts: [attempt('2', '2026-11-02T09:00:00.000Z'), attempt('0', '2026-10-30T09:00:00.000Z')],
      mastery: {
        a: { ...real('2026-11-04T00:00:00Z', 5), proverbId: 'a' },
        b: { ...real('2026-11-01T00:00:00Z', 6), proverbId: 'b' },
        c: { ...real('2026-11-01T00:00:00Z', 2), proverbId: 'c' },
      },
    };
    const { record, masteryAdded, masteryUpdated, attemptsAdded } = mergeLearning(current, incoming);
    expect(record.attempts.map((a) => a.id)).toEqual(['0', '1', '2']);
    expect(record.mastery.a?.box).toBe(5);
    expect(record.mastery.b?.box).toBe(3);
    expect(record.mastery.c?.box).toBe(2);
    expect(record.seed).toEqual({ at: AT, proverbs: 2 });
    expect([masteryAdded, masteryUpdated, attemptsAdded]).toEqual([1, 1, 1]);
  });

  it('changes nothing when merging a record into itself', () => {
    const record = recordAttempt(emptyLearningRecord(), attempt('1', AT));
    const merged = mergeLearning(record, record);
    expect(merged.record).toEqual(record);
    expect([merged.masteryAdded, merged.masteryUpdated, merged.attemptsAdded]).toEqual([0, 0, 0]);
  });
});
