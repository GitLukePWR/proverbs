import type { Difficulty, ReviewRequest } from './exercises';
import { lessonAttemptId } from './lessonRun';
import { compareDateKeys, dayNumber, fromDateKey } from './dates';
import { dueItems, masteryLevel, type Attempt, type MasteryLevel, type MasteryState } from './learning';
import type { DateKey, TopicId } from './types';

/**
 * Review: proverbs already learned come back as a short session just as
 * they start to fade. Pure, so the review screen stays thin and a native app
 * can reuse it as it is.
 *
 * - **What is due** comes from the learning record's Leitner boxes
 *   (`domain/learning.ts`): a proverb is due on its day, and fading once
 *   that day has passed. A missed answer is due again the next day.
 * - **A session** fixes its proverbs (and their boxes, which choose the
 *   item types) when it starts, and is stored as it is
 *   (`storage/reviewStore.ts`), so answering never changes it mid-way and
 *   a reload rebuilds exactly the same items.
 * - **Answers** are recorded in the learning record like a lesson's, with
 *   the session id as `lessonId` and `reviewAttemptId` as the attempt id,
 *   so each is recorded once and the place to resume is read back from the
 *   record.
 * - **The free limit**: up to FREE_DAILY_REVIEWS proverbs a day, behind one
 *   function (`reviewAllowance`) that takes an `unlimited` flag.
 */

/** Proverbs a free user can review each day (roadmap §4). */
export const FREE_DAILY_REVIEWS = 5;
/** The most proverbs in one session when reviews are unlimited; more can follow in another. */
export const MAX_REVIEW_SESSION = 10;
/**
 * The difficulty of a session stored before S10 (which had none): standard.
 * New sessions keep the learner's level when they start (`adaptiveLevel`).
 */
export const REVIEW_DIFFICULTY: Difficulty = 2;

const PREFIX = 'review:';

/** Whether a lesson id (an attempt's `lessonId`) belongs to a review session. */
export const isReviewId = (lessonId: string | undefined): boolean => !!lessonId && lessonId.startsWith(PREFIX);

/**
 * The attempt id for an item in a review: the lesson scheme itself
 * (`lessonAttemptId`), so the player resumes a review exactly as it
 * resumes a lesson and the two can never drift apart.
 */
export const reviewAttemptId: (sessionId: string, itemId: string) => string = lessonAttemptId;

/** The proverbs answered in review sessions on `date`. */
export function reviewedOn(attempts: readonly Attempt[], date: DateKey): Set<string> {
  const out = new Set<string>();
  for (const a of attempts) if (a.dateKey === date && isReviewId(a.lessonId)) out.add(a.proverbId);
  return out;
}

/* ------------------------------------------------------------------ */
/* The daily allowance                                                 */
/* ------------------------------------------------------------------ */

export interface ReviewAllowance {
  /** Proverbs that may still be reviewed today (Infinity when unlimited). */
  remaining: number;
  /** How many of the due proverbs the next session takes. */
  take: number;
  /** Due proverbs left for another day because of the limit. */
  held: number;
}

/**
 * How many due proverbs the next session may take. Free: up to
 * FREE_DAILY_REVIEWS a day, counting those already reviewed today.
 * Unlimited (premium): every due proverb, MAX_REVIEW_SESSION at a time.
 *
 * The caller passes `unlimited` from the entitlement layer (`useReview`
 * reads it through `usePremium`, feature `unlimitedReview`).
 */
export function reviewAllowance({ due, reviewedToday, unlimited = false }: { due: number; reviewedToday: number; unlimited?: boolean }): ReviewAllowance {
  const dueCount = Math.max(0, Math.floor(due) || 0);
  const remaining = unlimited ? Infinity : Math.max(0, FREE_DAILY_REVIEWS - Math.max(0, Math.floor(reviewedToday) || 0));
  const take = Math.min(dueCount, remaining, unlimited ? MAX_REVIEW_SESSION : FREE_DAILY_REVIEWS);
  return { remaining, take, held: unlimited ? 0 : dueCount - Math.min(dueCount, remaining) };
}

/* ------------------------------------------------------------------ */
/* Choosing what to review                                             */
/* ------------------------------------------------------------------ */

const byId = (a: MasteryState, b: MasteryState) => (a.proverbId < b.proverbId ? -1 : a.proverbId > b.proverbId ? 1 : 0);
const missRate = (s: MasteryState) => {
  const answered = s.correctCount + s.missedCount;
  return answered === 0 ? 0 : s.missedCount / answered;
};

