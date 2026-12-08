import { buildLessonFrom, DIFFICULTIES, lessonIdFor, type Difficulty, type ExerciseLibrary, type Lesson } from './exercises';
import type { Attempt } from './learning';
import type { TopicId } from './types';

/**
 * Adaptive difficulty (S10): how demanding each lesson is, chosen from what
 * the learner told us (familiarity, or the optional placement check), their
 * level (S7), how their recent lesson answers went (S2) and, for a lesson
 * about one proverb, how well they know it (S6). Pure, so a native app can
 * reuse it as it is.
 *
 * Difficulty 1 is gentle, 2 standard and 3 stretching (what each changes is
 * in `domain/exercises.ts`).
 *
 * **Hysteresis.** The level is replayed over the learner's graded lesson
 * answers, oldest first. It moves up only after a sustained run of strong
 * answers and down only after a sustained run of struggle; after any move
 * the evidence starts again, so the level never flips back and forth on a
 * single lesson. Between the two thresholds it simply stays where it is.
 *
 * - Evidence for moving **up** from a level counts answers given at that
 *   level or harder: doing well on harder items shows the level is
 *   comfortable.
 * - Evidence for moving **down** counts answers given at that level or
 *   easier: struggling with easier items shows the level is too much.
 *
 * So answers at a different level (a lesson pinned before a change, or one
 * nudged by a proverb's mastery) still count where they are meaningful,
 * and the replay heals itself if the oldest answers are trimmed away.
 *
 * Only lesson answers count, read from their lesson ids
 * (`lesson:<proverb>:<difficulty>:<seed>`). Review answers measure memory
 * across days (the spacing), not how hard the questions are, so they are
 * left out. Judgement calls (`correct: null`) never count.
 */

/* ------------------------------------------------------------------ */
/* What the learner told us                                            */
/* ------------------------------------------------------------------ */

/** "What brings you here?" in onboarding. Pre-selects focus areas; never inferred. */
export const LEARNING_GOALS = ['decisions', 'character', 'relationships', 'scripture'] as const;
export type LearningGoal = (typeof LEARNING_GOALS)[number];
export const isLearningGoal = (value: unknown): value is LearningGoal => LEARNING_GOALS.includes(value as LearningGoal);

/** "How well do you know Proverbs?" in onboarding. */
export const FAMILIARITIES = ['new', 'some', 'well'] as const;
export type Familiarity = (typeof FAMILIARITIES)[number];
export const isFamiliarity = (value: unknown): value is Familiarity => FAMILIARITIES.includes(value as Familiarity);

export const isDifficulty = (value: unknown): value is Difficulty => DIFFICULTIES.includes(value as Difficulty);

/** Where each answer to "How well do you know Proverbs?" starts. */
export const FAMILIARITY_START: Readonly<Record<Familiarity, Difficulty>> = { new: 1, some: 2, well: 3 };

/** Standard: where anyone starts who has told us nothing. */
export const DEFAULT_DIFFICULTY: Difficulty = 2;

/* ------------------------------------------------------------------ */
/* Thresholds                                                          */
/* ------------------------------------------------------------------ */

/** Moving up needs this many recent answers at the level or harder… */
export const UP_WINDOW = 10;
/** …with at least this many right (90%). */
export const UP_CORRECT = 9;
/** Moving down needs this many recent answers at the level or easier… */
export const DOWN_WINDOW = 8;
/** …with at most this many right (50%). */
export const DOWN_CORRECT_AT_MOST = 4;
/**
 * From this level (S7) a learner who only said they were new starts at
 * standard: weeks of practice outweigh a first-day answer. An explicit
 * placement or choice is always respected.
 */
export const LEVEL_FOR_STANDARD = 5;
/** A proverb in this box or higher is well known: its lesson can stretch one step further. */
export const WELL_KNOWN_BOX = 4;

/* ------------------------------------------------------------------ */
/* Reading answers                                                     */
/* ------------------------------------------------------------------ */

/** The difficulty a lesson id was built at, or null for anything that isn't a lesson (a review, say). */
export function lessonDifficulty(lessonId: string | undefined): Difficulty | null {
  if (!lessonId || !lessonId.startsWith('lesson:')) return null;
  const value = Number(lessonId.split(':')[2]);
  return isDifficulty(value) ? value : null;
}

export interface GradedAnswer {
  difficulty: Difficulty;
  correct: boolean;
  /** When it was answered (ISO). Lets a replay say when the level moved. */
  at?: string;
}

