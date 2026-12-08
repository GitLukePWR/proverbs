import { buildPlacementFrom } from '../domain/difficulty';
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

/**
 * The proverbs of the placement check, easiest question first: a famous
 * verse, a familiar one, then a less well-known one to recognise from its
 * meaning (so getting all three says something). Never change these
 * lightly: everyone's starting level is measured against them.
 */
export const PLACEMENT_PROVERBS = ['prov-15-1', 'prov-3-5-6', 'prov-24-27'] as const;

let placement: Lesson | undefined;

/** The three-question placement check (see `buildPlacementFrom`). */
export function placementLesson(): Lesson {
  placement ??= buildPlacementFrom(lessonLibrary(), PLACEMENT_PROVERBS);
  return placement;
}
