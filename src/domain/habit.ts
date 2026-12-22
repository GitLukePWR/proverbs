import { addDays, compareDateKeys, dayNumber, isValidDateKey, toDateKey } from './dates';
import { isEntryEmpty } from './journal';
import type { Attempt } from './learning';
import { EXERCISE_XP_PER_DAY, LEVEL_CURVE, LEVEL_NAMES, OLD_CURVE, REFLECTION_LIMIT_FROM, REFLECTION_XP_PER_DAY, XP } from './progression';
import { type DailyGoal, type DailyTime, type DateKey, type JournalEntry, PROMPT_KEYS, type ScenarioProgress } from './types';

/**
 * The habit system: XP, levels, the daily goal, the streak with earned
 * freezes, and "welcome back". Pure logic, no storage and no browser APIs
 * (stored by `storage/habitStore.ts` as the `wize.habit` document).
 *
 * Almost everything is DERIVED from what the user has actually done, so any
 * new kind of practice that is stored (lesson answers in the learning
 * record, reflections, Wisdom in Action) counts without extra wiring:
 *
 * - XP for a day comes from exercise attempts answered that day (the
 *   learning record, up to EXERCISE_XP_PER_DAY), Wisdom in Action scenarios
 *   first completed that day, and reflection answers written that day.
 * - A practice day is any day with XP. The streak, freezes and welcome back
 *   are worked out from practice days.
 *
 * Only what cannot be derived is stored: each day's exercise and scenario
 * XP (kept as the highest value seen, so trimming old attempts never takes
 * XP or a streak day away), the reflection XP credited to each entry and
 * each day (so XP is earned once per entry, on the day it was written), the
 * head start on the level curve, the days a streak freeze covered, the last
 * day whose streak outcome is final, and the day "welcome back" was last
 * shown. The amounts and the curve are in `progression.ts`.
 */

/* ------------------------------------------------------------------ */
/* XP                                                                  */
/* ------------------------------------------------------------------ */

/** XP for one answered exercise. */
export function xpForAttempt(attempt: Pick<Attempt, 'correct'>): number {
  return attempt.correct === false ? XP.exerciseMissed : XP.exercise;
}

/**
 * XP for a set of answered exercises, e.g. the attempts of one lesson.
 * The hook for a lesson-complete screen: pass the lesson's attempts.
 */
export function xpForAttempts(attempts: readonly Pick<Attempt, 'correct'>[]): number {
  let total = 0;
  for (const a of attempts) total += xpForAttempt(a);
  return total;
}

type LessonXpAttempt = Pick<Attempt, 'id' | 'correct' | 'lessonId' | 'dateKey' | 'answeredAt'>;

export interface LessonXp {
  /** XP the lesson's answers are worth before the daily cap. */
  earned: number;
  /**
   * XP the lesson actually added to its day: each answer counts only while
   * the day's exercise XP is still under EXERCISE_XP_PER_DAY, in the order
   * answers were given. This is what the goal ring counted.
   */
  credited: number;
}

/**
 * XP from one lesson or review session (its attempts, matched by
 * `lessonId`), worth `earned` and `credited` within the daily exercise cap.
 * A daily lesson plus a review fit under the cap, but further path lessons
 * the same day can reach it, so the finish screen shows `credited`.
 */
