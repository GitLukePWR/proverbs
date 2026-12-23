import type { Attempt } from './learning';
import { DEEPER_PREFIX, DIFFICULTIES, lessonIdFor, ORIGIN_KNOWN_PREFIX, sceneAnswer, SCENE_YES, WITH_ORIGIN, type Difficulty, type ExerciseAnswer, type ExerciseItem, type GradeResult, type Lesson, type LessonPhase, type LessonRequest } from './exercises';
import { compareDateKeys, isValidDateKey } from './dates';
import type { DateKey } from './types';

/**
 * Running a lesson: where the learner is, how it went, and what the feedback
 * after each answer says. Pure, so the lesson screen stays thin and a native
 * app can reuse it as it is.
 *
 * A lesson's progress is never stored separately. Each answer is recorded in
 * the learning record with an attempt id made from the lesson and the item
 * (`lessonAttemptId`), so the answered items, and so the place to resume,
 * are read back from the record after a reload.
 */

/** Standard: the difficulty when none is given. The app passes the one `chooseDifficulty` picks. */
export const DAILY_LESSON_DIFFICULTY: Difficulty = 2;

/** The seed of a day's lesson. With the proverb and the difficulty it makes the lesson id. */
export const dailyLessonSeed = (date: DateKey) => `${DEEPER_PREFIX}daily:${date}`;
/** The same lesson with the question about where in the book the proverb sits. */
export const dailyLessonSeedWithOrigin = (date: DateKey) => `${DEEPER_PREFIX}${WITH_ORIGIN}daily:${date}`;
/** The seeds a day's lesson had before lessons asked why: without the origin question, and with it. */
export const firstDailyLessonSeeds = (date: DateKey) => [`${ORIGIN_KNOWN_PREFIX}daily:${date}`, `daily:${date}`] as const;

/**
 * The request for a day's lesson, seeded by the date (the engine adds the
 * proverb), so a reload, another tab or a later visit to that day shows the
 * same lesson. Review items and preferred match partners are deliberately
 * left out: they depend on the learning record, which changes as the lesson
 * is answered, and a lesson must not change under the learner mid-way.
 * The difficulty is kept the same way: once the lesson has an answer, the
 * caller passes the difficulty it was started at (`startedDifficulty`).
 */
export function dailyLessonRequest(date: DateKey, proverbId: string, difficulty: Difficulty = DAILY_LESSON_DIFFICULTY, seed: string = dailyLessonSeed(date)): LessonRequest {
  return { proverbId, seed, difficulty };
}

/**
 * The seed for a day's lesson. The question about where the proverb sits in
 * the book is the same for every proverb in that part of it, so once the
 * learner has answered it correctly on an earlier day, the day's lesson
 * leaves it out. Only earlier days count, so the
 * lesson never changes during its own day, and a lesson already started
 * keeps the seed it started with, whichever kind of lesson that was. Answers drop out of the record after some
 * weeks, so the question returns now and then as a refresher.
 */
export function dailyLessonSeedFor({
  date,
  proverbId,
  attempts,
  sectionOf,
}: {
  date: DateKey;
  proverbId: string;
  attempts: readonly Pick<Attempt, 'lessonId' | 'proverbId' | 'kind' | 'correct' | 'dateKey'>[];
  /** The part of the book a proverb belongs to (its origin section id). */
  sectionOf: (proverbId: string) => string | undefined;
}): string {
  const known = dailyLessonSeed(date);
  const asked = dailyLessonSeedWithOrigin(date);
  const answeredIds = new Set(attempts.map((a) => a.lessonId));
  const started = [known, asked, ...firstDailyLessonSeeds(date)].find((seed) => DIFFICULTIES.some((d) => answeredIds.has(lessonIdFor(proverbId, d, seed))));
  if (started !== undefined) return started;
  const section = sectionOf(proverbId);
  if (section === undefined) return known;
  const answered = attempts.some(
    (a) => a.kind === 'origin' && a.correct === true && compareDateKeys(a.dateKey, date) < 0 && sectionOf(a.proverbId) === section,
  );
  return answered ? known : asked;
}

/**
 * The date an open lesson belongs to, from the `lesson` URL value: a date
 * (not in the future), or the older `open`, which means the day on screen.
 * Undefined when no lesson is open.
 */
export function openLessonDate(value: string | null, shown: DateKey, today: DateKey): DateKey | undefined {
  if (value === 'open') return shown;
  if (value !== null && isValidDateKey(value) && compareDateKeys(value, today) <= 0) return value;
  return undefined;
}

/** The attempt id for an item in a lesson. Stable, so the same answer is never recorded twice. */
export const lessonAttemptId = (lessonId: string, itemId: string) => `${lessonId}#${itemId}`;

/** What happened to one item: right, not quite, or (for judgement calls) simply practised. */
export type ItemOutcome = boolean | null;

export interface LessonProgress {
  /** Outcomes of the answered items, by item id. */
  outcomes: ReadonlyMap<string, ItemOutcome>;
  answered: number;
  total: number;
  /** The first unanswered item, or -1 when every item is answered. */
  nextIndex: number;
  complete: boolean;
  started: boolean;
}

