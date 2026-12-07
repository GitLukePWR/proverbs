import { describe, expect, it } from 'vitest';
import { addDays } from './dates';
import {
  combinedDailyXp,
  computeStreak,
  creditReflections,
  EXERCISE_XP_PER_DAY,
  DAILY_GOAL_XP,
  DAILY_GOALS,
  defaultGoalFor,
  derivedDailyXp,
  emptyHabitRecord,
  FREE_MAX_FREEZES,
  goalProgress,
  type HabitRecord,
  habitSummary,
  isDailyGoal,
  LEVELS,
  levelFor,
  maxStreakFreezes,
  mergeDailyXp,
  mergeHabit,
  PRACTICE_DAYS_PER_FREEZE,
  practiceDaysOf,
  PREMIUM_MAX_FREEZES,
  reconcileHabit,
  type StreakLedger,
  totalXp,
  welcomeBackFor,
  XP,
  XP_PER_LEVEL_AFTER_TOP,
  xpForAttempt,
  xpForAttempts,
  xpForEntry,
  type XpSources,
} from './habit';
import { currentStreak } from './streak';
import type { DateKey, JournalEntry, ScenarioProgress } from './types';

const TODAY = '2026-12-07';
const NO_LEDGER: StreakLedger = { frozenDays: [], settledThrough: null };

/** `n` consecutive days ending on `last`. */
const run = (last: DateKey, n: number): DateKey[] => Array.from({ length: n }, (_, i) => addDays(last, i - n + 1));

function entry(writtenOn: DateKey, answers: Partial<JournalEntry['answers']> = { reflect: 'something' }, notes = ''): JournalEntry {
  return {
    id: `je_${writtenOn}_${Object.keys(answers).join('')}`,
    proverbId: 'prov-15-1',
    proverbReference: 'Proverbs 15:1',
    snapshot: { text: 't', translationId: 'web', prompts: { understand: 'u', reflect: 'r', act: 'a' } },
    dailyDate: writtenOn,
    writtenOn,
    createdAt: `${writtenOn}T09:00:00.000Z`,
    updatedAt: `${writtenOn}T09:00:00.000Z`,
    answers: { understand: '', reflect: '', act: '', ...answers },
    notes,
  };
}

function scenario(completedOn: DateKey, id = 'sc-a'): ScenarioProgress {
  return {
    scenarioId: id,
    proverbId: 'prov-3-5-6',
    selectedOptionId: 'a',
    viewedOptionIds: ['a'],
    completed: true,
    completedOn,
    completedAt: `${completedOn}T10:00:00.000Z`,
    updatedAt: `${completedOn}T10:00:00.000Z`,
    journalPrompted: false,
  };
}

const attempt = (dateKey: DateKey, correct: boolean | null = true) => ({ dateKey, correct });

/** Sources giving exactly this XP per day: 5 per scenario, the rest from exercises. */
function fromDaily(daily: Record<DateKey, number>): XpSources {
  const attempts: { dateKey: DateKey; correct: boolean | null }[] = [];
  const scenarioProgress: ScenarioProgress[] = [];
  for (const [day, xp] of Object.entries(daily)) {
    for (let i = 0; i < Math.floor(xp / 5); i++) scenarioProgress.push(scenario(day, `sc-${day}-${i}`));
    let rest = xp % 5;
    if (rest % 2 === 1) {
      attempts.push(attempt(day, false));
      rest -= 1;
    }
    for (let i = 0; i < rest / 2; i++) attempts.push(attempt(day));
  }
  return { attempts, journal: [], scenarioProgress };
}

