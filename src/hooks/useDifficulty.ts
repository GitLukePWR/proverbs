import { useMemo } from 'react';
import { adaptiveLevel, difficultyForLesson, gradedLessonAnswers } from '../domain/difficulty';
import type { Difficulty } from '../domain/exercises';
import { useHabit } from './useHabit';
import { useLearning, usePreferences } from './useStores';

/**
 * The learner's adaptive level (no single proverb taken into account): what
 * a review starts at and what Settings shows. Recomputed as answers come in.
 */
export function useAdaptiveLevel(): Difficulty {
  const prefs = usePreferences();
  const { attempts } = useLearning();
  const { level } = useHabit();
  return useMemo(
    () =>
      adaptiveLevel({
        placement: prefs.startingDifficulty,
        familiarity: prefs.familiarity,
        level: level.level,
        answers: gradedLessonAnswers(attempts, prefs.startingDifficultySetAt),
      }),
    [prefs.startingDifficulty, prefs.familiarity, prefs.startingDifficultySetAt, level.level, attempts],
  );
}

/**
 * The difficulty for a lesson about one proverb, built with `seed`
 * (`difficultyForLesson`):
 *
 * - Started (it has a recorded answer): the difficulty it was started at,
 *   read back from its attempt ids, so it never changes mid-way, after a
 *   reload or when the level moves.
 * - Not started: `chooseDifficulty` from the placement or familiarity, the
 *   level, recent lesson answers and the proverb's mastery.
 *
 * Any lesson can adopt it in one line, e.g. a path node:
 * `buildLesson({ proverbId, seed, difficulty: useLessonDifficulty(proverbId, seed) })`.
 */
export function useLessonDifficulty(proverbId: string, seed: string | number): Difficulty {
  const preferences = usePreferences();
  const { attempts, mastery } = useLearning();
  const { level } = useHabit();
  return useMemo(
    () => difficultyForLesson({ preferences, attempts, mastery, level: level.level, proverbId, seed }),
    [preferences, attempts, mastery, level.level, proverbId, seed],
  );
}