/**
 * The standard review: due proverbs, the most overdue (most faded) first,
 * then the least secure. A recently missed proverb is due the next day, so
 * missed and fading proverbs both come first. See `dueItems`.
 */
export function selectDue(states: Iterable<MasteryState>, today: DateKey, limit = Infinity): MasteryState[] {
  return dueItems(states, today, limit);
}

/**
 * Premium "weakest first": every learned proverb (box 1 and up), whether
 * due or not, the least secure first: lowest box, then the highest share of
 * missed answers, then those due (the most overdue first). A correct answer before a proverb
 * is due never moves its box (see `applyResult`), so extra practice can
 * never skip its spacing.
 */
export function weakestFirst(states: Iterable<MasteryState>, today: DateKey, limit = Infinity): MasteryState[] {
  const learned = [...states].filter((s) => s.box > 0);
  learned.sort(
    (a, b) =>
      a.box - b.box ||
      missRate(b) - missRate(a) ||
      Number(compareDateKeys(b.due, today) <= 0) - Number(compareDateKeys(a.due, today) <= 0) ||
      dayNumber(a.due) - dayNumber(b.due) ||
      byId(a, b),
  );
  return take(learned, limit);
}

/**
 * Premium topic drill: learned proverbs in one topic, due ones first (most
 * overdue first), then the weakest of the rest.
 */
export function topicDrill(
  states: Iterable<MasteryState>,
  topicsOf: (proverbId: string) => readonly TopicId[] | undefined,
  topic: TopicId,
  today: DateKey,
  limit = Infinity,
): MasteryState[] {
  const inTopic = [...states].filter((s) => s.box > 0 && (topicsOf(s.proverbId) ?? []).includes(topic));
  const due = selectDue(inTopic, today);
  const dueIds = new Set(due.map((s) => s.proverbId));
  const rest = weakestFirst(
    inTopic.filter((s) => !dueIds.has(s.proverbId)),
    today,
  );
  return take([...due, ...rest], limit);
}

/** The most proverbs in a "weakest first" or topic drill session. */
export const DRILL_SIZE = 5;

/** A premium practice session chosen by the learner rather than by what is due. */
export type ReviewDrill = { kind: 'weakest' } | { kind: 'topic'; topic: TopicId };

/** The proverbs a drill takes, in order. */
export function drillStates(
  states: Iterable<MasteryState>,
  drill: ReviewDrill,
  today: DateKey,
  topicsOf: (proverbId: string) => readonly TopicId[] | undefined,
  limit = DRILL_SIZE,
): MasteryState[] {
  return drill.kind === 'weakest' ? weakestFirst(states, today, limit) : topicDrill(states, topicsOf, drill.topic, today, limit);
}