describe('XP', () => {
  it('gives 2 for an exercise answered, 1 for a miss and 2 for a judgement item', () => {
    expect(xpForAttempt({ correct: true })).toBe(XP.exercise);
    expect(xpForAttempt({ correct: false })).toBe(XP.exerciseMissed);
    expect(xpForAttempt({ correct: null })).toBe(XP.exercise);
    expect(XP).toEqual({ exercise: 2, exerciseMissed: 1, reflectionAnswer: 5, scenario: 5 });
  });

  it('adds up a lesson’s attempts (the hook for a lesson-complete screen)', () => {
    expect(xpForAttempts([])).toBe(0);
    expect(xpForAttempts([{ correct: true }, { correct: false }, { correct: null }, { correct: true }])).toBe(7);
  });

  it('gives 5 per reflection question answered, 5 for notes alone, and nothing for an empty entry', () => {
    expect(xpForEntry(entry(TODAY, {}))).toBe(0);
    expect(xpForEntry(entry(TODAY, { reflect: '   ' }))).toBe(0);
    expect(xpForEntry(entry(TODAY, { reflect: 'x' }))).toBe(5);
    expect(xpForEntry(entry(TODAY, { understand: 'x', reflect: 'y', act: 'z' }))).toBe(15);
    expect(xpForEntry(entry(TODAY, { understand: 'x' }, 'notes too'))).toBe(5);
    expect(xpForEntry(entry(TODAY, {}, 'only notes'))).toBe(5);
  });

  it('derives exercise and scenario XP per day (reflections are credited separately)', () => {
    const daily = derivedDailyXp({
      attempts: [attempt('2026-12-05'), attempt('2026-12-05', false), attempt('2026-12-06', null)],
      scenarioProgress: [scenario('2026-12-06'), { ...scenario('2026-12-03', 'sc-b'), completed: false }],
    });
    expect(daily).toEqual({ '2026-12-05': 3, '2026-12-06': 2 + 5 });
  });

  it('caps exercise XP per day, so repeating items can’t pile up XP, but a whole lesson and a review still count in full', () => {
    expect(EXERCISE_XP_PER_DAY).toBe(40);
    const lessonAndReview = Array.from({ length: 8 + 12 }, () => attempt(TODAY));
    expect(derivedDailyXp({ attempts: lessonAndReview, scenarioProgress: [] })[TODAY]).toBe(40);
    const farmed = Array.from({ length: 2000 }, () => attempt(TODAY));
    expect(derivedDailyXp({ attempts: farmed, scenarioProgress: [scenario(TODAY)] })[TODAY]).toBe(40 + 5);
    // A full lesson of 8 items, all right, earns all 16.
    expect(derivedDailyXp({ attempts: lessonAndReview.slice(0, 8), scenarioProgress: [] })[TODAY]).toBe(16);
    // The cap is per day.
    expect(derivedDailyXp({ attempts: [...farmed.slice(0, 30), ...Array.from({ length: 30 }, () => attempt('2026-12-06'))], scenarioProgress: [] })).toEqual({ [TODAY]: 40, '2026-12-06': 40 });
  });

  it('ignores attempts with an invalid day', () => {
    expect(derivedDailyXp({ attempts: [attempt('not-a-day')], scenarioProgress: [] })).toEqual({});
  });

  describe('reflection credit', () => {
    const none = { reflectionXp: {}, entryXp: {} };
    const edited = (e: JournalEntry, at: string, answers: Partial<JournalEntry['answers']>): JournalEntry => ({ ...e, updatedAt: at, answers: { ...e.answers, ...answers } });

    it('credits a new entry in full on the day it was written, not the day it was for', () => {
      const late = { ...entry('2026-12-06'), dailyDate: '2026-12-01' };
      expect(creditReflections(none, [late])).toEqual({ reflectionXp: { '2026-12-06': 5 }, entryXp: { [late.id]: 5 } });
    });

    it('credits a later increase on the day of the edit, so an old day can’t be filled in afterwards', () => {
      const e = entry('2026-12-01', { reflect: 'x' });
      const first = creditReflections(none, [e]);
      const later = edited(e, '2026-12-07T10:00:00', { understand: 'y', act: 'z' });
      expect(creditReflections(first, [later])).toEqual({ reflectionXp: { '2026-12-01': 5, '2026-12-07': 10 }, entryXp: { [e.id]: 15 } });
    });

    it('never credits an entry more than its own maximum, however often it is edited', () => {
      const e = entry(TODAY, { understand: 'a', reflect: 'b', act: 'c' });
      let credit = creditReflections(none, [e]);
      for (let i = 0; i < 5; i++) {
        credit = creditReflections(credit, [edited(e, `${TODAY}T1${i}:00:00`, { act: '' })]);
        credit = creditReflections(credit, [edited(e, `${TODAY}T1${i}:30:00`, { act: 'again' })]);
      }
      expect(credit.reflectionXp).toEqual({ [TODAY]: 15 });
      expect(credit.entryXp).toEqual({ [e.id]: 15 });
    });

    it('keeps credit for a deleted entry, skips empty ones, and returns the same object when nothing changes', () => {
      const credit = creditReflections(none, [entry(TODAY, { reflect: 'x' }), entry('2026-12-05', {})]);
      expect(credit.reflectionXp).toEqual({ [TODAY]: 5 });
      expect(creditReflections(credit, [])).toBe(credit);
    });

    it('combines with exercise XP per day', () => {
      expect(combinedDailyXp({ dailyXp: { [TODAY]: 4, '2026-12-05': 2 }, reflectionXp: { [TODAY]: 10 } })).toEqual({ [TODAY]: 14, '2026-12-05': 2 });
    });
  });

  it('merges stored and derived XP by keeping the higher value for each day, so XP never shrinks', () => {
    const stored = { '2026-12-01': 10, '2026-12-02': 5 };
    expect(mergeDailyXp(stored, {})).toBe(stored);
    expect(mergeDailyXp(stored, { '2026-12-01': 4 })).toBe(stored);
    expect(mergeDailyXp(stored, { '2026-12-01': 12, '2026-12-03': 2 })).toEqual({ '2026-12-01': 12, '2026-12-02': 5, '2026-12-03': 2 });
    expect(stored).toEqual({ '2026-12-01': 10, '2026-12-02': 5 }); // not mutated
  });

  it('totals XP and lists practice days in order', () => {
    expect(totalXp({})).toBe(0);
    expect(totalXp({ '2026-12-02': 5, '2026-12-01': 10 })).toBe(15);
    expect(practiceDaysOf({ '2026-12-02': 5, '2026-11-30': 1, '2026-12-01': 0 })).toEqual(['2026-11-30', '2026-12-02']);
  });
});

