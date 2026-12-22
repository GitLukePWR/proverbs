import { addDays, compareDateKeys, dayNumber, fromDateKey, isValidDateKey } from './dates';
import { isEntryEmpty } from './journal';
import { type Attempt, type MasteryLevel, masteryLevel, type MasteryState } from './learning';
import type { DailyXp } from './habit';
import type { DateKey, JournalEntry, TopicId } from './types';

/**
 * The Progress screen's numbers. Pure: everything is worked out from what
 * is already stored (the habit ledger's XP per day and covered days, the
 * learning record, the journal), so there is nothing new to keep in step.
 * XP, levels and the streak come from `domain/habit.ts` and are never
 * recomputed here.
 *
 * Days are local calendar days (`DateKey`) throughout, exactly as they were
 * recorded, so a time-zone change never moves an answer to another day.
 */

/* ------------------------------------------------------------------ */
/* What is free                                                        */
/* ------------------------------------------------------------------ */

export interface ProgressAccess {
  /** XP over time, mastery by topic, accuracy, the history calendar and reflection themes. */
  detailedStats: boolean;
}

/**
 * The one place the free/premium line for Progress is drawn (roadmap §4):
 * the summary and every achievement are free; the detailed stats are
 * premium (feature `detailedStats`; the screen passes the entitlement).
 */
export function progressAccess(premium = false): ProgressAccess {
  return { detailedStats: premium === true };
}

/* ------------------------------------------------------------------ */
/* Weeks                                                               */
/* ------------------------------------------------------------------ */

/** The Monday on or before `day` (weeks run Monday to Sunday, as in the UK). */
export function weekStart(day: DateKey): DateKey {
  const weekday = (fromDateKey(day).getDay() + 6) % 7; // Monday 0 … Sunday 6
  return addDays(day, -weekday);
}

export type DayState = 'practised' | 'covered' | 'rest' | 'future';

export interface DayCell {
  day: DateKey;
  xp: number;
  /** Practised (any XP), covered by a streak freeze, a rest day, or still to come. */
  state: DayState;
}

function cell(day: DateKey, daily: DailyXp, covered: ReadonlySet<DateKey>, today: DateKey): DayCell {
  const xp = daily[day] ?? 0;
  if (compareDateKeys(day, today) > 0) return { day, xp: 0, state: 'future' };
  return { day, xp, state: xp > 0 ? 'practised' : covered.has(day) ? 'covered' : 'rest' };
}

/**
 * This week, Monday to Sunday: each day's XP and whether it was practised.
 * `weekOf` shows the week of another day instead (a past day on Today), with
 * days after `today` still to come. Every week view (Progress, Today's Done
 * panel) reads practice from here, so a day counts the same everywhere: any
 * practice, as for the streak.
 */
export function thisWeek(daily: DailyXp, covered: ReadonlySet<DateKey>, today: DateKey, weekOf: DateKey = today): DayCell[] {
  const start = weekStart(weekOf);
  return Array.from({ length: 7 }, (_, i) => cell(addDays(start, i), daily, covered, today));
}

/**
 * The history calendar: `weeks` whole weeks, Monday to Sunday, ending with
 * this week (oldest first). Days after today are `future`.
 */
export function historyCalendar(daily: DailyXp, covered: ReadonlySet<DateKey>, today: DateKey, weeks = 12): DayCell[][] {
  const first = addDays(weekStart(today), -7 * (Math.max(1, Math.floor(weeks)) - 1));
  return Array.from({ length: Math.max(1, Math.floor(weeks)) }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => cell(addDays(first, w * 7 + d), daily, covered, today)),
  );
}

/* ------------------------------------------------------------------ */
/* XP over time                                                        */
/* ------------------------------------------------------------------ */

export interface DayXp {
  day: DateKey;
  xp: number;
}

/** XP for each of the last `days` days, today last. Days with nothing are 0. */
export function xpSeries(daily: DailyXp, today: DateKey, days = 30): DayXp[] {
  const n = Math.max(1, Math.floor(days));
  return Array.from({ length: n }, (_, i) => {
    const day = addDays(today, i - n + 1);
    return { day, xp: Math.max(0, daily[day] ?? 0) };
  });
}

