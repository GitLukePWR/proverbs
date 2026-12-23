import { startedDifficulty } from './difficulty';
import { DEEPER_PREFIX, type Difficulty, type LessonRequest } from './exercises';
import type { Journey } from './journeys';
import type { Attempt, MasteryLevel, MasteryState } from './learning';
import { masteryLevel } from './learning';
import type { DateKey, JournalEntry, TopicId } from './types';

/**
 * The Learn path: every study in the library, once, as a sequence of units.
 * Units are the journeys first (in their order), then curated themes for the
 * studies no journey covers, then (only if the library has grown past the
 * curated themes) one unit per topic for anything still left over. Each node
 * is one proverb and opens its own lesson.
 *
 * Everything on the path is derived: the units from content, progress from
 * the learning record, access from a premium flag and today's proverb. Nothing
 * new is stored, so there is nothing to migrate, sync or back up.
 */

export interface PathNode {
  proverbId: string;
  /** A short angle on the step (journeys and themes). Absent for leftover studies. */
  title?: string;
}

export type PathUnitKind = 'journey' | 'theme';

export interface PathUnit {
  /** Stable: the journey id, or a theme id (`th-…`, or `more-<topic>` for leftovers). */
  id: string;
  kind: PathUnitKind;
  title: string;
  topic: TopicId;
  summary: string;
  nodes: PathNode[];
}

/** A curated theme: the same shape as a journey's content, without a journey page. */
export interface ThemeUnit {
  id: string;
  title: string;
  topic: TopicId;
  summary: string;
  steps: { proverbId: string; title: string }[];
}

export interface PathSources {
  journeys: readonly Journey[];
  themes: readonly ThemeUnit[];
  /** Every study, in library order. */
  studies: readonly { id: string; topics: readonly TopicId[] }[];
  /** Topic order and labels, for leftover units. */
  topics: readonly { id: TopicId; label: string }[];
}

/**
 * Build the path. A study already placed (in an earlier journey or theme) is
 * not placed again, and a study missing from the library is skipped, so every
 * study appears exactly once whatever the content says.
 */
export function buildPath({ journeys, themes, studies, topics }: PathSources): PathUnit[] {
  const known = new Set(studies.map((s) => s.id));
  const placed = new Set<string>();
  const take = (steps: readonly { proverbId: string; title?: string }[]): PathNode[] => {
    const nodes: PathNode[] = [];
    for (const s of steps) {
      if (!known.has(s.proverbId) || placed.has(s.proverbId)) continue;
      placed.add(s.proverbId);
      nodes.push(s.title ? { proverbId: s.proverbId, title: s.title } : { proverbId: s.proverbId });
    }
    return nodes;
  };

  const units: PathUnit[] = [];
  for (const j of journeys) {
    const nodes = take(j.steps);
    if (nodes.length) units.push({ id: j.id, kind: 'journey', title: j.title, topic: j.topic, summary: j.summary, nodes });
  }
  for (const t of themes) {
    const nodes = take(t.steps);
    if (nodes.length) units.push({ id: t.id, kind: 'theme', title: t.title, topic: t.topic, summary: t.summary, nodes });
  }
  // Studies added after the themes were curated: grouped by their first topic.
  for (const topic of topics) {
    const nodes = take(studies.filter((s) => s.topics[0] === topic.id).map((s) => ({ proverbId: s.id })));
    if (nodes.length) {
      units.push({
        id: `more-${topic.id}`,
        kind: 'theme',
        title: `More on ${topic.label.toLowerCase()}`,
        topic: topic.id,
        summary: `More proverbs on ${topic.label.toLowerCase()}.`,
        nodes,
      });
    }
  }
  // Anything whose first topic is unknown (never expected) still gets a place.
  const rest = take(studies.map((s) => ({ proverbId: s.id })));
  if (rest.length) units.push({ id: 'more-proverbs', kind: 'theme', title: 'More proverbs', topic: 'wisdom', summary: 'More proverbs to learn.', nodes: rest });
  return units;
}

/** The unit a proverb sits in, or undefined if it is not on the path. */
export function unitOf(path: readonly PathUnit[], proverbId: string): PathUnit | undefined {
  return path.find((u) => u.nodes.some((n) => n.proverbId === proverbId));
}