describe('levels', () => {
  it('starts at level 1, Newcomer', () => {
    expect(levelFor(0)).toMatchObject({ level: 1, name: 'Newcomer', from: 0, next: 30, nextName: 'Listener', toNext: 30, fraction: 0 });
  });

  it('moves up exactly at each threshold', () => {
    LEVELS.forEach(({ name, from }, i) => {
      expect(levelFor(from)).toMatchObject({ level: i + 1, name });
      if (from > 0) expect(levelFor(from - 1).level).toBe(i);
    });
  });

  it('has widening steps and calm, unique names', () => {
    const steps = LEVELS.slice(1).map((l, i) => l.from - LEVELS[i]!.from);
    for (let i = 1; i < steps.length; i++) expect(steps[i]!).toBeGreaterThanOrEqual(steps[i - 1]!);
    expect(new Set(LEVELS.map((l) => l.name)).size).toBe(LEVELS.length);
    expect(LEVELS.at(-1)?.name).toBe('Lifelong learner');
  });

  it('reports progress through the level', () => {
    expect(levelFor(55)).toMatchObject({ level: 2, toNext: 25, fraction: 0.5 });
  });

  it('keeps counting levels after the last name', () => {
    const top = LEVELS.at(-1)!;
    expect(levelFor(top.from)).toMatchObject({ level: LEVELS.length, nextName: 'Lifelong learner', next: top.from + XP_PER_LEVEL_AFTER_TOP });
    expect(levelFor(top.from + XP_PER_LEVEL_AFTER_TOP)).toMatchObject({ level: LEVELS.length + 1, name: 'Lifelong learner' });
    expect(levelFor(top.from + 3 * XP_PER_LEVEL_AFTER_TOP + 1).level).toBe(LEVELS.length + 3);
  });

  it('treats nonsense totals as zero', () => {
    expect(levelFor(-5).level).toBe(1);
    expect(levelFor(Number.NaN).level).toBe(1);
  });
});

