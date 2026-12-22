import { describe, expect, it } from 'vitest';
import { JOURNEYS } from '../content/journeys';
import { STUDIES } from '../content/studies';
import { listScenarios } from '../content/scenarioLibrary';
import { createMemoryStore } from '../storage/kv';
import { createHabitStore } from '../storage/habitStore';
import { type HabitRecord, emptyHabitRecord, habitSummary, headStartFor, levelFor, levelStart, levelStep, mergeHabit, oldLevelFor, reconcileHabit, totalXp, combinedDailyXp, type XpSources } from './habit';
import { ACHIEVEMENTS, ITEMS, LAST_REWARD_LEVEL, LEVEL_NAMES, OLD_CURVE, REFLECTION_XP_PER_DAY } from './progression';
import type { JournalEntry } from './types';

const nothing: XpSources = { attempts: [], journal: [], scenarioProgress: [] };
const TODAY = '2027-01-20';

/** A record saved before the head start existed, holding this much XP. */
const before = (xp: number): HabitRecord => ({ ...emptyHabitRecord(), dailyXp: xp ? { '2026-12-01': xp } : {}, headStart: null });
const levelOf = (record: HabitRecord) => habitSummary({ record, sources: nothing, today: TODAY, maxFreezes: 1, goal: 'steady' }).level;

describe('the level curve', () => {
  it('keeps the first five levels where they were, then takes more than it used to at every step', () => {
    for (let level = 1; level <= 5; level++) expect(levelStart(level)).toBe(OLD_CURVE.starts[level - 1]);
    for (let level = 5; level <= 60; level++) {
      const old = level < OLD_CURVE.starts.length ? OLD_CURVE.starts[level]! - OLD_CURVE.starts[level - 1]! : OLD_CURVE.after;
      expect(levelStep(level)).toBeGreaterThan(old);
      expect(levelStep(level + 1)).toBeGreaterThanOrEqual(levelStep(level));
    }
  });

  it('starts levels at the published totals', () => {
    expect([6, 8, 10, 12, 13, 15, 20, 25, 30, 40].map(levelStart)).toEqual([500, 1210, 2280, 3710, 4560, 6530, 13030, 21780, 31780, 51780]);
  });

  it('moves up exactly at each boundary, one XP below and not at it, with no top level', () => {
    for (let level = 2; level <= 120; level++) {
      const from = levelStart(level);
      expect(levelFor(from - 1).level).toBe(level - 1);
      expect(levelFor(from - 1).toNext).toBe(1);
      expect(levelFor(from)).toMatchObject({ level, from, next: levelStart(level + 1), fraction: 0 });
    }
  });

  it('gives each level its name, or the last one before it, each calm and used once', () => {
    expect(new Set(LEVEL_NAMES.map((l) => l.name)).size).toBe(LEVEL_NAMES.length);
    expect([12, 14, 15, 19, 40, 75].map((l) => levelFor(levelStart(l)).name)).toEqual(['Lifelong learner', 'Lifelong learner', 'Storyteller', 'Storyteller', 'Still learning', 'Still learning']);
  });
});

