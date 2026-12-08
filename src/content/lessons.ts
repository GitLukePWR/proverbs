import { buildLessonFrom, buildReviewFrom, type ExerciseLibrary, type Lesson, type LessonRequest, type ReviewRequest } from '../domain/exercises';
import { confusableWith } from './confusableGists';
import { listProverbs } from './library';
import { originFor } from './origins';
import { scenariosForProverb } from './scenarioLibrary';

/**
 * Lessons drawn from the built-in library (World English Bible text). The
 * engine itself is pure and lives in `domain/exercises.ts`; this file only
 * supplies it with content.
 */

let library: ExerciseLibrary | undefined;

/** The content the exercise engine draws on, resolved once. */
export function lessonLibrary(): ExerciseLibrary {
  library ??= {
    studies: listProverbs(),
    confusableWith,
    originFor,
    scenariosFor: scenariosForProverb,
  };
  return library;
}

/** Build a lesson of 5–8 items for a proverb. Deterministic for the same request. */
export function buildLesson(request: LessonRequest): Lesson {
  return buildLessonFrom(lessonLibrary(), request);
}

/** Build a review of one item per proverb (see `buildReviewFrom`). Deterministic for the same request. */
export function buildReview(request: ReviewRequest): Lesson {
  return buildReviewFrom(lessonLibrary(), request);
}

const sizes = new Map<string, number | null>();

/**
 * How many items the lesson with this id holds (`lesson:<proverb>:<difficulty>:<seed>`),
 * or null when the id can't be read or names a proverb no longer in the
 * library. Used to tell a finished lesson from one under way.
 */
export function lessonSizeFromId(lessonId: string): number | null {
  const known = sizes.get(lessonId);
  if (known !== undefined) return known;
  const [prefix, proverbId, difficulty, ...seed] = lessonId.split(':');
  let size: number | null = null;
  const level = Number(difficulty);
  if (prefix === 'lesson' && proverbId && seed.length && (level === 1 || level === 2 || level === 3)) {
    try {
      size = buildLesson({ proverbId, difficulty: level, seed: seed.join(':') }).items.length;
    } catch {
      size = null;
    }
  }
  sizes.set(lessonId, size);
  return size;
}