describe('daily goal', () => {
  it('offers three goals in XP', () => {
    expect(DAILY_GOALS).toEqual(['gentle', 'steady', 'full']);
    expect(DAILY_GOAL_XP).toEqual({ gentle: 10, steady: 20, full: 30 });
    expect(isDailyGoal('steady')).toBe(true);
    expect(isDailyGoal('huge')).toBe(false);
  });

  it('suggests a goal that fits the daily time', () => {
    expect(defaultGoalFor('quick')).toBe('gentle');
    expect(defaultGoalFor('standard')).toBe('steady');
    expect(defaultGoalFor('deep')).toBe('full');
  });

  it('measures progress, never more than full', () => {
    expect(goalProgress(0, 'steady')).toEqual({ xp: 0, target: 20, fraction: 0, met: false, remaining: 20 });
    expect(goalProgress(15, 'steady')).toEqual({ xp: 15, target: 20, fraction: 0.75, met: false, remaining: 5 });
    expect(goalProgress(20, 'steady')).toMatchObject({ met: true, remaining: 0, fraction: 1 });
    expect(goalProgress(45, 'gentle')).toMatchObject({ xp: 45, met: true, fraction: 1 });
  });
});

describe('streak freezes: the limit', () => {
  it('is 1 for free and 3 for premium, behind one function', () => {
    expect(maxStreakFreezes(false)).toBe(FREE_MAX_FREEZES);
    expect(maxStreakFreezes(true)).toBe(PREMIUM_MAX_FREEZES);
    expect([FREE_MAX_FREEZES, PREMIUM_MAX_FREEZES, PRACTICE_DAYS_PER_FREEZE]).toEqual([1, 3, 7]);
  });
});