/**
 * Graded lesson answers in the order they were given. With `since` (an ISO
 * time: when the level was last set or last moved), only answers after it,
 * and only from lessons started after it: a lesson started before a change
 * of level was built at the old level, so its later answers say nothing
 * about the new one.
 */
export function gradedLessonAnswers(attempts: readonly Attempt[], since: string | null = null): GradedAnswer[] {
  const startedAt = new Map<string, string>();
  if (since !== null) {
    for (const a of attempts) {
      if (!a.lessonId) continue;
      const first = startedAt.get(a.lessonId);
      if (first === undefined || a.answeredAt < first) startedAt.set(a.lessonId, a.answeredAt);
    }
  }
  const out: GradedAnswer[] = [];
  for (const a of attempts) {
    if (a.correct === null) continue;
    if (since !== null && (a.answeredAt <= since || (startedAt.get(a.lessonId ?? '') ?? a.answeredAt) <= since)) continue;
    const difficulty = lessonDifficulty(a.lessonId);
    if (difficulty !== null) out.push({ difficulty, correct: a.correct, at: a.answeredAt });
  }
  return out;
}

/**
 * Where the level last moved: saved (in preferences) each time the replay
 * moves it, so later replays start from here rather than from the very
 * first answer. Old attempts are trimmed from the record (MAX_ATTEMPTS);
 * without this, a long-standing learner's replay would start from the
 * wrong place once they are gone.
 */
export interface LevelCheckpoint {
  level: Difficulty;
  /** ISO time of the answer that moved it. */
  at: string;
}

export function sanitizeLevelCheckpoint(value: unknown): LevelCheckpoint | null {
  if (typeof value !== 'object' || value === null) return null;
  const { level, at } = value as Record<string, unknown>;
  if (!isDifficulty(level) || typeof at !== 'string' || Number.isNaN(Date.parse(at))) return null;
  return { level, at };
}

/** What the replay needs from preferences. */
export interface LevelPreferences {
  startingDifficulty: Difficulty | null;
  familiarity: Familiarity | null;
  startingDifficultySetAt: string | null;
  levelCheckpoint: LevelCheckpoint | null;
}

/**
 * The inputs for `adaptiveReplay` from preferences and the record: start
 * from the checkpoint if it is newer than the last time the level was set
 * (placement or Settings), otherwise from the starting point; and count
 * only answers since then.
 */
export function replayInput(preferences: LevelPreferences, attempts: readonly Attempt[], level: number): Omit<DifficultyInput, 'proverb'> {
  const setAt = preferences.startingDifficultySetAt;
  const checkpoint = preferences.levelCheckpoint && (setAt === null || preferences.levelCheckpoint.at >= setAt) ? preferences.levelCheckpoint : null;
  return {
    placement: preferences.startingDifficulty,
    familiarity: preferences.familiarity,
    level,
    checkpoint,
    answers: gradedLessonAnswers(attempts, checkpoint ? checkpoint.at : setAt),
  };
}

/* ------------------------------------------------------------------ */
/* Choosing                                                            */
/* ------------------------------------------------------------------ */

export interface DifficultyInput {
  /** The placement result, or a level chosen in Settings. Wins over familiarity. */
  placement?: Difficulty | null;
  /** "How well do you know Proverbs?", if answered. */
  familiarity?: Familiarity | null;
  /** The S7 level (1-based). */
  level: number;
  /** Graded lesson answers, oldest first (see `gradedLessonAnswers`), after the checkpoint if there is one. */
  answers: readonly GradedAnswer[];
  /** Where the level last moved: the replay starts here instead of the starting point. */
  checkpoint?: LevelCheckpoint | null;
  /** For a lesson about one proverb: how well it is known (its S6 mastery). */
  proverb?: { box: number; correctCount: number; missedCount: number } | null;
}

/** Where the replay starts: the placement, else familiarity (with the level's floor), else standard. */
export function startingPoint({ placement, familiarity, level }: Pick<DifficultyInput, 'placement' | 'familiarity' | 'level'>): Difficulty {
  if (isDifficulty(placement)) return placement;
  if (isFamiliarity(familiarity)) {
    const start = FAMILIARITY_START[familiarity];
    return level >= LEVEL_FOR_STANDARD ? (Math.max(start, 2) as Difficulty) : start;
  }
  return DEFAULT_DIFFICULTY;
}