/** A clean top for a bar chart's scale: the next of 10, 20, 30, 40, 50, 60, 80, 100, … at or above `max`. */
export function niceMax(max: number): number {
  if (!(max > 0)) return 10;
  const steps = [10, 20, 30, 40, 50, 60, 80, 100];
  for (const s of steps) if (max <= s) return s;
  return Math.ceil(max / 50) * 50;
}

/* ------------------------------------------------------------------ */
/* Practice days                                                       */
/* ------------------------------------------------------------------ */

/** Readable days up to and including today: a day after today (a clock that was wrong) never counts. */
const upTo = (days: Iterable<DateKey>, today: DateKey) => new Set([...days].filter((d) => isValidDateKey(d) && compareDateKeys(d, today) <= 0));

/**
 * The longest run of practice days ever, in the same terms as the streak:
 * days covered by a streak freeze keep a run going but don't add to it.
 * Days after `today` are ignored.
 */
export function longestRun(practiceDays: Iterable<DateKey>, coveredDays: Iterable<DateKey>, today: DateKey): number {
  const practised = upTo(practiceDays, today);
  const covered = upTo(coveredDays, today);
  const days = [...practised].sort(compareDateKeys);
  let best = 0;
  let run = 0;
  let previous: DateKey | null = null;
  for (const day of days) {
    if (previous !== null) {
      let joined = true;
      for (let d = addDays(previous, 1); compareDateKeys(d, day) < 0; d = addDays(d, 1)) {
        if (!covered.has(d)) {
          joined = false;
          break;
        }
      }
      run = joined ? run + 1 : 1;
    } else {
      run = 1;
    }
    best = Math.max(best, run);
    previous = day;
  }
  return best;
}

/** How many whole weeks, Monday to Sunday, were practised on every day (a freeze-covered day is not practice). */
export function fullWeeks(practiceDays: Iterable<DateKey>, today: DateKey): number {
  const practised = upTo(practiceDays, today);
  const mondays = new Set([...practised].map(weekStart));
  return [...mondays].filter((monday) => Array.from({ length: 7 }, (_, i) => addDays(monday, i)).every((d) => practised.has(d))).length;
}

/** The most whole days missed between one day of practice and the next. */
export function longestAway(practiceDays: Iterable<DateKey>, today: DateKey): number {
  const days = [...upTo(practiceDays, today)].sort(compareDateKeys);
  return Math.max(0, ...days.slice(1).map((d, i) => dayNumber(d) - dayNumber(days[i]!) - 1));
}

/* ------------------------------------------------------------------ */
/* Proverbs                                                            */
/* ------------------------------------------------------------------ */

export interface ProverbCounts {
  /** Proverbs with any learning progress (practised in a lesson, review, reflection or scenario). */
  practised: number;
  /** Strong or Mastered. */
  strong: number;
  /** At the top level, Mastered. */
  mastered: number;
}

/** Practised, strong and mastered proverbs, counting only those still in the library. */
export function proverbCounts(mastery: Readonly<Record<string, MasteryState>>, isKnown: (id: string) => boolean = () => true): ProverbCounts {
  let practised = 0;
  let strong = 0;
  let mastered = 0;
  for (const s of Object.values(mastery)) {
    if (!isKnown(s.proverbId)) continue;
    practised++;
    if (masteryLevel(s) >= 4) strong++;
    if (masteryLevel(s) === 5) mastered++;
  }
  return { practised, strong, mastered };
}

export interface TopicMastery {
  topic: TopicId;
  /** Studies in the library on this topic. */
  total: number;
  /** Strong or Mastered (levels 4–5). */
  strong: number;
  /** Learning, Familiar or Growing (levels 1–3). */
  learning: number;
  /** Not yet learned (New, or never practised). */
  notYet: number;
}