/**
 * Progress through a lesson from recorded attempts, plus any outcomes known
 * only on screen (an answer whose save failed still moves the lesson on).
 */
export function lessonProgress(lesson: Lesson, attempts: readonly Attempt[], local: ReadonlyMap<string, ItemOutcome> = new Map()): LessonProgress {
  const byId = new Map(attempts.filter((a) => a.lessonId === lesson.id).map((a) => [a.id, a.correct]));
  const outcomes = new Map<string, ItemOutcome>();
  for (const item of lesson.items) {
    const id = lessonAttemptId(lesson.id, item.id);
    if (byId.has(id)) outcomes.set(item.id, byId.get(id) as ItemOutcome);
    else if (local.has(item.id)) outcomes.set(item.id, local.get(item.id) as ItemOutcome);
  }
  const nextIndex = lesson.items.findIndex((i) => !outcomes.has(i.id));
  return {
    outcomes,
    answered: outcomes.size,
    total: lesson.items.length,
    nextIndex,
    complete: nextIndex === -1,
    started: outcomes.size > 0,
  };
}

export interface LessonSummary {
  /** Every item answered, judgement calls included. */
  practised: number;
  /** Items that can be right or wrong. */
  graded: number;
  correct: number;
  /** Whole percent of graded items answered correctly; null when nothing was graded. */
  accuracy: number | null;
  /** Judgement calls (never scored). */
  reflections: number;
}

export function lessonSummary(progress: Pick<LessonProgress, 'outcomes'>): LessonSummary {
  const values = [...progress.outcomes.values()];
  const graded = values.filter((v) => v !== null);
  const correct = graded.filter((v) => v === true).length;
  return {
    practised: values.length,
    graded: graded.length,
    correct,
    accuracy: graded.length === 0 ? null : Math.round((correct / graded.length) * 100),
    reflections: values.length - graded.length,
  };
}

/** One encouraging line under the finish heading, chosen by how it went. Never a verdict on the learner. */
export function completeMessage(summary: LessonSummary): string {
  if (summary.accuracy === null) return 'You took time to think it through. That is the practice.';
  if (summary.accuracy === 100) return 'Every answer landed. It is becoming yours.';
  if (summary.accuracy >= 60) return 'Most of it stuck. The rest will come back for another look.';
  return 'Some of this is still new, which is what practice is for. It will come back for another look.';
}

/** Items that take longer than most to read and weigh, in seconds. */
const ITEM_SECONDS: Partial<Record<ExerciseItem['type'], number>> = { apply: 60, scenes: 50, match: 40, why: 35, weigh: 35, yours: 30 };

/** A rough time for the lesson intro: about 25 seconds an item, a minute for a scenario. */
export function lessonMinutes(lesson: Lesson): number {
  const seconds = lesson.items.reduce((sum, item) => sum + (ITEM_SECONDS[item.type] ?? 25), 0);
  return Math.max(1, Math.round(seconds / 60));
}

export const PHASE_LABELS: Readonly<Record<LessonPhase, string>> = {
  understand: 'Understand',
  recall: 'Remember',
  apply: 'Apply',
};

/** The distinct phases in the order the lesson meets them. */
export function lessonPhases(lesson: Lesson): LessonPhase[] {
  return [...new Set(lesson.items.map((i) => i.phase))];
}

/* ------------------------------------------------------------------ */
/* Answers on screen                                                   */
/* ------------------------------------------------------------------ */

/** Whether the learner has given enough to check: one choice, every proverb matched, or every scene judged. */
export function isAnswerReady(item: ExerciseItem, answer: ExerciseAnswer | null): answer is ExerciseAnswer {
  if (answer === null) return false;
  if (item.type === 'match') return typeof answer !== 'string' && item.pairs.every((p) => typeof answer[p.proverbId] === 'string');
  if (item.type === 'scenes') return typeof answer !== 'string' && item.scenes.every((s) => typeof answer[s.id] === 'string');
  return typeof answer === 'string' && answer !== '';
}

/**
 * Pair a proverb with a meaning in a match item. A meaning belongs to one
 * proverb at a time, so taking it from another proverb unpairs that one.
 */
export function pairMatch(answer: Readonly<Record<string, string>>, proverbId: string, optionId: string): Record<string, string> {
  const next: Record<string, string> = {};
  for (const [p, o] of Object.entries(answer)) if (o !== optionId && p !== proverbId) next[p] = o;
  next[proverbId] = optionId;
  return next;
}

/** Remove a proverb's pairing. */
export function unpairMatch(answer: Readonly<Record<string, string>>, proverbId: string): Record<string, string> {
  const next = { ...answer };
  delete next[proverbId];
  return next;
}

/** How many options a number key can pick in an item (0 where number keys don't apply). */
export function numberKeyOptions(item: ExerciseItem): number {
  switch (item.type) {
    case 'complete':
      return item.bank.length;
    case 'match':
    case 'scenes':
      return 0;
    default:
      return item.options.length;
  }
}