/** The learner's level after replaying their answers (no single proverb taken into account). */
export function adaptiveLevel(input: Omit<DifficultyInput, 'proverb'>): Difficulty {
  return adaptiveReplay(input).level;
}

/**
 * The replay itself: the level, and when it last moved (the time of the
 * answer that moved it), or null if it didn't move in these answers. The
 * app saves a move as the new checkpoint.
 */
export function adaptiveReplay(input: Omit<DifficultyInput, 'proverb'>): { level: Difficulty; movedAt: string | null } {
  let level = input.checkpoint ? input.checkpoint.level : startingPoint(input);
  let movedAt: string | null = null;
  let up: boolean[] = [];
  let down: boolean[] = [];
  for (const answer of input.answers) {
    if (answer.difficulty >= level) up.push(answer.correct);
    if (answer.difficulty <= level) down.push(answer.correct);
    if (up.length > UP_WINDOW) up = up.slice(-UP_WINDOW);
    if (down.length > DOWN_WINDOW) down = down.slice(-DOWN_WINDOW);
    const right = (list: boolean[]) => list.filter(Boolean).length;
    if (level < 3 && up.length === UP_WINDOW && right(up) >= UP_CORRECT) {
      level = (level + 1) as Difficulty;
      movedAt = answer.at ?? movedAt;
      up = [];
      down = [];
    } else if (level > 1 && down.length === DOWN_WINDOW && right(down) <= DOWN_CORRECT_AT_MOST) {
      level = (level - 1) as Difficulty;
      movedAt = answer.at ?? movedAt;
      up = [];
      down = [];
    }
  }
  return { level, movedAt };
}

/**
 * The difficulty for a new lesson: the learner's adaptive level, nudged by
 * one step for a single proverb they know well (up) or keep missing (down).
 * Always 1, 2 or 3.
 */
export function chooseDifficulty(input: DifficultyInput): Difficulty {
  return forProverb(adaptiveLevel(input), input.proverb);
}

/** The adaptive level nudged one step for a proverb known well (up) or kept missing (down). */
export function forProverb(level: Difficulty, p: DifficultyInput['proverb']): Difficulty {
  if (!p) return level;
  if (p.box >= WELL_KNOWN_BOX && p.missedCount <= p.correctCount) return Math.min(3, level + 1) as Difficulty;
  if (p.missedCount >= 2 && p.missedCount > p.correctCount) return Math.max(1, level - 1) as Difficulty;
  return level;
}

/* ------------------------------------------------------------------ */
/* Keeping a lesson's difficulty                                       */
/* ------------------------------------------------------------------ */

/**
 * The difficulty a lesson was started at, read back from its recorded
 * answers (the lesson id carries it), or null if it hasn't been started.
 * Once a lesson has an answer it keeps its difficulty for good, through
 * reloads, other tabs and any change of level, so its attempt ids (and
 * the place to resume, and its XP) never change under the learner. If
 * answers exist at more than one difficulty (only possible from an older
 * version), the one with most answers wins, then the higher.
 */
export function startedDifficulty(attempts: readonly Pick<Attempt, 'lessonId'>[], proverbId: string, seed: string | number): Difficulty | null {
  const counts = new Map<string, Difficulty>(DIFFICULTIES.map((d) => [lessonIdFor(proverbId, d, seed), d]));
  const tally: Record<Difficulty, number> = { 1: 0, 2: 0, 3: 0 };
  for (const a of attempts) {
    const d = a.lessonId === undefined ? undefined : counts.get(a.lessonId);
    if (d !== undefined) tally[d]++;
  }
  let best: Difficulty | null = null;
  for (const d of DIFFICULTIES) if (tally[d] > 0 && (best === null || tally[d] >= tally[best])) best = d;
  return best;
}

/* ------------------------------------------------------------------ */
/* Placement                                                           */
/* ------------------------------------------------------------------ */

/**
 * The starting level from the three placement questions (asked at rising
 * difficulty, in order). All three right: stretching (standard for someone
 * who said they are new to Proverbs). Two: standard. One or none: gentle.
 */
export function placementResult(outcomes: readonly (boolean | null)[], familiarity: Familiarity | null = null): Difficulty {
  const right = outcomes.filter((o) => o === true).length;
  // Three good answers from someone new to the book start at standard, not stretching.
  if (right >= 3) return familiarity === 'new' ? 2 : 3;
  if (right === 2) return 2;
  return 1;
}