/* ------------------------------------------------------------------ */
/* Access                                                              */
/* ------------------------------------------------------------------ */

export interface AccessOptions {
  /** Whether the user has Wize Premium. Free until S11's entitlements say otherwise. */
  premium?: boolean;
  /** Today's proverb (as shown on Today), or null if unknown. */
  todayProverbId: string | null;
}

export type AccessTarget = { unitId: string } | { proverbId: string };

/**
 * Can this user open this unit, or this lesson? The one place the free rule
 * lives (roadmap §4): free users get the first unit on the path (the first
 * journey), the unit containing today's proverb, and today's proverb itself.
 * Premium users get everything. Pure, so S11 only has to pass `premium`.
 */
export function canOpen(path: readonly PathUnit[], target: AccessTarget, { premium = false, todayProverbId }: AccessOptions): boolean {
  if (premium) return true;
  const freeUnit = (unit: PathUnit | undefined) =>
    !!unit && (unit.id === path[0]?.id || (todayProverbId !== null && unit.nodes.some((n) => n.proverbId === todayProverbId)));
  if ('unitId' in target) return freeUnit(path.find((u) => u.id === target.unitId));
  if (target.proverbId === todayProverbId) return true;
  return freeUnit(unitOf(path, target.proverbId));
}

/* ------------------------------------------------------------------ */
/* Path lessons                                                        */
/* ------------------------------------------------------------------ */

/** The difficulty when none is given. The app passes the one `useLessonDifficulty` picks (S10). */
export const PATH_LESSON_DIFFICULTY: Difficulty = 2;

/** The seed of a proverb's path lesson in a round. With the difficulty it makes the lesson id. */
export const pathLessonSeed = (proverbId: string, round: number) => `${DEEPER_PREFIX}path:${proverbId}:${round}`;

/** The seed rounds had before lessons asked why. */
export const firstPathLessonSeed = (proverbId: string, round: number) => `path:${proverbId}:${round}`;

/** The seed of a round: the one it was started with, or today's for a round not started yet. */
export function pathLessonSeedFor(attempts: readonly Pick<Attempt, 'lessonId'>[], proverbId: string, round: number): string {
  const seed = pathLessonSeed(proverbId, round);
  const first = firstPathLessonSeed(proverbId, round);
  return startedDifficulty(attempts, proverbId, seed) === null && startedDifficulty(attempts, proverbId, first) !== null ? first : seed;
}

/** The most rounds a URL may name; far beyond anything real, it only keeps URLs sane. */
export const MAX_PATH_ROUND = 999;

/**
 * The request for a proverb's path lesson. The seed names the path, the
 * proverb and the round, so the lesson (and its id, and so every attempt id)
 * never collides with a daily lesson (`daily:<date>`) or a review
 * (`review:<date>:…`), and a reload rebuilds exactly the same lesson.
 * "Practise again" starts the next round, a fresh lesson with new ids.
 * The difficulty adapts until the round has an answer, then stays as it
 * started (`useLessonDifficulty`, `startedDifficulty`).
 */
export function pathLessonRequest(
  proverbId: string,
  round: number,
  difficulty: Difficulty = PATH_LESSON_DIFFICULTY,
  seed: string = pathLessonSeed(proverbId, round),
): LessonRequest {
  return { proverbId, seed, difficulty };
}

const ROUND_PATTERN = /:path:(.+):(\d+)$/;

/** The path proverb and round a lesson id belongs to, or null for any other lesson. */
export function parsePathLessonId(lessonId: string | undefined): { proverbId: string; round: number } | null {
  const match = lessonId ? ROUND_PATTERN.exec(lessonId) : null;
  if (!match) return null;
  return { proverbId: match[1] as string, round: Number(match[2]) };
}

export const isPathLessonId = (lessonId: string | undefined) => parsePathLessonId(lessonId) !== null;

/**
 * The latest path-lesson round answered for each proverb, with when it was
 * last answered. Read from the learning record, so nothing is stored.
 */
