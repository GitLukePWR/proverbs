import { isEntryEmpty } from './journal';
import { journeyProgress, reflectedProverbIds, type Journey } from './journeys';
import type { Attempt, MasteryState } from './learning';
import { hasFullWeek, longestRun, proverbCounts } from './progress';
import { isReviewId, reviewSessionId, sessionAnswered, type ReviewSession } from './review';
import type { DateKey, JournalEntry, ScenarioProgress, TopicId } from './types';

/**
 * Achievements: real milestones of practice, all free, never compared with
 * anyone else. Whether one is reached is DERIVED from what is stored (the
 * learning record, the habit ledger, the journal, Wisdom in Action). Only
 * the day each was first noticed is stored, on this device, so it is
 * celebrated once (`storage/achievementStore.ts`). Once noticed, an
 * achievement stays reached, as XP does: deleting an entry or clearing old
 * answers never takes a milestone away.
 */

export const ACHIEVEMENT_IDS = [
  'first-lesson',
  'first-reflection',
  'first-scenario',
  'first-review',
  'week-in-a-row',
  'full-week',
  'first-journey',
  'every-theme',
  'mastered-10',
  'mastered-30',
  'mastered-83',
] as const;
export type AchievementId = (typeof ACHIEVEMENT_IDS)[number];

export const isAchievementId = (value: unknown): value is AchievementId => ACHIEVEMENT_IDS.includes(value as AchievementId);

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  /** What it marks, in the past tense once reached. */
  description: string;
  /** How to reach it, while it is still ahead. */
  hint: string;
}

/** Calm names in UK English. Order is the order shown. Never rename an id. */
export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  { id: 'first-lesson', title: 'First lesson', description: 'You finished your first lesson.', hint: 'Finish a daily lesson.' },
  { id: 'first-reflection', title: 'First reflection', description: 'You wrote your first reflection.', hint: 'Answer a reflection question in your journal.' },
  { id: 'first-scenario', title: 'Wisdom in action', description: 'You worked through your first Wisdom in Action scenario.', hint: 'Work through a Wisdom in Action scenario.' },
  { id: 'first-review', title: 'Coming back round', description: 'You finished your first review.', hint: 'Finish a review when proverbs come round again.' },
  { id: 'week-in-a-row', title: 'Seven days running', description: 'You practised seven days in a row.', hint: 'Practise on seven days in a row. A streak freeze keeps a run going.' },
  { id: 'full-week', title: 'A full week', description: 'You practised every day from Monday to Sunday.', hint: 'Practise on every day of one week, Monday to Sunday.' },
  { id: 'first-journey', title: 'Journey’s end', description: 'You completed your first journey.', hint: 'Reflect on every step of a journey.' },
  { id: 'every-theme', title: 'Every theme explored', description: 'You explored a Wisdom in Action scenario in every theme they cover.', hint: 'Explore a Wisdom in Action scenario in each theme.' },
  { id: 'mastered-10', title: '10 proverbs mastered', description: 'Ten proverbs have settled in for the long term.', hint: 'Keep reviewing until ten proverbs reach Mastered.' },
  { id: 'mastered-30', title: '30 proverbs mastered', description: 'Thirty proverbs have settled in for the long term.', hint: 'Keep reviewing until thirty proverbs reach Mastered.' },
  // 83 is fixed on purpose: the library held 83 studies when this milestone
  // was set. It stays 83 as the library grows, so a milestone once reached
  // is never moved; the id must never change either. The name says where the number comes from.
  { id: 'mastered-83', title: 'A whole library’s worth', description: 'Eighty-three proverbs have settled in: as many as Wize held when this goal was set.', hint: 'Master 83 proverbs, as many as Wize held when this goal was set.' },
];

/** What the achievements are decided from: plain counts, worked out once. */
export interface AchievementFacts {
  lessonsCompleted: number;
  reflections: number;
  scenariosCompleted: number;
  reviewsCompleted: number;
  longestRun: number;
  fullWeek: boolean;
  journeysCompleted: number;
  /** Themes with a completed scenario, and how many themes the scenario library covers. */
  themesExplored: number;
  themesAvailable: number;
  mastered: number;
}