/* ------------------------------------------------------------------ */
/* Words                                                               */
/* ------------------------------------------------------------------ */

export const DIFFICULTY_LABELS: Readonly<Record<Difficulty, { label: string; detail: string }>> = {
  1: { label: 'Gentle', detail: 'Fewer options, and the wrong ones are easy to tell apart.' },
  2: { label: 'Standard', detail: 'More options, some close to the right answer.' },
  3: { label: 'Stretching', detail: 'Close calls throughout, and an extra recall question.' },
};

export const LEARNING_GOAL_LABELS: Readonly<Record<LearningGoal, { label: string; detail: string }>> = {
  decisions: { label: 'Wiser everyday decisions', detail: 'Choices about work, money and time.' },
  character: { label: 'Growing in character', detail: 'Patience, honesty and self-control.' },
  relationships: { label: 'Better words and relationships', detail: 'How I speak, listen and treat people.' },
  scripture: { label: 'Getting to know Proverbs', detail: 'The book itself, a little each day.' },
};

/** The focus areas each goal suggests (pre-selected in onboarding, always editable). */
export const GOAL_TOPICS = {
  decisions: ['decisions', 'work', 'money'],
  character: ['integrity', 'humility', 'discipline'],
  relationships: ['speech', 'relationships', 'emotions'],
  scripture: [],
} as const satisfies Readonly<Record<LearningGoal, readonly TopicId[]>>;

export const FAMILIARITY_LABELS: Readonly<Record<Familiarity, { label: string; detail: string }>> = {
  new: { label: 'New to it', detail: 'Just starting out.' },
  some: { label: 'I know some', detail: 'Some verses are familiar.' },
  well: { label: 'I know it well', detail: 'I’ve read and studied it.' },
};

/* ------------------------------------------------------------------ */
/* The placement check                                                 */
/* ------------------------------------------------------------------ */

/** The placement's id. Its answers are never recorded (see `buildPlacementFrom`). */
export const PLACEMENT_ID = 'placement';

/** The three questions, easiest first: what a verse means, the missing word, then which proverb says a line. */
const PLACEMENT_PLAN: readonly { difficulty: Difficulty; item: (proverbId: string) => string }[] = [
  { difficulty: 1, item: (id) => `meaning:${id}` },
  { difficulty: 2, item: (id) => `complete:${id}` },
  { difficulty: 3, item: (id) => `meaning-reverse:${id}` },
];

/**
 * The optional placement: three ordinary lesson items at rising difficulty
 * (1, 2, 3), one for each of three proverbs, always the same. Its answers
 * are not recorded as attempts: they are about proverbs the learner hasn't
 * studied yet, and recording them would schedule reviews of proverbs never
 * learned and award XP before any practice. Only the result is kept, as the
 * starting level (`placementResult`).
 */
export function buildPlacementFrom(library: ExerciseLibrary, proverbIds: readonly [string, string, string]): Lesson {
  const items = PLACEMENT_PLAN.map(({ difficulty, item }, i) => {
    const proverbId = proverbIds[i] as string;
    const lesson = buildLessonFrom(library, { proverbId, seed: PLACEMENT_ID, difficulty });
    const found = lesson.items.find((it) => it.id === item(proverbId));
    if (!found) throw new Error(`No placement item for ${proverbId}`);
    return found;
  });
  return { id: PLACEMENT_ID, proverbId: proverbIds[0], difficulty: DEFAULT_DIFFICULTY, items };
}

/* ------------------------------------------------------------------ */
/* Everything together                                                 */
/* ------------------------------------------------------------------ */

export interface LessonDifficultyInput {
  /** The learner's adaptive level (`adaptiveLevel` over `replayInput`). */
  level: Difficulty;
  attempts: readonly Attempt[];
  mastery: Readonly<Record<string, { box: number; correctCount: number; missedCount: number }>>;
  proverbId: string;
  seed: string | number;
}

/**
 * The difficulty of a lesson about one proverb: the one it was started at
 * if it has an answer (`startedDifficulty`), otherwise the adaptive level
 * nudged by the proverb's mastery (`forProverb`). Cheap: the replay is
 * done once, by the caller.
 */
export function difficultyForLesson({ level, attempts, mastery, proverbId, seed }: LessonDifficultyInput): Difficulty {
  return startedDifficulty(attempts, proverbId, seed) ?? forProverb(level, mastery[proverbId] ?? null);
}