/** Topics with at least one learned proverb, the most first (then by id), for choosing a drill. */
export function drillTopics(states: Iterable<MasteryState>, topicsOf: (proverbId: string) => readonly TopicId[] | undefined): { topic: TopicId; count: number }[] {
  const counts = new Map<TopicId, number>();
  for (const s of states) {
    if (s.box <= 0) continue;
    for (const t of new Set(topicsOf(s.proverbId) ?? [])) counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  return [...counts].map(([topic, count]) => ({ topic, count })).sort((a, b) => b.count - a.count || (a.topic < b.topic ? -1 : a.topic > b.topic ? 1 : 0));
}

function take<T>(items: T[], limit: number): T[] {
  if (Number.isNaN(limit) || limit >= items.length) return items;
  return items.slice(0, Math.max(0, Math.floor(limit)));
}

/* ------------------------------------------------------------------ */
/* Sessions                                                            */
/* ------------------------------------------------------------------ */

/** One proverb in a session, with its box when the session started. */
export interface ReviewItemSpec {
  proverbId: string;
  box: number;
}

/** A review session, fixed when it starts. */
export interface ReviewSession {
  /** `review:<date>:deeper:<hash of the proverbs>`. Also the lesson id its answers are recorded with. */
  id: string;
  /** The day it was started for; answers count towards the day they are given. */
  date: DateKey;
  proverbs: ReviewItemSpec[];
  /** ISO timestamp. */
  startedAt: string;
  /**
   * How demanding its items are, fixed when it starts so a reload rebuilds
   * the same items. Sessions stored before S10 have none (standard).
   */
  difficulty?: Difficulty;
}

function hashText(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

/**
 * Marks a session whose items ask why, where and what about (`ReviewRequest.deeper`).
 * Sessions stored before it have none and keep the items they started with.
 */
const DEEPER = 'deeper:';

/**
 * The id of a session: the day and a hash of its proverbs. The same set on
 * the same day gets the same id, so if the stored session is ever lost, the
 * answers already recorded are still found and the review resumes.
 */
export const reviewSessionId = (date: DateKey, proverbIds: readonly string[]) => `${PREFIX}${date}:${DEEPER}${hashText(proverbIds.join(','))}`;

/** Whether an id is the one for these proverbs on this day, in either form. */
export const isReviewSessionId = (id: string, date: DateKey, proverbIds: readonly string[]) =>
  id === reviewSessionId(date, proverbIds) || id === `${PREFIX}${date}:${hashText(proverbIds.join(','))}`;

/** A new session over the chosen states, in their order. */
export function createReviewSession(
  date: DateKey,
  chosen: readonly Pick<MasteryState, 'proverbId' | 'box'>[],
  at: string,
  difficulty: Difficulty = REVIEW_DIFFICULTY,
): ReviewSession {
  const seen = new Set<string>();
  const proverbs: ReviewItemSpec[] = [];
  for (const s of chosen) {
    if (seen.has(s.proverbId)) continue;
    seen.add(s.proverbId);
    proverbs.push({ proverbId: s.proverbId, box: s.box });
  }
  return { id: reviewSessionId(date, proverbs.map((p) => p.proverbId)), date, proverbs, startedAt: at, difficulty };
}

/** What the exercise engine needs to build the session's items (seeded by its id). */
export function reviewRequest(session: ReviewSession): ReviewRequest {
  return { id: session.id, proverbs: session.proverbs, seed: session.id, difficulty: session.difficulty ?? REVIEW_DIFFICULTY, deeper: session.id.startsWith(`${PREFIX}${session.date}:${DEEPER}`) };
}

/** Proverbs of a session answered so far (one item each), from the record. */
export function sessionAnswered(session: ReviewSession, attempts: readonly Attempt[]): number {
  const ids = new Set(session.proverbs.map((p) => p.proverbId));
  const answered = new Set<string>();
  for (const a of attempts) if (a.lessonId === session.id && ids.has(a.proverbId)) answered.add(a.proverbId);
  return answered.size;
}

/* ------------------------------------------------------------------ */
/* Status                                                              */
/* ------------------------------------------------------------------ */

export type ReviewStatus =
  /** A session started today and not finished. */
  | { kind: 'in-progress'; session: ReviewSession; answered: number; total: number }
  /** Something is due and today's allowance has room: `count` for the next session, of `due`. */
  | { kind: 'ready'; count: number; due: number; reviewedToday: number }
  /** Still due, but today's allowance is used up. */
  | { kind: 'limit'; reviewedToday: number; due: number }
  /** Reviewed today and nothing else is due. */
  | { kind: 'done'; reviewedToday: number }
  /** Nothing due and nothing reviewed today. */
  | { kind: 'empty'; learned: number; nextDue: DateKey | null };

export interface ReviewStatusInput {
  mastery: Readonly<Record<string, MasteryState>>;
  attempts: readonly Attempt[];
  /** The stored session, if any. */
  session: ReviewSession | null;
  today: DateKey;
  /** Premium (S11). Defaults to the free allowance. */
  unlimited?: boolean;
  /** Proverbs still in the library; others are kept in the record but never reviewed. */
  isKnown?: (proverbId: string) => boolean;
}

/** Where review stands today, for the Review screen and the card on Today. */
export function reviewStatus({ mastery, attempts, session, today, unlimited = false, isKnown = () => true }: ReviewStatusInput): ReviewStatus {
  if (session && session.date === today) {
    const known = { ...session, proverbs: session.proverbs.filter((p) => isKnown(p.proverbId)) };
    const answered = sessionAnswered(known, attempts);
    if (known.proverbs.length > 0 && answered < known.proverbs.length) return { kind: 'in-progress', session, answered, total: known.proverbs.length };
  }
  const states = Object.values(mastery).filter((s) => isKnown(s.proverbId));
  const due = selectDue(states, today).length;
  const reviewedToday = reviewedOn(attempts, today).size;
  const { take: count } = reviewAllowance({ due, reviewedToday, unlimited });
  if (count > 0) return { kind: 'ready', count, due, reviewedToday };
  if (due > 0) return { kind: 'limit', reviewedToday, due };
  if (reviewedToday > 0) return { kind: 'done', reviewedToday };
  return { kind: 'empty', learned: states.filter((s) => s.box > 0).length, nextDue: nextDueDate(states, today) };
}

/** The proverbs the next session takes, in order (the most in need first). */
export function nextSessionStates(input: ReviewStatusInput): MasteryState[] {
  const { mastery, attempts, today, unlimited = false, isKnown = () => true } = input;
  const states = Object.values(mastery).filter((s) => isKnown(s.proverbId));
  const due = selectDue(states, today);
  const { take: count } = reviewAllowance({ due: due.length, reviewedToday: reviewedOn(attempts, today).size, unlimited });
  return due.slice(0, count);
}

/** The first day after today on which a learned proverb falls due, or null. */
export function nextDueDate(states: Iterable<MasteryState>, today: DateKey): DateKey | null {
  let next: DateKey | null = null;
  for (const s of states) {
    if (s.box === 0 || compareDateKeys(s.due, today) <= 0) continue;
    if (next === null || compareDateKeys(s.due, next) < 0) next = s.due;
  }
  return next;
}

/** A rough time for a review: about 25 seconds a proverb. */
export const reviewMinutes = (count: number) => Math.max(1, Math.round((count * 25) / 60));

/* ------------------------------------------------------------------ */
/* Mastery for display                                                 */
/* ------------------------------------------------------------------ */

/** A proverb's mastery level: New (0) when it has no state yet. */
export function masteryOf(mastery: Readonly<Record<string, MasteryState>>, proverbId: string): MasteryLevel {
  const state = mastery[proverbId];
  return state ? masteryLevel(state) : 0;
}

/** A proverb's level if it has been practised, otherwise undefined (lists show levels only for those). */
export function practisedLevel(mastery: Readonly<Record<string, MasteryState>>, proverbId: string): MasteryLevel | undefined {
  const state = mastery[proverbId];
  return state ? masteryLevel(state) : undefined;
}

/** How many proverbs are at each level (only proverbs with a state, and only those still known). */
export function masteryCounts(
  mastery: Readonly<Record<string, MasteryState>>,
  isKnown: (proverbId: string) => boolean = () => true,
): Record<MasteryLevel, number> {
  const counts: Record<MasteryLevel, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const s of Object.values(mastery)) if (isKnown(s.proverbId)) counts[masteryLevel(s)]++;
  return counts;
}

/** "Thursday" within the next week, otherwise "Thursday 17 December", for when the next review comes round. */
export function nextDueLabel(due: DateKey, today: DateKey, locale?: string): string {
  const date = fromDateKey(due);
  const days = dayNumber(due) - dayNumber(today);
  if (days === 1) return 'tomorrow';
  if (days < 7) return date.toLocaleDateString(locale, { weekday: 'long' });
  return date.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
}

/** One encouraging line under the review's finish heading. Never a verdict on the learner. */
export function reviewCompleteMessage(summary: { accuracy: number | null }): string {
  if (summary.accuracy === null) return 'Each one had another look. That is what keeps them.';
  if (summary.accuracy === 100) return 'Every one came back to you. They will return later, further apart.';
  if (summary.accuracy >= 60) return 'Most came back to you. Any that slipped will return tomorrow.';
  return 'Some had faded, which is what review is for. They will come back tomorrow for another look.';
}

/** The calm words for the free daily limit: what was done, and that the rest will come. Never a hard sell. */
export const reviewLimitMessage = (reviewedToday: number) => `${reviewedToday} reviewed today. More will come round tomorrow.`;

/** The short state for the Review link in Explore. */
export function reviewLinkLabel(status: ReviewStatus): string {
  switch (status.kind) {
    case 'ready':
      return `${status.count} to review`;
    case 'in-progress':
      return 'Review under way';
    case 'limit':
    case 'done':
      return 'Done for today';
    case 'empty':
      return 'Nothing due';
  }
}

/** "About 2 minutes" for a review of `count` proverbs. */
export function reviewTime(count: number): string {
  const minutes = reviewMinutes(count);
  return `About ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
}