export function latestPathRounds(attempts: readonly Attempt[]): Map<string, { round: number; lastAnsweredAt: string }> {
  const rounds = new Map<string, { round: number; lastAnsweredAt: string }>();
  for (const a of attempts) {
    const parsed = parsePathLessonId(a.lessonId);
    if (!parsed || parsed.proverbId !== a.proverbId) continue;
    const prev = rounds.get(parsed.proverbId);
    if (!prev || parsed.round > prev.round) rounds.set(parsed.proverbId, { round: parsed.round, lastAnsweredAt: a.answeredAt });
    else if (parsed.round === prev.round && a.answeredAt > prev.lastAnsweredAt) prev.lastAnsweredAt = a.answeredAt;
  }
  return rounds;
}

/** A round number from a URL value: a whole number from 1 to MAX_PATH_ROUND, else null. */
export function parseRound(value: string | null): number | null {
  if (value === null || !/^\d{1,3}$/.test(value)) return null;
  const n = Number(value);
  return n >= 1 && n <= MAX_PATH_ROUND ? n : null;
}

/* ------------------------------------------------------------------ */
/* Progress and what comes next                                        */
/* ------------------------------------------------------------------ */

export interface NodeState {
  proverbId: string;
  title?: string;
  level: MasteryLevel;
  /** Practised: the proverb has moved past New (from any lesson, review or reflection). */
  practised: boolean;
  /** A path lesson on it is started but not finished. */
  inProgress: boolean;
  open: boolean;
  isToday: boolean;
}

export interface UnitState {
  unit: PathUnit;
  /** 1-based position on the path. */
  number: number;
  nodes: NodeState[];
  practised: number;
  total: number;
  complete: boolean;
  open: boolean;
}

export interface PathState {
  units: UnitState[];
  /** The suggested next lesson, or null when every open lesson is practised. */
  next: { unitId: string; proverbId: string } | null;
  /**
   * The unit to bring into view: the next lesson's; else the furthest open
   * unit along the path with anything practised (path order, not time);
   * else the first unit.
   */
  currentUnitId: string | null;
  practised: number;
  total: number;
}

export interface PathStateInput extends AccessOptions {
  mastery: Readonly<Record<string, MasteryState>>;
  /** Proverbs with an unfinished path lesson, with when it was last answered. */
  inProgress: ReadonlyMap<string, string>;
}

/**
 * Where the learner is on the path. The next lesson is the unfinished path
 * lesson answered most recently, if any; otherwise the first open lesson not
 * yet practised, in path order. Locked lessons are never suggested.
 */
export function pathState(path: readonly PathUnit[], input: PathStateInput): PathState {
  const access = { premium: input.premium ?? false, todayProverbId: input.todayProverbId };
  const units: UnitState[] = path.map((unit, i) => {
    const unitOpen = canOpen(path, { unitId: unit.id }, access);
    const nodes = unit.nodes.map((n): NodeState => {
      const state = input.mastery[n.proverbId];
      const level = state ? masteryLevel(state) : 0;
      return {
        proverbId: n.proverbId,
        ...(n.title ? { title: n.title } : {}),
        level,
        practised: level > 0,
        inProgress: input.inProgress.has(n.proverbId),
        open: unitOpen || canOpen(path, { proverbId: n.proverbId }, access),
        isToday: n.proverbId === input.todayProverbId,
      };
    });
    const practised = nodes.filter((n) => n.practised).length;
    return { unit, number: i + 1, nodes, practised, total: nodes.length, complete: practised === nodes.length, open: unitOpen };
  });

  let next: PathState['next'] = null;
  let latest = '';
  for (const u of units) {
    for (const n of u.nodes) {
      const at = input.inProgress.get(n.proverbId);
      if (n.open && at !== undefined && at > latest) {
        latest = at;
        next = { unitId: u.unit.id, proverbId: n.proverbId };
      }
    }
  }
  if (!next) {
    outer: for (const u of units) {
      for (const n of u.nodes) {
        if (n.open && !n.practised) {
          next = { unitId: u.unit.id, proverbId: n.proverbId };
          break outer;
        }
      }
    }
  }

  // The furthest open unit along the path with any practice (by position, not by when).
  const furthestPractised = [...units].reverse().find((u) => u.open && u.practised > 0);
  const currentUnitId = next?.unitId ?? furthestPractised?.unit.id ?? units[0]?.unit.id ?? null;
  const total = units.reduce((sum, u) => sum + u.total, 0);
  const practised = units.reduce((sum, u) => sum + u.practised, 0);
  return { units, next, currentUnitId, practised, total };
}

