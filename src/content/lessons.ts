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