export function lessonXp(lessonId: string, attempts: readonly LessonXpAttempt[]): LessonXp {
  const own = attempts.filter((a) => a.lessonId === lessonId);
  const earned = xpForAttempts(own);
  if (own.length === 0) return { earned: 0, credited: 0 };
  const days = new Set(own.map((a) => a.dateKey));
  const byDay = new Map<string, number>();
  let credited = 0;
  const ordered = attempts
    .filter((a) => days.has(a.dateKey))
    .slice()
    .sort((a, b) => (a.answeredAt < b.answeredAt ? -1 : a.answeredAt > b.answeredAt ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  for (const a of ordered) {
    const before = byDay.get(a.dateKey) ?? 0;
    const xp = xpForAttempt(a);
    const counted = Math.max(0, Math.min(xp, EXERCISE_XP_PER_DAY - before));
    byDay.set(a.dateKey, before + xp);
    if (a.lessonId === lessonId) credited += counted;
  }
  return { earned, credited };
}

/** XP one lesson or review session added to its day, within the daily cap (see `lessonXp`). */
export function xpForLesson(lessonId: string, attempts: readonly LessonXpAttempt[]): number {
  return lessonXp(lessonId, attempts).credited;
}

/** XP for one journal entry: 5 per answered question, or 5 for notes alone. */
export function xpForEntry(entry: Pick<JournalEntry, 'answers' | 'notes'>): number {
  if (isEntryEmpty(entry)) return 0;
  const answered = PROMPT_KEYS.filter((k) => entry.answers[k].trim()).length;
  return answered > 0 ? answered * XP.reflectionAnswer : XP.reflectionAnswer;
}

/** XP by local calendar day. */
export type DailyXp = Record<DateKey, number>;

export interface XpSources {
  attempts: readonly Pick<Attempt, 'correct' | 'dateKey'>[];
  journal: readonly JournalEntry[];
  scenarioProgress: readonly ScenarioProgress[];
}

/**
 * Each day's exercise and scenario XP from what is stored now: an exercise
 * on the day it was answered (at most EXERCISE_XP_PER_DAY a day), a
 * scenario on the day it was first completed. Reflections are credited
 * separately (creditReflections), because an entry can be edited later.
 */
export function derivedDailyXp({ attempts, scenarioProgress }: Pick<XpSources, 'attempts' | 'scenarioProgress'>): DailyXp {
  const exercises: DailyXp = {};
  for (const a of attempts) if (isValidDateKey(a.dateKey)) exercises[a.dateKey] = (exercises[a.dateKey] ?? 0) + xpForAttempt(a);
  const out: DailyXp = {};
  for (const [day, xp] of Object.entries(exercises)) out[day] = Math.min(xp, EXERCISE_XP_PER_DAY);
  for (const p of scenarioProgress) if (p.completed && isValidDateKey(p.completedOn)) out[p.completedOn] = (out[p.completedOn] ?? 0) + XP.scenario;
  return out;
}

/** The local day of an ISO timestamp, or null. */
function dayOfIso(iso: string): DateKey | null {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? null : toDateKey(new Date(t));
}

export interface ReflectionCredit {
  /** Reflection XP per day. */
  reflectionXp: DailyXp;
  /** XP already credited per journal entry id (the most it has ever earned). */
  entryXp: Record<string, number>;
}

/**
 * Credit reflection XP once per entry, never more than the entry's own
 * maximum (xpForEntry), so editing an entry back and forth earns nothing
 * extra.
 *
 * - An entry never credited before is credited in full on the day it was
 *   written (`writtenOn`). This is how existing journals upgrade: the same
 *   days the original streak counted.
 * - When a credited entry later earns more (another question answered),
 *   only the increase is credited, on the day of that edit (`updatedAt`), so
 *   an old missed day can't be filled in afterwards.
 *
 * A day's reflections earn at most REFLECTION_XP_PER_DAY; an entry past it
 * still counts as credited, so it earns nothing later either. Days before
 * REFLECTION_LIMIT_FROM had no limit and keep it all.
 *
 * Deleted entries keep what they earned. Returns `credit` itself when
 * nothing changes.
 */
export function creditReflections(credit: ReflectionCredit, journal: readonly JournalEntry[]): ReflectionCredit {
  let reflectionXp: DailyXp | null = null;
  let entryXp: Record<string, number> | null = null;
  for (const entry of journal) {
    const xp = xpForEntry(entry);
    const credited = credit.entryXp[entry.id];
    if (xp <= (credited ?? 0)) continue;
    let day: DateKey | null = entry.writtenOn;
    if (credited !== undefined) {
      const edited = dayOfIso(entry.updatedAt);
      day = edited && compareDateKeys(edited, entry.writtenOn) > 0 ? edited : entry.writtenOn;
    }
    if (!isValidDateKey(day)) continue;
    reflectionXp ??= { ...credit.reflectionXp };
    entryXp ??= { ...credit.entryXp };
    const already = reflectionXp[day] ?? 0;
    const room = compareDateKeys(day, REFLECTION_LIMIT_FROM) < 0 ? Infinity : Math.max(0, REFLECTION_XP_PER_DAY - already);
    const earned = Math.min(xp - (credited ?? 0), room);
    if (earned > 0) reflectionXp[day] = already + earned;
    entryXp[entry.id] = xp;
  }
  return reflectionXp && entryXp ? { reflectionXp, entryXp } : credit;
}

/** Every day's XP: exercises and scenarios plus reflections. */
export function combinedDailyXp(record: Pick<HabitRecord, 'dailyXp' | 'reflectionXp'>): DailyXp {
  const out: DailyXp = { ...record.dailyXp };
  for (const [day, xp] of Object.entries(record.reflectionXp)) out[day] = (out[day] ?? 0) + xp;
  return out;
}

/**
 * Stored and derived XP together: the higher value for each day. XP for a
 * day can grow but never shrinks, so trimming old attempts, deleting an
 * entry or clearing learning progress never takes XP away. Returns `stored`
 * itself when nothing changes.
 */
export function mergeDailyXp(stored: DailyXp, derived: DailyXp): DailyXp {
  let out: DailyXp | null = null;
  for (const [day, xp] of Object.entries(derived)) {
    if (xp > (stored[day] ?? 0)) {
      out ??= { ...stored };
      out[day] = xp;
    }
  }
  return out ?? stored;
}

export function totalXp(daily: DailyXp): number {
  let total = 0;
  for (const xp of Object.values(daily)) total += xp;
  return total;
}

/** Days with any practice, oldest first. */
export function practiceDaysOf(daily: DailyXp): DateKey[] {
  return Object.keys(daily)
    .filter((day) => (daily[day] ?? 0) > 0)
    .sort(compareDateKeys);
}

/* ------------------------------------------------------------------ */
/* Levels                                                              */
/* ------------------------------------------------------------------ */

/** XP from `level` to the next one. */
export function levelStep(level: number): number {
  const { first, base, rise, most } = LEVEL_CURVE;
  return first[level - 1] ?? Math.min(most, base + rise * (level - 1 - first.length));
}

/** The levels up to where every step is the same size, by the XP each starts at. */
const STARTS: number[] = [0];
while (levelStep(STARTS.length) < LEVEL_CURVE.most) STARTS.push(STARTS[STARTS.length - 1]! + levelStep(STARTS.length));

/** The XP a level starts at (level 1 is 0). */
export function levelStart(level: number): number {
  const known = STARTS[level - 1];
  return known ?? STARTS[STARTS.length - 1]! + (level - STARTS.length) * LEVEL_CURVE.most;
}

/** The name a level goes by: its own, or the last one before it. */
export function levelName(level: number): string {
  let name = LEVEL_NAMES[0]!.name;
  for (const l of LEVEL_NAMES) if (l.level <= level) name = l.name;
  return name;
}

export interface LevelInfo {
  /** 1-based. */
  level: number;
  name: string;
  /** XP at which this level starts. */
  from: number;
  /** XP at which the next level starts. */
  next: number;
  /** The next level's name. */
  nextName: string;
  /** XP still needed for the next level. */
  toNext: number;
  /** How far through this level, from 0 to 1. */
  fraction: number;
}

/** An amount of XP as it is written, e.g. "3,100". */
export const formatXp = (xp: number): string => xp.toLocaleString('en-GB');

const whole = (xp: number) => (Number.isFinite(xp) && xp > 0 ? Math.floor(xp) : 0);

/** The level at a point on the curve: total XP plus any head start (`HabitSummary.levelXp`). */
export function levelFor(levelXp: number): LevelInfo {
  const xp = whole(levelXp);
  let level = 1;
  while (level < STARTS.length && xp >= STARTS[level]!) level++;
  if (level === STARTS.length) level += Math.floor((xp - levelStart(level)) / LEVEL_CURVE.most);
  const from = levelStart(level);
  const next = levelStart(level + 1);
  return { level, name: levelName(level), from, next, nextName: levelName(level + 1), toNext: next - xp, fraction: (xp - from) / (next - from) };
}

/** Where a total stood on the curve before December 2026: the level, and how far through it. */
export function oldLevelFor(total: number): { level: number; fraction: number } {
  const xp = whole(total);
  const { starts, after } = OLD_CURVE;
  const top = starts[starts.length - 1]!;
  if (xp >= top) return { level: starts.length + Math.floor((xp - top) / after), fraction: ((xp - top) % after) / after };
  let level = 1;
  while (xp >= starts[level]!) level++;
  const from = starts[level - 1]!;
  return { level, fraction: (xp - from) / (starts[level]! - from) };
}

/**
 * The head start that keeps someone where they were when levels began to
 * take more XP: the same level, and as far through it. It is kept beside
 * their XP (`HabitRecord.headStart`), never added to it, so the total shown
 * stays what they earned. From there the next level takes the new amount.
 */
export function headStartFor(total: number): number {
  const { level, fraction } = oldLevelFor(total);
  const from = levelStart(level);
  return Math.max(0, Math.ceil(from + fraction * (levelStart(level + 1) - from)) - whole(total));
}

/* ------------------------------------------------------------------ */
/* Daily goal                                                          */
/* ------------------------------------------------------------------ */

export const DAILY_GOALS: readonly DailyGoal[] = ['gentle', 'steady', 'full'] as const;

export const DAILY_GOAL_XP: Readonly<Record<DailyGoal, number>> = { gentle: 10, steady: 20, full: 30 };

export const DAILY_GOAL_LABELS: Readonly<Record<DailyGoal, { label: string; detail: string }>> = {
  gentle: { label: 'Gentle', detail: 'A reflection, or a few exercises.' },
  steady: { label: 'Steady', detail: 'About one full daily session.' },
  full: { label: 'Full', detail: 'A full session and a little more.' },
};

export const isDailyGoal = (value: unknown): value is DailyGoal => DAILY_GOALS.includes(value as DailyGoal);

/** The goal that fits a daily time, used until someone chooses one. */
export function defaultGoalFor(dailyTime: DailyTime): DailyGoal {
  return dailyTime === 'quick' ? 'gentle' : dailyTime === 'deep' ? 'full' : 'steady';
}

export interface GoalProgress {
  xp: number;
  target: number;
  /** From 0 to 1, never more. */
  fraction: number;
  met: boolean;
  /** XP still to go (0 once met). */
  remaining: number;
}

export function goalProgress(todayXp: number, goal: DailyGoal): GoalProgress {
  const target = DAILY_GOAL_XP[goal];
  const xp = Math.max(0, todayXp);
  return { xp, target, fraction: Math.min(1, xp / target), met: xp >= target, remaining: Math.max(0, target - xp) };
}

/* ------------------------------------------------------------------ */
/* Streak and streak freezes                                           */
/* ------------------------------------------------------------------ */

/**
 * A streak freeze is earned for every PRACTICE_DAYS_PER_FREEZE days of
 * practice (counted over all time, not only in a row). It is never bought.
 * When a day is missed and enough freezes are held to cover every missed
 * day since the last practice, they are used automatically and the streak
 * carries on. If not, the streak simply starts again on the next day of
 * practice, and the freezes are kept for later.
 */
export const PRACTICE_DAYS_PER_FREEZE = 7;
export const FREE_MAX_FREEZES = 1;
export const PREMIUM_MAX_FREEZES = 3;

/** The most streak freezes that can be held at once. The only place the premium difference lives. */
export function maxStreakFreezes(premium: boolean): number {
  return premium ? PREMIUM_MAX_FREEZES : FREE_MAX_FREEZES;
}

/** What is stored about past streak decisions. */
export interface StreakLedger {
  /** Days a streak freeze covered. Always honoured, whatever the freeze limit is now. */
  frozenDays: readonly DateKey[];
  /**
   * Days up to and including this one are decided: a missed day here that
   * is not in `frozenDays` stays missed, so a later change (for example a
   * higher freeze limit) never rewrites the past. Null: nothing decided yet,
   * so all history is worked through (this is how existing users upgrade).
   */
  settledThrough: DateKey | null;
}

export interface StreakResult {
  /** Practice days in the current run, today included if practised. 0 when there is no run. */
  streak: number;
  practisedToday: boolean;
  /** Streak freezes held now, after any just used. */
  freezesHeld: number;
  /** Practice days still needed to earn the next freeze; null when already holding the most allowed. */
  nextFreezeIn: number | null;
  /** All practice days, ever. */
  practiceDayCount: number;
  /** The most recent practice day before today, or null. */
  previousPracticeDay: DateKey | null;
  /** Missed days (before today) that freezes cover now and were not yet stored. */
  newlyFrozen: DateKey[];
  /** Every covered day in the current run, oldest first. */
  frozenInRun: DateKey[];
  /** The value to store as `settledThrough` (yesterday once there is any practice). */
  settledThrough: DateKey | null;
}

/**
 * Work out the streak from practice days and the ledger, walking forward
 * from the first practice day. Today never breaks a streak: it is still
 * open. Days after `today` (a clock that was wrong) are ignored.
 *
 * `maxFreezes` is the most that can be held (see maxStreakFreezes). Pure and
 * deterministic: the same input always gives the same result, so the
 * header, the welcome back and the stored ledger always agree.
 */
export function computeStreak(practiceDays: Iterable<DateKey>, ledger: StreakLedger, today: DateKey, maxFreezes: number): StreakResult {
  const cap = Number.isFinite(maxFreezes) ? Math.max(0, Math.floor(maxFreezes)) : 0;
  const days = [...new Set(practiceDays)].filter((d) => isValidDateKey(d) && compareDateKeys(d, today) <= 0).sort(compareDateKeys);
  const practised = new Set(days);
  const frozen = new Set(ledger.frozenDays);
  const settled = ledger.settledThrough;

  let held = 0;
  let count = 0;
  let run = 0;
  let frozenInRun: DateKey[] = [];
  const newlyFrozen: DateKey[] = [];
  let next = 0; // index in `days` of the next practice day not yet reached

  let day = days[0];
  while (day !== undefined && compareDateKeys(day, today) <= 0) {
    if (practised.has(day)) {
      next++;
      count++;
      run++;
      if (count % PRACTICE_DAYS_PER_FREEZE === 0) held = Math.min(cap, held + 1);
      day = addDays(day, 1);
      continue;
    }
    if (day === today) break;

    // A gap: every missed day up to the next practice day, or up to yesterday.
    const following = days[next];
    const end = following !== undefined ? addDays(following, -1) : addDays(today, -1);
    const gap: DateKey[] = [];
    for (let d = day; compareDateKeys(d, end) <= 0; d = addDays(d, 1)) gap.push(d);
    const stored = gap.filter((d) => frozen.has(d));
    const open = gap.filter((d) => !frozen.has(d));
    const heldBefore = held;
    held = Math.max(0, held - stored.length);
    const alreadySettled = open.some((d) => settled !== null && compareDateKeys(d, settled) <= 0);

    if (open.length === 0) {
      frozenInRun.push(...gap);
    } else if (run > 0 && !alreadySettled && open.length <= held) {
      held -= open.length;
      newlyFrozen.push(...open);
      frozenInRun.push(...gap);
    } else {
      // The run ends. Freezes stored for part of this gap (used when the
      // app was opened mid-gap) bought nothing, so they are given back.
      held = heldBefore;
      run = 0;
      frozenInRun = [];
    }
    day = addDays(end, 1);
  }

  const previous = [...days].reverse().find((d) => d !== today) ?? null;
  return {
    streak: run,
    practisedToday: practised.has(today),
    freezesHeld: held,
    nextFreezeIn: held >= cap ? null : PRACTICE_DAYS_PER_FREEZE - (count % PRACTICE_DAYS_PER_FREEZE),
    practiceDayCount: count,
    previousPracticeDay: previous,
    newlyFrozen,
    frozenInRun,
    settledThrough: days.length ? laterOf(ledger.settledThrough, addDays(today, -1)) : ledger.settledThrough,
  };
}

const laterOf = (a: DateKey | null, b: DateKey): DateKey => (a !== null && compareDateKeys(a, b) > 0 ? a : b);

/* ------------------------------------------------------------------ */
/* The stored record                                                   */
/* ------------------------------------------------------------------ */

export interface HabitRecord extends StreakLedger, ReflectionCredit {
  /** Exercise and scenario XP per day, the highest seen (see mergeDailyXp). */
  dailyXp: DailyXp;
  frozenDays: DateKey[];
  /** The last day "welcome back" was shown, so it appears once. */
  welcomeBackSeenOn: DateKey | null;
  /**
   * The head start on the level curve (see `headStartFor`): 0 for anyone who
   * began on it. Null in a record saved before it existed, until the next
   * reconcile works it out.
   */
  headStart: number | null;
}

export const emptyHabitRecord = (): HabitRecord => ({
  dailyXp: {},
  reflectionXp: {},
  entryXp: {},
  frozenDays: [],
  settledThrough: null,
  welcomeBackSeenOn: null,
  headStart: 0,
});

/** The record's head start, worked out from its own XP if it was saved before there was one. */
export const headStartOf = (record: Pick<HabitRecord, 'dailyXp' | 'reflectionXp' | 'headStart'>): number => record.headStart ?? headStartFor(totalXp(combinedDailyXp(record)));

const sortedUnion = (a: readonly DateKey[], b: readonly DateKey[]) => [...new Set([...a, ...b])].sort(compareDateKeys);

/**
 * The record with what is stored now taken into account: higher exercise
 * and scenario XP per day, and reflections credited. Returns `record` itself
 * when nothing changes.
 */
export function withPractice(record: HabitRecord, sources: XpSources): HabitRecord {
  const dailyXp = mergeDailyXp(record.dailyXp, derivedDailyXp(sources));
  const credit = creditReflections(record, sources.journal);
  if (dailyXp === record.dailyXp && credit === record) return record;
  return { ...record, dailyXp, reflectionXp: credit.reflectionXp, entryXp: credit.entryXp };
}

/**
 * Bring the stored record up to date: XP from practice, freezes just used,
 * and `settledThrough` moved on. Returns `record` itself when nothing
 * changes, so a caller can skip the write.
 */
export function reconcileHabit(record: HabitRecord, sources: XpSources, today: DateKey, maxFreezes: number): HabitRecord {
  const next = withPractice(record, sources);
  const streak = computeStreak(practiceDaysOf(combinedDailyXp(next)), next, today, maxFreezes);
  const frozenDays = streak.newlyFrozen.length ? sortedUnion(next.frozenDays, streak.newlyFrozen) : next.frozenDays;
  // Nothing practised yet: nothing to work out, so an untouched device stores nothing.
  const headStart = next === record && practiceDaysOf(combinedDailyXp(next)).length === 0 ? record.headStart : headStartOf(next);
  if (next === record && frozenDays === record.frozenDays && streak.settledThrough === record.settledThrough && headStart === record.headStart) return record;
  return { ...next, frozenDays, settledThrough: streak.settledThrough, headStart };
}

export interface HabitMerge {
  record: HabitRecord;
  /** Days whose XP the incoming copy raises or adds. */
  daysAdded: number;
  /** The incoming copy stands higher on the level curve for the same XP. */
  headStartRaised: boolean;
}

const maxMerge = <K extends string>(a: Record<K, number>, b: Record<K, number>): Record<K, number> => mergeDailyXp(a, b) as Record<K, number>;

/**
 * Merge a backup's habit record into this one, losing nothing: the higher
 * XP per day and per entry, every covered day from either copy, and the
 * LATER `settledThrough`, so restoring an older backup never reopens days
 * already decided. The larger head start wins (a copy from before there was
 * one has it worked out from its own XP), so neither side's level drops.
 * This device's welcome-back day is kept.
 */
export function mergeHabit(current: HabitRecord, incoming: Omit<HabitRecord, 'welcomeBackSeenOn'>): HabitMerge {
  const dailyXp = maxMerge(current.dailyXp, incoming.dailyXp);
  const reflectionXp = maxMerge(current.reflectionXp, incoming.reflectionXp);
  const entryXp = maxMerge(current.entryXp, incoming.entryXp);
  const before = combinedDailyXp(current);
  const after = combinedDailyXp({ dailyXp, reflectionXp });
  const daysAdded = Object.keys(after).filter((d) => (after[d] ?? 0) > (before[d] ?? 0)).length;
  const frozenDays = incoming.frozenDays.every((d) => current.frozenDays.includes(d)) ? current.frozenDays : sortedUnion(current.frozenDays, incoming.frozenDays);
  const headStart = Math.max(headStartOf(current), headStartOf(incoming));
  const a = current.settledThrough;
  const b = incoming.settledThrough;
  const settledThrough = a === null ? b : b === null ? a : compareDateKeys(a, b) >= 0 ? a : b;
  if (
    dailyXp === current.dailyXp &&
    reflectionXp === current.reflectionXp &&
    entryXp === current.entryXp &&
    frozenDays === current.frozenDays &&
    settledThrough === current.settledThrough &&
    headStart === current.headStart
  ) {
    return { record: current, daysAdded, headStartRaised: false };
  }
  return { record: { ...current, dailyXp, reflectionXp, entryXp, frozenDays, settledThrough, headStart }, daysAdded, headStartRaised: headStart > headStartOf(current) };
}

/* ------------------------------------------------------------------ */
/* Summary for the screens                                             */
/* ------------------------------------------------------------------ */

export interface HabitSummary {
  totalXp: number;
  todayXp: number;
  /** The point on the level curve: total XP and any head start. */
  levelXp: number;
  level: LevelInfo;
  goal: GoalProgress;
  streak: StreakResult;
  /** The most streak freezes that can be held (see maxStreakFreezes). */
  maxFreezes: number;
  /** Covered days (stored and just used), for "a freeze covered Tuesday". */
  frozenDays: ReadonlySet<DateKey>;
}

export interface HabitInput {
  record: HabitRecord;
  sources: XpSources;
  today: DateKey;
  maxFreezes: number;
  goal: DailyGoal;
}

/** Everything the header ring, its panel and welcome back show (the same as after reconcileHabit). */
export function habitSummary({ record, sources, today, maxFreezes, goal }: HabitInput): HabitSummary {
  const current = withPractice(record, sources);
  const dailyXp = combinedDailyXp(current);
  const streak = computeStreak(practiceDaysOf(dailyXp), current, today, maxFreezes);
  const todayXp = dailyXp[today] ?? 0;
  const total = totalXp(dailyXp);
  const levelXp = total + headStartOf(current);
  return {
    totalXp: total,
    todayXp,
    levelXp,
    level: levelFor(levelXp),
    goal: goalProgress(todayXp, goal),
    streak,
    maxFreezes,
    frozenDays: new Set([...current.frozenDays, ...streak.newlyFrozen]),
  };
}

/* ------------------------------------------------------------------ */
/* Welcome back                                                        */
/* ------------------------------------------------------------------ */

export interface WelcomeBack {
  /** Whole days missed between the last practice and today. */
  daysAway: number;
  /** The missed days a streak freeze covered (all of them, or none). */
  coveredDays: DateKey[];
  /** The streak carried on (every missed day was covered). */
  streakKept: boolean;
  streak: number;
}

/**
 * Whether to greet a returning user: they have practised before, not yet
 * today, and missed at least one whole day since. Shown once a day (pass the
 * stored `seenOn`). Never for someone who has never practised.
 */
export function welcomeBackFor(summary: Pick<HabitSummary, 'streak' | 'frozenDays'>, today: DateKey, seenOn: DateKey | null): WelcomeBack | null {
  const { streak } = summary;
  if (seenOn === today || streak.practisedToday || !streak.previousPracticeDay) return null;
  const daysAway = dayNumber(today) - dayNumber(streak.previousPracticeDay) - 1;
  if (daysAway < 1) return null;
  const missed: DateKey[] = [];
  for (let i = 1; i <= daysAway; i++) missed.push(addDays(streak.previousPracticeDay, i));
  const streakKept = streak.streak > 0 && missed.every((d) => summary.frozenDays.has(d));
  return { daysAway, coveredDays: streakKept ? missed : [], streakKept, streak: streakKept ? streak.streak : 0 };
}