describe('carrying people over to it', () => {
  /** Totals at, just below, just above and between every old boundary, and well past the last. */
  const totals = [...new Set([...OLD_CURVE.starts, 3900, 4700, 9500, 50_300].flatMap((x) => [x - 1, x, x + 1, x + 37]).filter((x) => x >= 0))];

  it('reads the old curve as it was', () => {
    expect([0, 29, 30, 279, 280, 3099, 3100, 3899, 3900].map((x) => oldLevelFor(x).level)).toEqual([1, 1, 2, 4, 5, 11, 12, 12, 13]);
  });

  it.each(totals)('%i XP keeps its level and how far through it', (xp) => {
    const old = oldLevelFor(xp);
    const now = levelOf(before(xp));
    expect(now.level).toBe(old.level);
    expect(now.fraction).toBeGreaterThanOrEqual(old.fraction - 1e-9);
    expect(now.fraction).toBeLessThan(1);
    expect(now.fraction - old.fraction).toBeLessThan(1 / (now.next - now.from));
  });

  it('gives 3,100 XP a head start of 610, and never counts it as XP', () => {
    expect(headStartFor(3100)).toBe(610);
    const summary = habitSummary({ record: before(3100), sources: nothing, today: TODAY, maxFreezes: 1, goal: 'steady' });
    expect(summary).toMatchObject({ totalXp: 3100, levelXp: 3710 });
    expect(summary.level).toMatchObject({ level: 12, fraction: 0, toNext: 850 });
  });

  it('is worked out once: what is earned afterwards counts one for one', () => {
    const kv = createMemoryStore({ 'wize.habit': JSON.stringify({ version: 1, data: { ...before(3100), headStart: undefined } }) });
    const store = createHabitStore(kv);
    expect(store.repository.getSnapshot().headStart).toBeNull();
    expect(store.reconcile(nothing, TODAY, 1)).toBe(true);
    expect(store.repository.getSnapshot().headStart).toBe(610);
    // Again, from another tab and with more XP: the same head start.
    const more: XpSources = { ...nothing, attempts: Array.from({ length: 20 }, () => ({ dateKey: TODAY, correct: true })) };
    const tab = createHabitStore(kv);
    tab.reconcile(more, TODAY, 1);
    tab.reconcile(more, TODAY, 1);
    store.reconcile(more, TODAY, 1);
    expect(store.repository.getSnapshot().headStart).toBe(610);
    expect(levelOf(store.repository.getSnapshot())).toMatchObject({ level: 12, toNext: 810 });
  });

  it('changes nothing stored but the head start', () => {
    const old: HabitRecord = { dailyXp: { '2026-12-01': 35 }, reflectionXp: { '2026-12-01': 60, '2026-12-02': 15 }, entryXp: { a: 15 }, frozenDays: ['2026-11-30'], settledThrough: '2027-01-19', welcomeBackSeenOn: TODAY, headStart: null };
    expect(reconcileHabit(old, nothing, TODAY, 1)).toEqual({ ...old, headStart: headStartFor(110) });
  });

  it('reaches someone whose journal is older than the habit system', () => {
    // 1,500 XP of reflections and nothing in the ledger: level 9 before, and still.
    const journal = Array.from({ length: 100 }, (_, i) => ({ id: `j${i}`, proverbId: `p${i}`, writtenOn: '2026-11-01', updatedAt: '2026-11-01T09:00:00.000Z', createdAt: '2026-11-01T09:00:00.000Z', dailyDate: null, notes: '', answers: { understand: 'x', reflect: 'x', act: 'x' } })) as unknown as JournalEntry[];
    const store = createHabitStore(createMemoryStore());
    store.reconcile({ ...nothing, journal }, TODAY, 1);
    expect(oldLevelFor(1500).level).toBe(9);
    expect(levelOf(store.repository.getSnapshot()).level).toBe(9);
    // Someone new, with nothing done, has nothing stored; their first practice settles it at none.
    const kv = createMemoryStore();
    const fresh = createHabitStore(kv);
    expect(fresh.reconcile(nothing, TODAY, 1)).toBe(false);
    fresh.reconcile({ ...nothing, attempts: [{ dateKey: TODAY, correct: true }] }, TODAY, 1);
    expect(fresh.repository.getSnapshot().headStart).toBe(0);
  });

  it('gives someone new none, and never lets a tab still on the old version lower a level', () => {
    expect(reconcileHabit(emptyHabitRecord(), nothing, TODAY, 1).headStart).toBe(0);
    // The old version drops the field when it writes. Worked out again from more XP, it can only be higher.
    for (const xp of totals) for (const extra of [1, 40, 500]) expect(xp + extra + headStartFor(xp + extra)).toBeGreaterThanOrEqual(xp + extra + headStartFor(xp));
  });

  it('never lowers either side when a backup is merged, in any mix of old and new', () => {
    const migrated = (xp: number) => reconcileHabit(before(xp), nothing, TODAY, 1);
    const fresh = (xp: number): HabitRecord => ({ ...before(xp), headStart: 0 });
    const kinds = [before, migrated, fresh];
    for (const a of kinds)
      for (const b of kinds)
        for (const x of [0, 100, 3100, 5000])
          for (const y of [0, 170, 1400, 9000]) {
            const [here, there] = [a(x), b(y)];
            const { record } = mergeHabit(here, there);
            const best = Math.max(levelOf(here).level, levelOf(there).level);
            expect(levelOf(record).level).toBeGreaterThanOrEqual(best);
            // Restoring the same file again changes nothing.
            expect(mergeHabit(record, there)).toEqual({ record, daysAdded: 0, headStartRaised: false });
          }
  });
});

describe('the daily limit on reflections', () => {
  const entry = (id: string, writtenOn: string, answers = 3) =>
    ({ id, proverbId: id, writtenOn, dailyDate: null, notes: '', createdAt: `${writtenOn}T09:00:00.000Z`, updatedAt: `${writtenOn}T09:00:00.000Z`, answers: { understand: 'x', reflect: answers > 1 ? 'x' : '', act: answers > 2 ? 'x' : '' } }) as unknown as JournalEntry;
  const wrote = (journal: JournalEntry[], record = emptyHabitRecord()) => reconcileHabit(record, { ...nothing, journal }, TODAY, 1);

  it('stops at three full entries a day, and starts again the next', () => {
    const day = (d: string, n: number) => Array.from({ length: n }, (_, i) => entry(`${d}-${i}`, d));
    const record = wrote([...day('2027-01-10', 5), ...day('2027-01-11', 2)]);
    expect(record.reflectionXp).toEqual({ '2027-01-10': REFLECTION_XP_PER_DAY, '2027-01-11': 30 });
    // Past the limit still counts as credited, so writing more in it later pays nothing back.
    expect(Object.keys(record.entryXp)).toHaveLength(7);
    expect(wrote(day('2027-01-10', 5), record).reflectionXp['2027-01-10']).toBe(REFLECTION_XP_PER_DAY);
  });

  it('is not got round by deleting and writing again', () => {
    let record = emptyHabitRecord();
    for (let i = 0; i < 6; i++) record = wrote([entry(`again-${i}`, '2027-01-10')], record);
    expect(record.reflectionXp['2027-01-10']).toBe(45);
  });

  it('leaves days from before it, and anything already credited, alone', () => {
    const old = Array.from({ length: 5 }, (_, i) => entry(`o${i}`, '2026-12-01'));
    expect(wrote(old).reflectionXp).toEqual({ '2026-12-01': 75 });
    const credited: HabitRecord = { ...emptyHabitRecord(), reflectionXp: { '2027-01-10': 60 }, entryXp: { a: 15, b: 15, c: 15, d: 15 } };
    const after = wrote(['a', 'b', 'c', 'd', 'e'].map((id) => entry(id, '2027-01-10')), credited);
    expect(after.reflectionXp).toEqual({ '2027-01-10': 60 });
    expect(totalXp(combinedDailyXp(after))).toBe(60);
  });
});

