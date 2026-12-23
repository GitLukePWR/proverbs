import { compareDateKeys, dayNumber } from './dates';
import { isEntryEmpty } from './journal';
import { journeyProgress, reflectedProverbIds, type Journey } from './journeys';
import { type Attempt, masteryLevel, type MasteryState } from './learning';
import { fullWeeks, longestAway, longestRun, proverbCounts } from './progress';
import { ACHIEVEMENTS, type AchievementDefinition, type AchievementFacts, type AchievementId } from './progression';
import { isReviewId, isReviewSessionId, sessionAnswered, type ReviewSession } from './review';
import type { DateKey, JournalEntry, ScenarioProgress, TopicId } from './types';

/**
 * Achievements: real milestones of practice, all free, never compared with
 * anyone else. What they are and how far each asks is in `progression.ts`.
 * Whether one is reached is DERIVED from what is stored (the
 * learning record, the habit ledger, the journal, Wisdom in Action). Only
 * the day each was first noticed is stored, on this device, so it is
 * celebrated once (`storage/achievementStore.ts`). Once noticed, an
 * achievement stays reached, as XP does: deleting an entry or clearing old
 * answers never takes a milestone away.
 */

export { ACHIEVEMENTS, type AchievementDefinition, type AchievementFacts, type AchievementId } from './progression';

export const ACHIEVEMENT_IDS: readonly AchievementId[] = ACHIEVEMENTS.map((a) => a.id);

export const isAchievementId = (value: unknown): value is AchievementId => ACHIEVEMENT_IDS.includes(value as AchievementId);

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
  /** Days with a reflection, and with an exercise or scenario (from the habit ledger, kept after an entry is deleted). */
  reflectionDays: readonly DateKey[];
  exerciseDays: readonly DateKey[];
  /** The current review session, if any. */
  reviewSession: ReviewSession | null;
  journeys: readonly Journey[];
  /** Topics of a Wisdom in Action scenario, and every topic the scenario library covers. */
  scenarioTopics: (scenarioId: string) => readonly TopicId[] | undefined;
  scenarioThemes: readonly TopicId[];
  /** Topics of a proverb, and every topic in the library. */
  proverbTopics: (proverbId: string) => readonly TopicId[] | undefined;
  topics: readonly TopicId[];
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
    if (isReviewSessionId(id, date, proverbs)) done++;
  }
  return done;
}

/** Every Wisdom in Action scenario offers this many responses. */
const RESPONSES = 3;

/** The most days between the first and last reflection still kept on any one proverb. */
function longestReturn(journal: readonly JournalEntry[], today: DateKey): number {
  const span = new Map<string, { first: DateKey; last: DateKey }>();
  for (const e of journal) {
    if (isEntryEmpty(e) || compareDateKeys(e.writtenOn, today) > 0) continue;
    const s = span.get(e.proverbId);
    if (!s) span.set(e.proverbId, { first: e.writtenOn, last: e.writtenOn });
    else if (compareDateKeys(e.writtenOn, s.first) < 0) s.first = e.writtenOn;
    else if (compareDateKeys(e.writtenOn, s.last) > 0) s.last = e.writtenOn;
  }
  return Math.max(0, ...[...span.values()].map((s) => dayNumber(s.last) - dayNumber(s.first)));
}

export function achievementFacts(s: AchievementSources): AchievementFacts {
  const reflected = new Set<string>();
  for (const e of s.journal) if (!isEntryEmpty(e)) reflected.add(e.id);
  for (const [id, xp] of Object.entries(s.entryXp)) if (xp > 0) reflected.add(id);

  const completed = s.scenarioProgress.filter((p) => p.completed);
  const available = new Set(s.scenarioThemes);
  const explored = new Set<TopicId>();
  for (const p of completed) for (const t of s.scenarioTopics(p.scenarioId) ?? []) if (available.has(t)) explored.add(t);

  const known = Object.values(s.mastery).filter((m) => s.isKnown?.(m.proverbId) ?? true);
  const topics = new Set(s.topics);
  const topicsPractised = new Set(known.flatMap((m) => s.proverbTopics(m.proverbId) ?? []).filter((t) => topics.has(t)));

  // Days after today (a clock that was wrong) never count.
  const upToToday = (days: readonly DateKey[]) => new Set(days.filter((d) => compareDateKeys(d, s.today) <= 0));
  const practised = upToToday(s.practiceDays);
  const wrote = upToToday(s.reflectionDays);
  const exercised = upToToday(s.exerciseDays);
  const plans = s.journal.filter((e) => e.followThrough && e.followThrough.outcome !== 'not-yet').map((e) => e.writtenOn);

  const reflectedProverbs = reflectedProverbIds(s.journal);
  return {
    lessonsCompleted: completedLessons(s.attempts, s.lessonSize),
    reflections: reflected.size,
    scenariosCompleted: completed.length,
    reviewsCompleted: completedReviews(s.attempts, s.reviewSession),
    longestRun: longestRun(s.practiceDays, s.coveredDays, s.today),
    fullWeeks: fullWeeks(s.practiceDays, s.today),
    journeysCompleted: s.journeys.filter((j) => journeyProgress(j, reflectedProverbs).complete).length,
    themesExplored: explored.size,
    themesAvailable: available.size,
    ...proverbCounts(s.mastery, s.isKnown),
    topicsPractised: topicsPractised.size,
    topicsAvailable: topics.size,
    practiceDays: practised.size,
    reflectionDays: wrote.size,
    wholeDays: [...wrote].filter((d) => exercised.has(d)).length,
    planDays: upToToday(plans).size,
    longestAway: longestAway(s.practiceDays, s.today),
    longestReturn: longestReturn(s.journal, s.today),
    monthsPractised: new Set([...practised].map((d) => d.slice(5, 7))).size,
    scenariosAllOpened: completed.filter((p) => new Set(p.viewedOptionIds).size >= RESPONSES).length,
    masteredAfterMiss: known.filter((m) => masteryLevel(m) === 5 && m.missedCount > 0).length,
  };
}