describe('computeStreak', () => {
  it('is empty with no practice', () => {
    const s = computeStreak([], NO_LEDGER, TODAY, 1);
    expect(s).toMatchObject({ streak: 0, practisedToday: false, freezesHeld: 0, nextFreezeIn: 7, practiceDayCount: 0, previousPracticeDay: null, newlyFrozen: [], settledThrough: null });
  });

  it('counts days in a row ending today', () => {
    expect(computeStreak(run(TODAY, 3), NO_LEDGER, TODAY, 1)).toMatchObject({ streak: 3, practisedToday: true, previousPracticeDay: '2026-12-06' });
  });

  it('keeps a run ending yesterday: today is still open', () => {
    expect(computeStreak(run('2026-12-06', 4), NO_LEDGER, TODAY, 1)).toMatchObject({ streak: 4, practisedToday: false, newlyFrozen: [] });
  });

  it('ends a run after a missed day with no freeze held', () => {
    const s = computeStreak(run('2026-12-05', 3), NO_LEDGER, TODAY, 1);
    expect(s).toMatchObject({ streak: 0, freezesHeld: 0, newlyFrozen: [] });
    // A missed day in the past, then practice again: the new run counts from there.
    expect(computeStreak(['2026-12-01', '2026-12-02', '2026-12-04', TODAY], NO_LEDGER, TODAY, 1).streak).toBe(1);
  });

  it('earns a freeze every 7 practice days, and none for 6', () => {
    expect(computeStreak(run(TODAY, 6), NO_LEDGER, TODAY, 1)).toMatchObject({ freezesHeld: 0, nextFreezeIn: 1 });
    expect(computeStreak(run(TODAY, 7), NO_LEDGER, TODAY, 1)).toMatchObject({ freezesHeld: 1, nextFreezeIn: null });
  });

  it('counts practice days over all time, not only in a row', () => {
    const days = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-10', '2026-11-11', '2026-11-20', '2026-11-21'];
    expect(computeStreak(days, NO_LEDGER, TODAY, 1)).toMatchObject({ practiceDayCount: 7, freezesHeld: 1 });
  });

  it('uses a held freeze for a missed day, and the run carries on', () => {
    const days = [...run('2026-12-05', 7), TODAY]; // missed 6 December
    const s = computeStreak(days, NO_LEDGER, TODAY, 1);
    expect(s).toMatchObject({ streak: 8, freezesHeld: 0, newlyFrozen: ['2026-12-06'], frozenInRun: ['2026-12-06'] });
  });

  it('uses a freeze for yesterday even before today’s practice (open gap)', () => {
    const s = computeStreak(run('2026-12-05', 7), NO_LEDGER, TODAY, 1);
    expect(s).toMatchObject({ streak: 7, freezesHeld: 0, newlyFrozen: ['2026-12-06'], settledThrough: '2026-12-06' });
  });

  it('keeps the freeze (and ends the run) when it cannot cover the whole gap', () => {
    const s = computeStreak([...run('2026-12-04', 7), TODAY], NO_LEDGER, TODAY, 1); // missed 5 and 6
    expect(s).toMatchObject({ streak: 1, freezesHeld: 1, newlyFrozen: [] });
  });

  it('caps freezes held at the limit; extra ones earned at the cap are not banked', () => {
    // 21 practice days in a row: three earned, but only one held on the free limit.
    expect(computeStreak(run(TODAY, 21), NO_LEDGER, TODAY, 1).freezesHeld).toBe(1);
    expect(computeStreak(run(TODAY, 21), NO_LEDGER, TODAY, 3).freezesHeld).toBe(3);
    expect(computeStreak(run(TODAY, 35), NO_LEDGER, TODAY, 3)).toMatchObject({ freezesHeld: 3, nextFreezeIn: null });
    expect(computeStreak(run(TODAY, 35), NO_LEDGER, TODAY, 0)).toMatchObject({ freezesHeld: 0, nextFreezeIn: null });
  });

  it('with several freezes held, covers a gap of several days', () => {
    const days = [...run('2026-12-03', 21), TODAY]; // missed 4, 5 and 6
    expect(computeStreak(days, NO_LEDGER, TODAY, 3)).toMatchObject({ streak: 22, freezesHeld: 0, newlyFrozen: ['2026-12-04', '2026-12-05', '2026-12-06'] });
    expect(computeStreak(days, NO_LEDGER, TODAY, 1)).toMatchObject({ streak: 1, freezesHeld: 1 });
  });

  it('covers separate gaps one after another while freezes last', () => {
    // 12–25 Nov, 27 Nov–1 Dec, 3–7 Dec: missed 26 Nov and 2 Dec.
    const days = [...run('2026-11-25', 14), ...run('2026-12-01', 5), ...run(TODAY, 5)];
    expect(computeStreak(days, NO_LEDGER, TODAY, 3)).toMatchObject({ streak: 24, newlyFrozen: ['2026-11-26', '2026-12-02'], freezesHeld: 1 });
    // On the free limit only one was held for the first gap; the second ends the run.
    expect(computeStreak(days, NO_LEDGER, TODAY, 1)).toMatchObject({ streak: 5, newlyFrozen: ['2026-11-26'], frozenInRun: [], freezesHeld: 1 });
  });

  it('honours stored frozen days, whatever the limit is now (no loss on a lower limit)', () => {
    const days = [...run('2026-12-03', 21), TODAY];
    const ledger: StreakLedger = { frozenDays: ['2026-12-04', '2026-12-05', '2026-12-06'], settledThrough: '2026-12-06' };
    // Decided at 3 freezes; read now with a limit of 1: the run still stands.
    expect(computeStreak(days, ledger, TODAY, 1)).toMatchObject({ streak: 22, freezesHeld: 0, newlyFrozen: [], frozenInRun: ledger.frozenDays });
  });

  it('never rewrites settled days: a missed settled day stays missed, even with a higher limit later', () => {
    const days = [...run('2026-12-03', 21), TODAY];
    const settled: StreakLedger = { frozenDays: [], settledThrough: '2026-12-06' };
    expect(computeStreak(days, settled, TODAY, 3)).toMatchObject({ streak: 1, newlyFrozen: [] });
  });

  it('a stored freeze and a new one together cover a longer gap', () => {
    // 6 Dec covered yesterday; today is the 8th and the 7th was missed too.
    const days = run('2026-12-05', 21);
    const ledger: StreakLedger = { frozenDays: ['2026-12-06'], settledThrough: '2026-12-06' };
    expect(computeStreak(days, ledger, '2026-12-08', 3)).toMatchObject({ streak: 21, newlyFrozen: ['2026-12-07'], frozenInRun: ['2026-12-06', '2026-12-07'], freezesHeld: 1 });
    // With the free limit nothing covers the 7th, so the run ends and the stored freeze is given back.
    expect(computeStreak(days, ledger, '2026-12-08', 1)).toMatchObject({ streak: 0, newlyFrozen: [], freezesHeld: 1 });
  });

  it('ignores practice days after today (a clock that was wrong)', () => {
    expect(computeStreak([TODAY, '2026-12-09'], NO_LEDGER, TODAY, 1)).toMatchObject({ streak: 1, practiceDayCount: 1 });
  });

  it('ignores duplicates and invalid days', () => {
    expect(computeStreak([TODAY, TODAY, 'nope', '2026-02-30', '2026-12-06'], NO_LEDGER, TODAY, 1)).toMatchObject({ streak: 2, practiceDayCount: 2 });
  });

  it('moves the settled day on to yesterday, never back', () => {
    expect(computeStreak([TODAY], NO_LEDGER, TODAY, 1).settledThrough).toBe('2026-12-06');
    expect(computeStreak([TODAY], { frozenDays: [], settledThrough: '2026-12-10' }, TODAY, 1).settledThrough).toBe('2026-12-10');
  });

  it('counts calendar days across daylight-saving changes (UK clocks go back on 25 October, forward on 29 March)', () => {
    expect(computeStreak(run('2026-10-27', 5), NO_LEDGER, '2026-10-27', 1).streak).toBe(5); // 23–27 Oct
    expect(computeStreak(run('2026-03-31', 5), NO_LEDGER, '2026-03-31', 1).streak).toBe(5); // 27–31 Mar
    const overMarch = [...run('2026-03-28', 7), '2026-03-30'];
    expect(computeStreak(overMarch, NO_LEDGER, '2026-03-30', 1)).toMatchObject({ streak: 8, newlyFrozen: ['2026-03-29'] });
  });

  it('works across month and year boundaries', () => {
    expect(computeStreak(run('2027-01-02', 5), NO_LEDGER, '2027-01-02', 1).streak).toBe(5);
    expect(computeStreak(run('2028-03-01', 3), NO_LEDGER, '2028-03-01', 1).streak).toBe(3); // 28 Feb, 29 Feb (leap), 1 Mar
  });

  it('for existing users, is never shorter than the original reflection streak', () => {
    const histories: DateKey[][] = [
      [],
      run(TODAY, 1),
      run('2026-12-06', 9),
      [...run('2026-11-20', 10), ...run(TODAY, 4)],
      [...run('2026-11-01', 3), '2026-11-05', ...run('2026-12-06', 2)],
      ['2026-10-01', '2026-10-03', '2026-10-05', TODAY],
    ];
    for (const days of histories) {
      for (const cap of [0, 1, 3]) expect(computeStreak(days, NO_LEDGER, TODAY, cap).streak).toBeGreaterThanOrEqual(currentStreak(days, TODAY));
    }
  });

  it('for existing users, freezes earned in their history cover old gaps on upgrade', () => {
    const days = [...run('2026-11-29', 8), ...run(TODAY, 7)]; // missed 30 November
    expect(currentStreak(days, TODAY)).toBe(7);
    expect(computeStreak(days, NO_LEDGER, TODAY, 1)).toMatchObject({ streak: 15, newlyFrozen: ['2026-11-30'] });
  });
});

