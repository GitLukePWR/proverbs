import { addDays, compareDateKeys, dayNumber } from './dates';
import { entryDay, isEntryEmpty } from './journal';
import type { DateKey, JournalEntry, ScenarioProgress } from './types';

/**
 * The learning record: what each user has practised and how well it has
 * stuck. Pure logic, no storage and no browser APIs (stored by
 * `storage/learningStore.ts` as the `wize.learning` document).
 *
 * Two parts:
 * - **Attempts**: one record per exercise answered, newest last, capped at
 *   MAX_ATTEMPTS. They are the history that stats and accuracy are drawn from.
 * - **Mastery**: one state per proverb, a Leitner-style box with a due date.
 *   Every attempt updates it, so trimming old attempts never changes what is
 *   due or how well something is known.
 */

/* ------------------------------------------------------------------ */
/* Attempts                                                            */
/* ------------------------------------------------------------------ */

/**
 * The kinds of exercise a lesson or review can hold. Lessons may add kinds
 * later; only ever add to this list, never rename a kind.
 */
export const EXERCISE_KINDS = ['meaning', 'match', 'complete', 'origin', 'misreading', 'apply', 'recall'] as const;
export type ExerciseKind = (typeof EXERCISE_KINDS)[number];

export const isExerciseKind = (value: unknown): value is ExerciseKind => EXERCISE_KINDS.includes(value as ExerciseKind);

/** One answered exercise. */
export interface Attempt {
  id: string;
  proverbId: string;
  kind: ExerciseKind;
  /**
   * Whether the answer was right. `null` for judgement items that are never
   * right or wrong (for example choosing a response in Wisdom in Action):
   * they count as practice but never move a proverb between boxes.
   */
  correct: boolean | null;
  /** ISO timestamp of the answer. */
  answeredAt: string;
  /** The user's local calendar day of the answer. */
  dateKey: DateKey;
  /** The lesson the exercise belonged to, if any. */
  lessonId?: string;
}

/**
 * The most attempts kept. At a generous 40 answers a day this is about seven
 * weeks of full history, and roughly 300 KB of storage at most. Older
 * attempts are dropped first; mastery already holds their effect and the
 * running correct and missed counts.
 */
export const MAX_ATTEMPTS = 2000;