/* ------------------------------------------------------------------ */
/* Free allowance of path lessons                                      */
/* ------------------------------------------------------------------ */

/** Free users can start this many path lesson rounds a day (roadmap §4: unlimited lessons are premium). */
export const FREE_PATH_LESSONS_PER_DAY = 2;

/**
 * The path lesson rounds started on a date: each round (a path lesson id)
 * counts on the day of its first recorded answer. Today's lesson and
 * reviews are never path lessons, so they never count. Derived from the
 * attempts, so nothing is stored.
 */
export function pathRoundsStartedOn(attempts: readonly Pick<Attempt, 'lessonId' | 'proverbId' | 'answeredAt' | 'dateKey'>[], date: DateKey): Set<string> {
  const first = new Map<string, { at: string; day: DateKey }>();
  for (const a of attempts) {
    const parsed = parsePathLessonId(a.lessonId);
    if (!parsed || parsed.proverbId !== a.proverbId || !a.lessonId) continue;
    const prev = first.get(a.lessonId);
    if (!prev || a.answeredAt < prev.at) first.set(a.lessonId, { at: a.answeredAt, day: a.dateKey });
  }
  const started = new Set<string>();
  for (const [lessonId, { day }] of first) if (day === date) started.add(lessonId);
  return started;
}

export interface PathLessonAllowance {
  unlimited: boolean;
  /** The daily limit, or null when unlimited. */
  limit: number | null;
  /** Rounds started today. */
  used: number;
  /** Rounds that can still be started today, or null when unlimited. */
  remaining: number | null;
  /** Whether a new round can be started now. A round already started can always be finished. */
  canStartNew: boolean;
}

/**
 * How many path lessons this user can still start today: the one place the
 * free limit lives. Free users start up to FREE_PATH_LESSONS_PER_DAY rounds
 * a day; premium users as many as they like.
 * `premium` comes from the entitlement layer (`usePremium`, feature `unlimitedLessons`).
 */
export function pathLessonAllowance(premium: boolean, startedToday: number): PathLessonAllowance {
  if (premium) return { unlimited: true, limit: null, used: startedToday, remaining: null, canStartNew: true };
  const remaining = Math.max(0, FREE_PATH_LESSONS_PER_DAY - startedToday);
  return { unlimited: false, limit: FREE_PATH_LESSONS_PER_DAY, used: startedToday, remaining, canStartNew: remaining > 0 };
}

export const PATH_LIMIT_MESSAGE = `You’ve had today’s ${FREE_PATH_LESSONS_PER_DAY} extra lessons. More tomorrow, or unlimited with Wize Premium.`;

/* ------------------------------------------------------------------ */
/* Today's proverb, for gating                                         */
/* ------------------------------------------------------------------ */

/**
 * Today's proverb for the free rule, pinned once the day has begun: the
 * proverb of a journal entry written for today, else of today's lesson
 * (its first recorded answer), else the day's pick as it stands now. So
 * changing focus areas after starting the day can't open another unit.
 * Before anything is done today the pick follows the current focus areas,
 * as Today does; nothing is stored to pin it earlier (an accepted edge case).
 */
export function pinnedTodayProverbId({
  today,
  entries,
  attempts,
  pick,
  isKnown,
}: {
  today: DateKey;
  entries: readonly Pick<JournalEntry, 'dailyDate' | 'proverbId'>[];
  attempts: readonly Pick<Attempt, 'lessonId' | 'proverbId' | 'answeredAt'>[];
  /** The day's pick with the current focus areas. */
  pick: string;
  isKnown: (proverbId: string) => boolean;
}): string {
  const entry = entries.find((e) => e.dailyDate === today && isKnown(e.proverbId));
  if (entry) return entry.proverbId;
  const suffix = `:daily:${today}`;
  let first: { at: string; proverbId: string } | null = null;
  for (const a of attempts) {
    if (a.lessonId?.endsWith(suffix) && isKnown(a.proverbId) && (!first || a.answeredAt < first.at)) first = { at: a.answeredAt, proverbId: a.proverbId };
  }
  return first?.proverbId ?? pick;
}