describe('reconcileHabit', () => {
  it('returns the same record when nothing changed', () => {
    const record = emptyHabitRecord();
    expect(reconcileHabit(record, fromDaily({}), TODAY, 1)).toBe(record);
    const settled: HabitRecord = { ...record, dailyXp: { [TODAY]: 5 }, settledThrough: '2026-12-06' };
    expect(reconcileHabit(settled, fromDaily({ [TODAY]: 5 }), TODAY, 1)).toBe(settled);
  });

  it('stores new XP, the settled day, and freezes just used', () => {
    const daily = Object.fromEntries(run('2026-12-05', 7).map((d) => [d, 5]));
    const next = reconcileHabit(emptyHabitRecord(), fromDaily(daily), TODAY, 1);
    expect(next).toEqual({ ...emptyHabitRecord(), dailyXp: daily, frozenDays: ['2026-12-06'], settledThrough: '2026-12-06' });
    // Reconciling again changes nothing.
    expect(reconcileHabit(next, fromDaily(daily), TODAY, 1)).toBe(next);
  });

  it('credits reflections and keeps them when the entry is deleted', () => {
    const e = entry(TODAY, { understand: 'a', reflect: 'b' });
    const next = reconcileHabit(emptyHabitRecord(), { attempts: [], journal: [e], scenarioProgress: [] }, TODAY, 1);
    expect(next).toMatchObject({ reflectionXp: { [TODAY]: 10 }, entryXp: { [e.id]: 10 } });
    expect(reconcileHabit(next, fromDaily({}), TODAY, 1)).toBe(next);
  });

  it('keeps XP when its source disappears (old attempts trimmed, progress cleared)', () => {
    const next = reconcileHabit(emptyHabitRecord(), fromDaily({ [TODAY]: 15, '2026-12-06': 10 }), TODAY, 1);
    const after = reconcileHabit(next, fromDaily({}), TODAY, 1);
    expect(after).toBe(next);
    expect(computeStreak(practiceDaysOf(combinedDailyXp(after)), after, TODAY, 1).streak).toBe(2);
  });

  it('leaves the welcome-back day alone', () => {
    const record = { ...emptyHabitRecord(), welcomeBackSeenOn: '2026-12-01' };
    expect(reconcileHabit(record, fromDaily({ [TODAY]: 5 }), TODAY, 1).welcomeBackSeenOn).toBe('2026-12-01');
  });

  it('gives back a freeze stored mid-gap when the gap grows too long to cover', () => {
    // Practice on days 1–7, the app opened (no practice) on day 9, practice again on day 10.
    const week = run('2026-12-07', 7); // 1–7 December
    const day9 = '2026-12-09';
    const day10 = '2026-12-10';
    const opened = reconcileHabit(emptyHabitRecord(), fromDaily(Object.fromEntries(week.map((d) => [d, 5]))), day9, 1);
    expect(opened.frozenDays).toEqual(['2026-12-08']);
    expect(computeStreak(practiceDaysOf(combinedDailyXp(opened)), opened, day9, 1)).toMatchObject({ streak: 7, freezesHeld: 0 });

    const back = reconcileHabit(opened, fromDaily(Object.fromEntries([...week, day10].map((d) => [d, 5]))), day10, 1);
    expect(computeStreak(practiceDaysOf(combinedDailyXp(back)), back, day10, 1)).toMatchObject({ streak: 1, freezesHeld: 1 });
    // The same on later days: the refund holds.
    expect(computeStreak(practiceDaysOf(combinedDailyXp(back)), back, '2026-12-11', 1)).toMatchObject({ streak: 1, freezesHeld: 1 });
  });
});