/** The answer a number key (1-based) picks, or null if it picks nothing. */
export function answerForNumberKey(item: ExerciseItem, key: string): string | null {
  if (!/^[1-9]$/.test(key)) return null;
  const index = Number(key) - 1;
  if (index >= numberKeyOptions(item)) return null;
  if (item.type === 'complete') return item.bank[index] ?? null;
  if (item.type === 'match' || item.type === 'scenes') return null;
  return item.options[index]?.id ?? null;
}

/* ------------------------------------------------------------------ */
/* Feedback                                                            */
/* ------------------------------------------------------------------ */

export type FeedbackTone = 'right' | 'not-quite' | 'reflect';

export interface Feedback {
  tone: FeedbackTone;
  title: string;
  /** The right answer, labelled, when it helps (only after a miss). */
  answer: { label: string; lines: string[] } | null;
  /** Why: the explanation, as paragraphs. */
  body: string[];
  /** A highlighted note after the body (the "wiser way through" for scenarios). */
  aside: { label: string; text: string } | null;
  /** What a screen reader announces. */
  announcement: string;
}

/**
 * The feedback sheet's words for a graded answer. Misses read as "Not quite"
 * with the answer and why; nothing is ever called wrong. Scenario choices are
 * judgement calls: they get what the choice tends to lead to and a wiser way
 * through, never a verdict. A question about the learner gets a reply.
 */
export function feedbackFor(item: ExerciseItem, result: GradeResult): Feedback {
  if (item.type === 'apply') {
    return {
      tone: 'reflect',
      title: 'How this might play out',
      answer: null,
      body: [result.explanation],
      aside: { label: 'A wiser way through', text: item.wiserPath },
      announcement: `How this might play out. ${result.explanation}`,
    };
  }

  if (item.type === 'yours') {
    return {
      tone: 'reflect',
      title: 'Something to try',
      answer: null,
      body: [result.explanation],
      aside: null,
      announcement: `Something to try. ${result.explanation}`,
    };
  }

  const right = result.correct === true;
  const lines = (text: string) => text.split('\n').filter((l) => l.trim() !== '');
  let title = right ? 'That’s it' : 'Not quite';
  let answer: Feedback['answer'] = null;
  let body = lines(result.explanation);

  switch (item.type) {
    case 'meaning':
      if (item.direction === 'gist-to-verse') {
        if (!right) {
          answer = { label: 'The proverb that says it', lines: body };
          body = [];
        }
      } else if (!right) {
        answer = { label: 'What it means', lines: [result.correctAnswer ?? ''] };
        body = [];
      } else {
        // The explanation is the line just chosen; saying it again adds nothing.
        body = [];
      }
      break;
    case 'origin':
      if (!right && result.correctAnswer) answer = { label: 'The answer', lines: [result.correctAnswer] };
      break;
    case 'misreading':
      // The claim is either a tempting over-reading (it doesn't say that) or the gist (it does).
      if (item.claim === 'misreading') title = right ? 'Right: it doesn’t say that' : 'Not quite: it doesn’t say that';
      else title = right ? 'That’s it: it does say that' : 'Not quite: it does say that';
      break;
    case 'complete':
      if (!right && result.correctAnswer) answer = { label: 'The missing word', lines: [result.correctAnswer] };
      break;
    case 'match':
      if (!right && result.correctAnswer) {
        answer = { label: 'The pairs', lines: lines(result.correctAnswer) };
        body = [];
      }
      break;
    case 'why':
      if (!right && result.correctAnswer) answer = { label: 'Why it holds', lines: [result.correctAnswer] };
      break;
    case 'weigh':
      if (!right && result.correctAnswer) answer = { label: 'A wiser reply', lines: [result.correctAnswer] };
      break;
    case 'moment':
      if (!right) {
        answer = { label: 'The proverb for this moment', lines: body };
        body = [];
      }
      break;
    case 'scenes':
      // Each scene shows its own verdict and note beside it, so the sheet only sums up.
      title = right ? 'All three' : 'Not quite';
      body = [right ? 'Each one has a note on why.' : 'Look back at each scene: there’s a note on why it fits or doesn’t.'];
      return {
        tone: right ? 'right' : 'not-quite',
        title,
        answer: null,
        body,
        aside: null,
        announcement: sentences([title, ...item.scenes.flatMap((s) => [s.text, sceneAnswer(s) === SCENE_YES ? 'It fits' : 'It doesn’t', s.note])]),
      };
  }

  const spoken = sentences([title, ...(answer ? [`${answer.label}: ${sentences(answer.lines)}`] : []), ...body]);
  return { tone: right ? 'right' : 'not-quite', title, answer, body, aside: null, announcement: spoken };
}

/** Join phrases into sentences, adding a full stop only where one is missing. */
function sentences(parts: readonly string[]): string {
  return parts
    .map((p) => p.trim())
    .filter((p) => p !== '')
    .map((p) => (/[.!?…”’"]$/.test(p) ? p : `${p}.`))
    .join(' ');
}

/** The primary button's label before an answer is checked. */
export const checkLabel = (item: ExerciseItem) => (item.type === 'apply' ? 'See how it plays out' : item.type === 'yours' ? 'See a next step' : 'Check');