const byAnsweredAt = (a: Attempt, b: Attempt) => (a.answeredAt < b.answeredAt ? -1 : a.answeredAt > b.answeredAt ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Oldest first, one per id, and at most `max` (the newest are kept). */
export function normaliseAttempts(attempts: readonly Attempt[], max = MAX_ATTEMPTS): Attempt[] {
  const unique = new Map<string, Attempt>();
  for (const a of attempts) if (!unique.has(a.id)) unique.set(a.id, a);
  const sorted = [...unique.values()].sort(byAnsweredAt);
  return sorted.length > max ? sorted.slice(sorted.length - max) : sorted;
}

/* ------------------------------------------------------------------ */
/* Mastery and scheduling                                              */
/* ------------------------------------------------------------------ */

/** 0 = new (never answered correctly), 6 = the top box. */
export type MasteryBox = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export const TOP_BOX: MasteryBox = 6;

/**
 * Days until a proverb is due again after a correct answer moves it into
 * each box. Box 0 is never scheduled.
 */
export const BOX_INTERVALS: Readonly<Record<Exclude<MasteryBox, 0>, number>> = { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30, 6: 60 };
/** A correct answer on a proverb already in the top box keeps it there and spaces it further out. */
export const TOP_BOX_REPEAT_INTERVAL = 120;

export interface MasteryState {
  proverbId: string;
  box: MasteryBox;
  /** The day it should next be reviewed. */
  due: DateKey;
  /** The last day it was practised, or null if never (a fresh state). */
  lastPractisedOn: DateKey | null;
  correctCount: number;
  missedCount: number;
  /** ISO timestamp of the last change: on restore, the newer copy wins. */
  updatedAt: string;
  /**
   * Set when the state was seeded from the journal or Wisdom in Action rather
   * than from answers. Any state built from real answers beats a seeded one
   * when two copies are merged. Cleared by the first answer.
   */
  seeded?: true;
}

export const isMasteryBox = (value: unknown): value is MasteryBox => Number.isInteger(value) && (value as number) >= 0 && (value as number) <= TOP_BOX;

/** A proverb that has never been practised. */
export function newMastery(proverbId: string, today: DateKey, at: string): MasteryState {
  return { proverbId, box: 0, due: today, lastPractisedOn: null, correctCount: 0, missedCount: 0, updatedAt: at };
}

/**
 * Due: in a box above 0 and its day has come. New proverbs (box 0) are
 * learned in lessons, never reviewed, so they are never due.
 */
export function isDue(state: MasteryState, today: DateKey): boolean {
  return state.box > 0 && compareDateKeys(state.due, today) <= 0;
}

/** Fading: due and already past its day, so it is starting to slip. */
export function isFading(state: MasteryState, today: DateKey): boolean {
  return state.box > 0 && compareDateKeys(state.due, today) < 0;
}

/** Whole days past due (0 when due today or not yet due). */
export function daysOverdue(state: MasteryState, today: DateKey): number {
  return Math.max(0, dayNumber(today) - dayNumber(state.due));
}

/**
 * Apply one answer to a proverb's state.
 *
 * - **Correct**, when the proverb is new (box 0) or due: up one box, and due
 *   again after that box's interval, counted from the day of the answer. In
 *   the top box it stays there and comes back after TOP_BOX_REPEAT_INTERVAL.
 * - **Correct** before it is due (a second answer the same day, or practice
 *   ahead of schedule): no move, so repeating an item can never skip its
 *   spacing. A lesson of several exercises on one proverb moves it one box.
 * - **Missed**: back to box 1, due tomorrow, whatever the box or due date.
 * - **null** (a judgement item): no box change and no change to the due date;
 *   it still counts as practice.
 *
 * Every answer records the day as practised and updates `updatedAt`. Counts
 * only ever grow. Pure: returns a new state.
 */
export function applyResult(state: MasteryState, correct: boolean | null, dateKey: DateKey, at: string): MasteryState {
  const lastPractisedOn = state.lastPractisedOn && compareDateKeys(state.lastPractisedOn, dateKey) > 0 ? state.lastPractisedOn : dateKey;
  const base: MasteryState = { proverbId: state.proverbId, box: state.box, due: state.due, lastPractisedOn, correctCount: state.correctCount, missedCount: state.missedCount, updatedAt: at };

  if (correct === null) return base;
  if (correct === false) return { ...base, box: 1, due: addDays(dateKey, 1), missedCount: state.missedCount + 1 };

  const counted = { ...base, correctCount: state.correctCount + 1 };
  const ready = state.box === 0 || compareDateKeys(state.due, dateKey) <= 0;
  if (!ready) return counted;
  if (state.box === TOP_BOX) return { ...counted, due: addDays(dateKey, TOP_BOX_REPEAT_INTERVAL) };
  const box = (state.box + 1) as Exclude<MasteryBox, 0>;
  return { ...counted, box, due: addDays(dateKey, BOX_INTERVALS[box]) };
}

/**
 * Mastery for display, from 0 to 5. It reads the box only; whether a proverb
 * is fading is shown separately (`isFading`), so a level never drops just
 * because a day passed.
 *
 * | Level | Label     | Box  | Meaning                                  |
 * | ----- | --------- | ---- | ---------------------------------------- |
 * | 0     | New       | 0    | not yet answered correctly               |
 * | 1     | Learning  | 1    | just learned, or recently missed         |
 * | 2     | Familiar  | 2    | recalled once after a day's gap          |
 * | 3     | Growing   | 3    | recalled after several days              |
 * | 4     | Strong    | 4, 5 | recalled after a week or more            |
 * | 5     | Mastered  | 6    | recalled after a month or more           |
 */
export type MasteryLevel = 0 | 1 | 2 | 3 | 4 | 5;
export const MASTERY_LABELS: Readonly<Record<MasteryLevel, string>> = { 0: 'New', 1: 'Learning', 2: 'Familiar', 3: 'Growing', 4: 'Strong', 5: 'Mastered' };

export function masteryLevel(state: Pick<MasteryState, 'box'>): MasteryLevel {
  switch (state.box) {
    case 0:
    case 1:
    case 2:
    case 3:
      return state.box;
    case 4:
    case 5:
      return 4;
    case 6:
      return 5;
  }
}

/**
 * Proverbs due for review on `today`: the most overdue first (most likely to
 * have faded), then the lowest box (least secure), then by proverb ID so the
 * order is stable. At most `limit` items: a negative limit gives none, a
 * fractional one is rounded down, and NaN is ignored (no limit).
 */
export function dueItems(states: Iterable<MasteryState>, today: DateKey, limit = Infinity): MasteryState[] {
  const due = [...states].filter((s) => isDue(s, today));
  due.sort((a, b) => compareDateKeys(a.due, b.due) || a.box - b.box || (a.proverbId < b.proverbId ? -1 : a.proverbId > b.proverbId ? 1 : 0));
  if (Number.isNaN(limit) || limit >= due.length) return due;
  return due.slice(0, Math.max(0, Math.floor(limit)));
}

/* ------------------------------------------------------------------ */
/* The record                                                          */
/* ------------------------------------------------------------------ */

/** When the record was first seeded from existing data, and how many proverbs that gave. */
export interface LearningSeed {
  at: string;
  proverbs: number;
}

export interface LearningRecord {
  /** Oldest first, at most MAX_ATTEMPTS. */
  attempts: Attempt[];
  mastery: Record<string, MasteryState>;
  /**
   * Set once the one-time seed from the journal and Wisdom in Action has
   * run. Kept when progress is cleared, so clearing is never undone by a
   * fresh seed on the next visit.
   */
  seed: LearningSeed | null;
}

export const emptyLearningRecord = (): LearningRecord => ({ attempts: [], mastery: {}, seed: null });

/** Add an answer: appends the attempt and updates its proverb's mastery, together. */
export function recordAttempt(record: LearningRecord, attempt: Attempt): LearningRecord {
  const current = record.mastery[attempt.proverbId] ?? newMastery(attempt.proverbId, attempt.dateKey, attempt.answeredAt);
  return {
    ...record,
    attempts: normaliseAttempts([...record.attempts, attempt]),
    mastery: { ...record.mastery, [attempt.proverbId]: applyResult(current, attempt.correct, attempt.dateKey, attempt.answeredAt) },
  };
}

/** Whether there is anything to clear or count. */
export const hasLearningProgress = (record: LearningRecord) => record.attempts.length > 0 || Object.keys(record.mastery).length > 0;

/* ------------------------------------------------------------------ */
/* Seeding from existing data                                          */
/* ------------------------------------------------------------------ */

export interface SeedSources {
  journal: readonly JournalEntry[];
  scenarioProgress: readonly ScenarioProgress[];
}

/**
 * Mastery for everything the user engaged with before the learning record
 * existed, so no progress is lost when it arrives.
 *
 * Each proverb with a non-empty journal entry, and each completed Wisdom in
 * Action scenario's proverb, starts in box 1. Its due date follows the old
 * recall review: the next day on that schedule (REVIEW_INTERVALS after the
 * last time the user engaged with it) that is today or later. Past that
 * schedule's last step it is due today. So nothing arrives already overdue,
 * and a proverb that was coming back on Friday still comes back on Friday
 * (or a day or two later, if more than SEED_DUE_PER_DAY fall on that day).
 *
 * Proverbs no longer in the library are kept: content may return, and the
 * record is the user's history.
 *
 * `updatedAt` is the time of that last engagement (not now), and states are
 * marked `seeded`, so a seed never overrides real answers from a backup.
 */
export function seedMastery({ journal, scenarioProgress }: SeedSources, today: DateKey): Record<string, MasteryState> {
  const last = new Map<string, { day: DateKey; at: string }>();
  const engage = (proverbId: string, day: DateKey, at: string) => {
    if (!proverbId) return;
    const seen = last.get(proverbId);
    if (!seen || compareDateKeys(day, seen.day) > 0 || (day === seen.day && at > seen.at)) last.set(proverbId, { day, at });
  };
  for (const entry of journal) if (!isEntryEmpty(entry)) engage(entry.proverbId, entryDay(entry), entry.updatedAt);
  for (const progress of scenarioProgress) if (progress.completed) engage(progress.proverbId, progress.completedOn, progress.updatedAt);

  // Spread due dates so no day gets more than SEED_DUE_PER_DAY: someone with
  // a long history isn't met by a pile of reviews on the first day. The
  // longest-unpractised go first; the rest move to the following days.
  const planned = [...last].map(([proverbId, { day, at }]) => {
    // A date in the future (a clock that was wrong) counts as today.
    const engagedOn = compareDateKeys(day, today) > 0 ? today : day;
    return { proverbId, at, engagedOn, due: seedDueDate(engagedOn, today) };
  });
  planned.sort((a, b) => compareDateKeys(a.due, b.due) || compareDateKeys(a.engagedOn, b.engagedOn) || (a.proverbId < b.proverbId ? -1 : 1));
  const perDay = new Map<DateKey, number>();

  const out: Record<string, MasteryState> = {};
  for (const { proverbId, at, engagedOn, due: plannedDue } of planned) {
    let due = plannedDue;
    while ((perDay.get(due) ?? 0) >= SEED_DUE_PER_DAY) due = addDays(due, 1);
    perDay.set(due, (perDay.get(due) ?? 0) + 1);
    out[proverbId] = {
      proverbId,
      box: 1,
      due,
      lastPractisedOn: engagedOn,
      correctCount: 0,
      missedCount: 0,
      updatedAt: at,
      seeded: true,
    };
  }
  return out;
}

/**
 * The schedule of the old recall card (S1–S5), which brought a reflected-on
 * proverb back this many days after the last reflection. The card is gone
 * (the review session replaced it in S6), but the one-time seed still uses
 * its schedule so a proverb that was coming back on Friday still does.
 * Never change these numbers: seeds already run depend on them.
 */
export const REVIEW_INTERVALS: readonly number[] = [3, 7, 14, 30, 60, 120, 240, 365];

/** The most seeded proverbs that fall due on any one day. */
export const SEED_DUE_PER_DAY = 5;

/** The next day on the old recall schedule that is not in the past. */
export function seedDueDate(engagedOn: DateKey, today: DateKey): DateKey {
  const elapsed = dayNumber(today) - dayNumber(engagedOn);
  const next = REVIEW_INTERVALS.find((days) => days >= elapsed);
  return next === undefined ? today : addDays(engagedOn, next);
}

/* ------------------------------------------------------------------ */
/* Merging (restore)                                                   */
/* ------------------------------------------------------------------ */

/**
 * Which of two copies of a proverb's state to keep. Real answers beat a
 * seed, except a real state still in box 0 (only judgement answers, nothing
 * learned yet), which a seeded box 1 beats. Otherwise the more recently
 * updated copy wins.
 *
 * The winner is kept whole: its counts are its own, not added to the other
 * copy's, because the two copies usually share history (a backup of this
 * same device), and adding would count those answers twice. Attempts are
 * merged separately, so the full answer history is never lost.
 */
export function preferMastery(current: MasteryState, incoming: MasteryState): MasteryState {
  if (!!current.seeded !== !!incoming.seeded) {
    const [seed, real] = current.seeded ? [current, incoming] : [incoming, current];
    return real.box === 0 && seed.box > 0 ? seed : real;
  }
  return Date.parse(incoming.updatedAt) > Date.parse(current.updatedAt) ? incoming : current;
}

export interface LearningMerge {
  record: LearningRecord;
  masteryAdded: number;
  masteryUpdated: number;
  attemptsAdded: number;
}

/**
 * Merge another record into this one without deleting anything: mastery per
 * proverb by `preferMastery`, attempts as a union by id (still capped).
 * This device's seed marker is kept.
 */
export function mergeLearning(current: LearningRecord, incoming: Pick<LearningRecord, 'attempts' | 'mastery'>): LearningMerge {
  const mastery = { ...current.mastery };
  let masteryAdded = 0;
  let masteryUpdated = 0;
  for (const state of Object.values(incoming.mastery)) {
    const existing = mastery[state.proverbId];
    if (!existing) {
      mastery[state.proverbId] = state;
      masteryAdded++;
    } else if (preferMastery(existing, state) !== existing) {
      mastery[state.proverbId] = state;
      masteryUpdated++;
    }
  }

  const have = new Set(current.attempts.map((a) => a.id));
  const added = incoming.attempts.filter((a) => !have.has(a.id));
  const attempts = added.length ? normaliseAttempts([...current.attempts, ...added]) : current.attempts;
  // Only attempts that survive the cap count as added.
  const kept = new Set(attempts.map((a) => a.id));
  const attemptsAdded = new Set(added.filter((a) => kept.has(a.id)).map((a) => a.id)).size;

  return { record: { ...current, attempts, mastery }, masteryAdded, masteryUpdated, attemptsAdded };
}