export interface AchievementStatus extends AchievementDefinition {
  earned: boolean;
  /** The day it was first noticed on this device, if it has been. */
  seenOn: DateKey | null;
  /** It was already reached when Wize gained it, so `seenOn` is not the day it was reached. */
  undated: boolean;
  /** Shown as "4 of 10" while a counted milestone is ahead; null for one-off milestones. */
  progress: { current: number; target: number } | null;
}

/**
 * Every achievement with whether it is reached: derived from the facts, or
 * already noticed (`seen`), so a milestone is never taken back.
 */
export function evaluateAchievements(facts: AchievementFacts, seen: Readonly<Partial<Record<AchievementId, DateKey>>> = {}, undated: readonly AchievementId[] = []): AchievementStatus[] {
  return ACHIEVEMENTS.map((def) => {
    const current = facts[def.counts];
    // A target that is another count (every theme, every topic) is never met by there being none.
    const target = typeof def.target === 'number' ? def.target : Math.max(1, facts[def.target]);
    const seenOn = seen[def.id] ?? null;
    const earned = current >= target || seenOn !== null;
    return { ...def, earned, seenOn, undated: undated.includes(def.id), progress: target > 1 && !def.hidden ? { current: Math.min(current, target), target } : null };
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
  /** Hidden ones still to find. Only how many there are is ever shown. */
  hidden: number;
}

/**
 * What to show ahead: of each set, only the next one, and never a hidden
 * one. `run` is the streak now. "Days running" counts the best run ever, so
 * once that run is over it is not close, and its count is left out.
 */
function ahead(statuses: readonly AchievementStatus[], run: number): AchievementStatus[] {
  const sets = new Set<string>();
  return statuses
    .filter((a) => {
      if (a.earned || a.hidden) return false;
      if (a.set === undefined) return true;
      if (sets.has(a.set)) return false;
      sets.add(a.set);
      return true;
    })
    .map((a) => ({ ...a, progress: progressNow(a, run) }));
}

/** How far along it is, unless it counts days in a row and that run is over: the next one starts from one. */
export const progressNow = (a: AchievementStatus, run: number): AchievementStatus['progress'] =>
  a.counts === 'longestRun' && a.progress && run < a.progress.current ? null : a.progress;

/** The one after this in its set, or null for the last (or one that stands alone). */
export function followingInSet(a: AchievementDefinition): AchievementDefinition | null {
  if (a.set === undefined) return null;
  const set = ACHIEVEMENTS.filter((b) => b.set === a.set);
  return set[set.findIndex((b) => b.id === a.id) + 1] ?? null;
}

/** Every achievement in the order to show it: what you have, what is near, and the rest. */
export function groupAchievements(statuses: readonly AchievementStatus[], run = Infinity): AchievementGroups {
  // Later in the usual order wins a tie. One only just reached (not noted yet) leads, and those with no day of their own come last.
  const when = (a: AchievementStatus) => (a.undated ? '' : (a.seenOn ?? '9999'));
  const reached = statuses
    .filter((a) => a.earned)
    .reverse()
    .sort((a, b) => (when(a) < when(b) ? 1 : when(a) > when(b) ? -1 : 0));
  const near = (a: AchievementStatus) => a.progress !== null && a.progress.current * 2 >= a.progress.target;
  const toCome = ahead(statuses, run);
  const ordered = [...toCome.filter(near), ...toCome.filter((a) => !near(a))];
  const shown = ordered.length - NEXT_SHOWN <= 1 ? ordered.length : NEXT_SHOWN;
  return { reached, next: ordered.slice(0, shown), later: ordered.slice(shown), hidden: statuses.filter((a) => a.hidden && !a.earned).length };
}

/**
 * The achievement to point to next, or null when there is none to point to.
 * The counted one nearest its end once it is at least half way; otherwise
 * the first still ahead, in the order they are listed.
 *
 * `journeyShown`: a journey in progress is already on screen, so the
 * achievement for finishing one would say the same thing twice.
 */
export function nextAchievement(statuses: readonly AchievementStatus[], { run, journeyShown = false }: { run: number; journeyShown?: boolean }): AchievementStatus | null {
  const toCome = ahead(statuses, run).filter((a) => !(journeyShown && a.set === 'journeys'));
  const share = (a: AchievementStatus) => (a.progress ? a.progress.current / a.progress.target : 0);
  let close: AchievementStatus | null = null;
  for (const a of toCome) if (share(a) >= 0.5 && (!close || share(a) > share(close))) close = a;
  return close ?? toCome[0] ?? null;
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

/** The one message when Wize gains achievements someone has already reached. */
export function alreadyReachedToast(count: number): string {
  return count === 1 ? 'A new achievement, and you’d already reached it' : `${count} new achievements you’d already reached`;
}