/** For each topic, how many of its studies are strong, still being learned, or not yet started. A study on two topics counts in both. */
export function masteryByTopic(
  mastery: Readonly<Record<string, MasteryState>>,
  studies: readonly { id: string; topics: readonly TopicId[] }[],
  topics: readonly TopicId[],
): TopicMastery[] {
  const rows = new Map<TopicId, TopicMastery>(topics.map((topic) => [topic, { topic, total: 0, strong: 0, learning: 0, notYet: 0 }]));
  for (const study of studies) {
    const state = mastery[study.id];
    const level: MasteryLevel = state ? masteryLevel(state) : 0;
    for (const topic of new Set(study.topics)) {
      const row = rows.get(topic);
      if (!row) continue;
      row.total++;
      if (level >= 4) row.strong++;
      else if (level >= 1) row.learning++;
      else row.notYet++;
    }
  }
  return [...rows.values()];
}

/* ------------------------------------------------------------------ */
/* Accuracy                                                            */
/* ------------------------------------------------------------------ */

export interface WeekAccuracy {
  /** The Monday the week starts. */
  week: DateKey;
  correct: number;
  /** Answers that could be right or wrong (judgement items are left out). */
  graded: number;
  /** Whole per cent, or null when nothing was graded that week. */
  accuracy: number | null;
}

/**
 * Accuracy for each of the last `weeks` weeks (this one last), from the
 * answers kept in the learning record. Judgement items, which are never
 * right or wrong, are left out. Weeks are by each answer's own local day.
 */
export function accuracyByWeek(attempts: readonly Pick<Attempt, 'correct' | 'dateKey'>[], today: DateKey, weeks = 6): WeekAccuracy[] {
  const n = Math.max(1, Math.floor(weeks));
  const current = weekStart(today);
  const rows: WeekAccuracy[] = Array.from({ length: n }, (_, i) => ({ week: addDays(current, -7 * (n - 1 - i)), correct: 0, graded: 0, accuracy: null }));
  const first = dayNumber(rows[0]!.week);
  for (const a of attempts) {
    if (a.correct === null || !isValidDateKey(a.dateKey) || compareDateKeys(a.dateKey, today) > 0) continue;
    const index = Math.floor((dayNumber(a.dateKey) - first) / 7);
    const row = rows[index];
    if (!row) continue;
    row.graded++;
    if (a.correct) row.correct++;
  }
  for (const row of rows) row.accuracy = row.graded ? Math.round((row.correct / row.graded) * 100) : null;
  return rows;
}

/* ------------------------------------------------------------------ */
/* Reflection themes                                                   */
/* ------------------------------------------------------------------ */

export interface ThemeCount {
  topic: TopicId;
  entries: number;
}

/**
 * How many reflections touch each topic, by the topics of the proverb each
 * entry is about. Only `proverbId` and whether an entry has anything in it
 * are read: journal text is never analysed. Most first, then in topic
 * order; topics with none are left out.
 */
export function reflectionThemes(
  journal: readonly JournalEntry[],
  topicsOf: (proverbId: string) => readonly TopicId[] | undefined,
  order: readonly TopicId[],
): ThemeCount[] {
  const counts = new Map<TopicId, number>();
  for (const entry of journal) {
    if (isEntryEmpty(entry)) continue;
    for (const topic of new Set(topicsOf(entry.proverbId) ?? [])) counts.set(topic, (counts.get(topic) ?? 0) + 1);
  }
  return order.filter((t) => (counts.get(t) ?? 0) > 0).map((topic) => ({ topic, entries: counts.get(topic)! })).sort((a, b) => b.entries - a.entries);
}

/**
 * Progress in one plain sentence: "4 days in a row, 14 reflections written."
 * The first two that have something to say, so it stays short, or null when
 * none has. One day is not yet a run, so it is left to its tile.
 */
export function progressSentence({ streak, reflections, practised }: { streak: number; reflections: number; practised: number }): string | null {
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const parts = [
    streak > 1 && `${streak} days in a row`,
    reflections > 0 && `${count(reflections, 'reflection', 'reflections')} written`,
    practised > 0 && `${count(practised, 'proverb', 'proverbs')} practised`,
  ].filter((part) => part !== false);
  return parts.length > 0 ? `${parts.slice(0, 2).join(', ')}.` : null;
}