describe('mergeHabit (restore)', () => {
  const here: HabitRecord = { ...emptyHabitRecord(), dailyXp: { '2026-12-01': 10, '2026-12-02': 5 }, frozenDays: ['2026-11-20'], settledThrough: '2026-12-06', welcomeBackSeenOn: TODAY };
  const incoming = (r: Partial<HabitRecord>) => ({ ...emptyHabitRecord(), ...r });

  it('keeps the higher XP per day and per entry, every covered day, and the later settled day', () => {
    const { record, daysAdded } = mergeHabit(
      here,
      incoming({ dailyXp: { '2026-12-01': 4, '2026-12-02': 9, '2026-11-01': 3 }, reflectionXp: { '2026-11-05': 5 }, entryXp: { je_x: 5 }, frozenDays: ['2026-11-02'], settledThrough: '2026-11-30' }),
    );
    expect(record.dailyXp).toEqual({ '2026-11-01': 3, '2026-12-01': 10, '2026-12-02': 9 });
    expect(record.reflectionXp).toEqual({ '2026-11-05': 5 });
    expect(record.entryXp).toEqual({ je_x: 5 });
    expect(record.frozenDays).toEqual(['2026-11-02', '2026-11-20']);
    expect(record.settledThrough).toBe('2026-12-06'); // an older backup never reopens decided days
    expect(record.welcomeBackSeenOn).toBe(TODAY);
    expect(daysAdded).toBe(3);
  });

  it('moves the settled day on when the backup’s is later', () => {
    expect(mergeHabit(here, incoming({ settledThrough: '2026-12-07' })).record.settledThrough).toBe('2026-12-07');
  });

  it('returns this record unchanged for a backup that adds nothing', () => {
    expect(mergeHabit(here, incoming({ dailyXp: { '2026-12-01': 10 }, frozenDays: ['2026-11-20'], settledThrough: '2026-12-01' }))).toEqual({ record: here, daysAdded: 0 });
    expect(mergeHabit(here, incoming({})).record).toBe(here);
  });

  it('takes the other settled day when one side has none', () => {
    expect(mergeHabit(emptyHabitRecord(), incoming({ settledThrough: '2026-12-01' })).record.settledThrough).toBe('2026-12-01');
  });
});