export interface AchievementSources {
  attempts: readonly Attempt[];
  mastery: Readonly<Record<string, MasteryState>>;
  journal: readonly JournalEntry[];
  /** The habit ledger's reflection credit per entry, kept after an entry is deleted. */
  entryXp: Readonly<Record<string, number>>;
  scenarioProgress: readonly ScenarioProgress[];
  /** Days with any practice (from the habit ledger) and days a streak freeze covered. */
  practiceDays: readonly DateKey[];
  coveredDays: readonly DateKey[];
  /** The current review session, if any. */
  reviewSession: ReviewSession | null;
  journeys: readonly Journey[];
  /** Topics of a Wisdom in Action scenario, and every topic the scenario library covers. */
  scenarioTopics: (scenarioId: string) => readonly TopicId[] | undefined;
  scenarioThemes: readonly TopicId[];
  /** How many items a lesson holds, from its id, or null if it can't be known. */
  lessonSize: (lessonId: string) => number | null;
  /** Whether a proverb is still in the library. */
  isKnown?: (proverbId: string) => boolean;
  /** Today: practice days after it (a clock that was wrong) never count. */
  today: DateKey;
}

/** Lessons whose every item has an answer (reviews are counted separately). */
export function completedLessons(attempts: readonly Attempt[], lessonSize: (lessonId: string) => number | null): number {
  const answered = new Map<string, Set<string>>();
  for (const a of attempts) {
    if (!a.lessonId || isReviewId(a.lessonId)) continue;
    let ids = answered.get(a.lessonId);
    if (!ids) answered.set(a.lessonId, (ids = new Set()));
    ids.add(a.id);
  }
  let done = 0;
  for (const [lessonId, ids] of answered) {
    const size = lessonSize(lessonId);
    if (size !== null && size > 0 && ids.size >= size) done++;
  }
  return done;
}

/**
 * Review sessions finished, from the answers kept: a session's id is its day
 * and a hash of its proverbs in order, and its items are answered in that
 * order, so a review whose answered proverbs (in the order first answered)
 * give back its id had every proverb answered. Old sessions count as well as
 * the current one, even after a newer session replaced them.
 */