describe('achievements', () => {
  it('are 43, with unique ids and titles, in bronze, silver, gold order, and none twice for the same thing', () => {
    expect(ACHIEVEMENTS).toHaveLength(43);
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(43);
    expect(new Set(ACHIEVEMENTS.map((a) => a.title)).size).toBe(43);
    expect(new Set(ACHIEVEMENTS.map((a) => `${a.counts}:${a.target}`)).size).toBe(43);
    const tiers = ACHIEVEMENTS.filter((a) => !a.hidden).map((a) => ['bronze', 'silver', 'gold'].indexOf(a.tier));
    expect(tiers).toEqual([...tiers].sort());
  });

  it('keep the first eleven as they were', () => {
    const first = {
      'first-lesson': ['lessonsCompleted', 1],
      'first-reflection': ['reflections', 1],
      'first-scenario': ['scenariosCompleted', 1],
      'first-review': ['reviewsCompleted', 1],
      'week-in-a-row': ['longestRun', 7],
      'full-week': ['fullWeeks', 1],
      'first-journey': ['journeysCompleted', 1],
      'every-theme': ['themesExplored', 'themesAvailable'],
      'mastered-10': ['mastered', 10],
      'mastered-30': ['mastered', 30],
      'mastered-83': ['mastered', 83],
    };
    for (const [id, [counts, target]] of Object.entries(first)) expect(ACHIEVEMENTS.find((a) => a.id === id)).toMatchObject({ counts, target });
  });

  it('get harder within a set, one of each tier', () => {
    const names = new Set(ACHIEVEMENTS.flatMap((a) => a.set ?? []));
    expect(names.size).toBe(11);
    for (const set of [...names].map((name) => ACHIEVEMENTS.filter((a) => a.set === name))) {
      expect(set.map((a) => a.tier)).toEqual(['bronze', 'silver', 'gold']);
      expect(new Set(set.map((a) => a.counts)).size).toBe(1);
      expect(Number(set[0]!.target) < Number(set[1]!.target) && Number(set[1]!.target) < Number(set[2]!.target)).toBe(true);
    }
  });

  it('can all be reached with what the library holds now', () => {
    const most = { journeysCompleted: JOURNEYS.length, scenariosCompleted: listScenarios().length, practised: STUDIES.length, strong: STUDIES.length, mastered: STUDIES.length };
    for (const a of ACHIEVEMENTS) if (a.counts in most) expect(most[a.counts as keyof typeof most]).toBeGreaterThanOrEqual(Number(a.target));
  });
});

describe('items', () => {
  it('are 48, with unique ids, names and rules', () => {
    expect(ITEMS).toHaveLength(48);
    for (const key of ['id', 'name', 'note'] as const) expect(new Set(ITEMS.map((i) => i[key])).size).toBe(48);
    expect(new Set(ITEMS.map((i) => JSON.stringify(i.unlock))).size).toBe(48);
    expect(Object.fromEntries(['outfit', 'accessory', 'backdrop'].map((k) => [k, ITEMS.filter((i) => i.kind === k).length]))).toEqual({ outfit: 20, accessory: 14, backdrop: 14 });
  });

  it('unlock at every level from 2 to the last, in order, with no gap', () => {
    const levels = ITEMS.flatMap((i) => ('level' in i.unlock ? [i.unlock.level] : []));
    expect(levels).toEqual(Array.from({ length: LAST_REWARD_LEVEL }, (_, i) => i + 1));
  });

  it('keep the first eight outfits at the levels people unlocked them', () => {
    const levels = { linen: 1, scarf: 2, cloak: 3, shawl: 5, robe: 7, hood: 9, mantle: 10, lamplight: 12 };
    for (const [id, level] of Object.entries(levels)) expect(ITEMS.find((i) => i.id === id)?.unlock).toEqual({ level });
  });

  it('never depend on a hidden achievement, so a locked one can always say how', () => {
    for (const i of ITEMS) {
      if (!('achievement' in i.unlock)) continue;
      const { achievement } = i.unlock;
      const from = ACHIEVEMENTS.find((a) => a.id === achievement);
      expect(from?.hidden).toBeUndefined();
      expect(from?.hint).toBeTruthy();
    }
  });
});