describe('habitSummary', () => {
  it('combines stored and derived XP into today’s goal, total, level and streak', () => {
    const record: HabitRecord = { ...emptyHabitRecord(), dailyXp: { '2026-12-06': 100 } };
    const s = habitSummary({ record, sources: fromDaily({ [TODAY]: 12, '2026-12-06': 40 }), today: TODAY, maxFreezes: 1, goal: 'steady' });
    expect(s).toMatchObject({ totalXp: 112, todayXp: 12, maxFreezes: 1, goal: { xp: 12, target: 20, met: false }, level: { level: 3, name: 'Seeker' }, streak: { streak: 2 } });
  });

  it('includes freezes just used in the covered days', () => {
    const daily = Object.fromEntries(run('2026-12-05', 7).map((d) => [d, 5]));
    const s = habitSummary({ record: emptyHabitRecord(), sources: fromDaily(daily), today: TODAY, maxFreezes: 3, goal: 'gentle' });
    expect([...s.frozenDays]).toEqual(['2026-12-06']);
    expect(s.maxFreezes).toBe(3);
  });
});

describe('welcomeBackFor', () => {
  const summary = (days: DateKey[], ledger: StreakLedger = NO_LEDGER, cap = 1, today = TODAY) => {
    const daily = Object.fromEntries(days.map((d) => [d, 5]));
    return habitSummary({ record: { ...emptyHabitRecord(), ...ledger, frozenDays: [...ledger.frozenDays] }, sources: fromDaily(daily), today, maxFreezes: cap, goal: 'steady' });
  };

  it('is not shown to someone who has never practised', () => {
    expect(welcomeBackFor(summary([]), TODAY, null)).toBeNull();
  });

  it('is not shown after practice yesterday, or once today has practice', () => {
    expect(welcomeBackFor(summary(['2026-12-06']), TODAY, null)).toBeNull();
    expect(welcomeBackFor(summary(['2026-12-01', TODAY]), TODAY, null)).toBeNull();
  });

  it('greets after a missed day, without a streak kept when no freeze covered it', () => {
    expect(welcomeBackFor(summary(['2026-12-05']), TODAY, null)).toEqual({ daysAway: 1, coveredDays: [], streakKept: false, streak: 0 });
    expect(welcomeBackFor(summary(['2026-11-01']), TODAY, null)?.daysAway).toBe(35);
  });

  it('says the streak carried on when freezes covered every missed day', () => {
    expect(welcomeBackFor(summary(run('2026-12-05', 7)), TODAY, null)).toEqual({ daysAway: 1, coveredDays: ['2026-12-06'], streakKept: true, streak: 7 });
    expect(welcomeBackFor(summary(run('2026-12-03', 21), NO_LEDGER, 3), TODAY, null)).toMatchObject({ daysAway: 3, streakKept: true, coveredDays: ['2026-12-04', '2026-12-05', '2026-12-06'] });
  });

  it('counts freezes stored on an earlier visit, and does not claim a kept streak when only some days are covered', () => {
    const days = run('2026-12-05', 21);
    const ledger: StreakLedger = { frozenDays: ['2026-12-06'], settledThrough: '2026-12-06' };
    expect(welcomeBackFor(summary(days, ledger, 1, '2026-12-08'), '2026-12-08', null)).toEqual({ daysAway: 2, coveredDays: [], streakKept: false, streak: 0 });
    expect(welcomeBackFor(summary(days, ledger, 3, '2026-12-08'), '2026-12-08', null)).toMatchObject({ daysAway: 2, streakKept: true, streak: 21 });
  });

  it('appears once a day', () => {
    expect(welcomeBackFor(summary(['2026-12-05']), TODAY, TODAY)).toBeNull();
    expect(welcomeBackFor(summary(['2026-12-05']), TODAY, '2026-12-06')).not.toBeNull();
  });
});