export function completedReviews(attempts: readonly Attempt[], current: ReviewSession | null): number {
  const byReview = new Map<string, Attempt[]>();
  for (const a of attempts) {
    if (!isReviewId(a.lessonId)) continue;
    let list = byReview.get(a.lessonId!);
    if (!list) byReview.set(a.lessonId!, (list = []));
    list.push(a);
  }
  let done = 0;
  for (const [id, list] of byReview) {
    if (current && current.id === id) {
      if (current.proverbs.length > 0 && sessionAnswered(current, attempts) >= current.proverbs.length) done++;
      continue;
    }
    const date = id.split(':')[1] ?? '';
    const ordered = [...list].sort((a, b) => (a.answeredAt < b.answeredAt ? -1 : a.answeredAt > b.answeredAt ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const proverbs: string[] = [];
    for (const a of ordered) if (!proverbs.includes(a.proverbId)) proverbs.push(a.proverbId);
    if (reviewSessionId(date, proverbs) === id) done++;
  }
  return done;
}

export function achievementFacts(s: AchievementSources): AchievementFacts {
  const reflected = new Set<string>();
  for (const e of s.journal) if (!isEntryEmpty(e)) reflected.add(e.id);
  for (const [id, xp] of Object.entries(s.entryXp)) if (xp > 0) reflected.add(id);

  const completed = s.scenarioProgress.filter((p) => p.completed);
  const available = new Set(s.scenarioThemes);
  const explored = new Set<TopicId>();
  for (const p of completed) for (const t of s.scenarioTopics(p.scenarioId) ?? []) if (available.has(t)) explored.add(t);

  const reflectedProverbs = reflectedProverbIds(s.journal);
  return {
    lessonsCompleted: completedLessons(s.attempts, s.lessonSize),
    reflections: reflected.size,
    scenariosCompleted: completed.length,
    reviewsCompleted: completedReviews(s.attempts, s.reviewSession),
    longestRun: longestRun(s.practiceDays, s.coveredDays, s.today),
    fullWeek: hasFullWeek(s.practiceDays, s.today),
    journeysCompleted: s.journeys.filter((j) => journeyProgress(j, reflectedProverbs).complete).length,
    themesExplored: explored.size,
    themesAvailable: available.size,
    mastered: proverbCounts(s.mastery, s.isKnown).mastered,
  };
}

/** Progress toward one achievement: how far, out of how much. */
function measure(id: AchievementId, f: AchievementFacts): { current: number; target: number } {
  switch (id) {
    case 'first-lesson':
      return { current: f.lessonsCompleted, target: 1 };
    case 'first-reflection':
      return { current: f.reflections, target: 1 };
    case 'first-scenario':
      return { current: f.scenariosCompleted, target: 1 };
    case 'first-review':
      return { current: f.reviewsCompleted, target: 1 };
    case 'week-in-a-row':
      return { current: f.longestRun, target: 7 };
    case 'full-week':
      return { current: f.fullWeek ? 1 : 0, target: 1 };
    case 'first-journey':
      return { current: f.journeysCompleted, target: 1 };
    case 'every-theme':
      return { current: f.themesExplored, target: Math.max(1, f.themesAvailable) };
    case 'mastered-10':
      return { current: f.mastered, target: 10 };
    case 'mastered-30':
      return { current: f.mastered, target: 30 };
    case 'mastered-83':
      // Fixed on purpose, not the library's size (see ACHIEVEMENTS).
      return { current: f.mastered, target: 83 };
  }
}

export interface AchievementStatus extends AchievementDefinition {
  earned: boolean;
  /** The day it was first noticed on this device, if it has been. */
  seenOn: DateKey | null;
  /** Shown as "4 of 10" while a counted milestone is ahead; null for one-off milestones. */
  progress: { current: number; target: number } | null;
}

/**
 * Every achievement with whether it is reached: derived from the facts, or
 * already noticed (`seen`), so a milestone is never taken back.
 */
export function evaluateAchievements(facts: AchievementFacts, seen: Readonly<Partial<Record<AchievementId, DateKey>>> = {}): AchievementStatus[] {
  return ACHIEVEMENTS.map((def) => {
    const { current, target } = measure(def.id, facts);
    const seenOn = seen[def.id] ?? null;
    const earned = current >= target || seenOn !== null;
    return { ...def, earned, seenOn, progress: target > 1 ? { current: Math.min(current, target), target } : null };
  });
}

/** Achievements ahead that are shown before the rest are folded. */
const NEXT_SHOWN = 3;

export interface AchievementGroups {
  /** Reached, the most recent first. */
  reached: AchievementStatus[];
  /** The next few: those at least half-way there, then in the usual order, which runs from easy to hard. */
  next: AchievementStatus[];
  /** Everything else, folded. Never just one: it is shown with the next few instead. */
  later: AchievementStatus[];
}

/**
 * Every achievement in the order to show it: what you have, what is near, and
 * the rest. `run` is the streak now: as in `nextAchievement`, seven days
 * running is not near once the run it counts is over.
 */
export function groupAchievements(statuses: readonly AchievementStatus[], run = Infinity): AchievementGroups {
  // Later in the usual order wins a tie, and one only just reached (not noted yet) leads.
  const when = (a: AchievementStatus) => a.seenOn ?? '9999';
  const reached = statuses
    .filter((a) => a.earned)
    .reverse()
    .sort((a, b) => (when(a) < when(b) ? 1 : when(a) > when(b) ? -1 : 0));
  const near = (a: AchievementStatus) => a.progress !== null && a.progress.current * 2 >= a.progress.target && !(a.id === 'week-in-a-row' && run < a.progress.current);
  const ahead = statuses.filter((a) => !a.earned);
  const ordered = [...ahead.filter(near), ...ahead.filter((a) => !near(a))];
  const shown = ordered.length - NEXT_SHOWN <= 1 ? ordered.length : NEXT_SHOWN;
  return { reached, next: ordered.slice(0, shown), later: ordered.slice(shown) };
}

/**
 * The achievement to point to next, or null when every one is reached. The
 * counted one nearest its end once it is at least half way; otherwise the
 * first still ahead, in the order they are listed.
 *
 * `run` is the streak now. Seven days running counts the best run ever, so
 * once that run is over it is not close, and its count is left out.
 * `journeyShown`: a journey in progress is already on screen, so the
 * achievement for finishing one would say the same thing twice.
 */
export function nextAchievement(statuses: readonly AchievementStatus[], { run, journeyShown = false }: { run: number; journeyShown?: boolean }): AchievementStatus | null {
  const ahead = statuses
    .filter((a) => !a.earned && !(journeyShown && a.id === 'first-journey'))
    .map((a) => (a.id === 'week-in-a-row' && a.progress && run < a.progress.current ? { ...a, progress: null } : a));
  const share = (a: AchievementStatus) => (a.progress ? a.progress.current / a.progress.target : 0);
  let close: AchievementStatus | null = null;
  for (const a of ahead) if (share(a) >= 0.5 && (!close || share(a) > share(close))) close = a;
  return close ?? ahead[0] ?? null;
}

/** Reached but not yet celebrated. */
export function unseenAchievements(statuses: readonly AchievementStatus[]): AchievementStatus[] {
  return statuses.filter((a) => a.earned && a.seenOn === null);
}

/** The toast for newly reached achievements. Calm: one line, no exclamation marks. */
export function achievementToast(reached: readonly Pick<AchievementDefinition, 'title'>[]): string {
  if (reached.length === 1) return `Achievement reached: ${reached[0]!.title}`;
  return `${reached.length} achievements reached`;
}
