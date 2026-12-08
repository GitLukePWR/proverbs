import { useEffect, useMemo } from 'react';
import { services } from '../app/services';
import { adaptiveReplay, difficultyForLesson, replayInput } from '../domain/difficulty';
import type { Difficulty } from '../domain/exercises';
import { useHabit } from './useHabit';
import { useLearning, usePreferences } from './useStores';

/** The replay of the learner's answers from their checkpoint (memoised): the level and when it last moved. */
function useAdaptiveReplay() {
  const prefs = usePreferences();
  const { attempts } = useLearning();
  const { level } = useHabit();
  const { startingDifficulty, familiarity, startingDifficultySetAt, levelCheckpoint } = prefs;
  return useMemo(
    () => adaptiveReplay(replayInput({ startingDifficulty, familiarity, startingDifficultySetAt, levelCheckpoint }, attempts, level.level)),
    [startingDifficulty, familiarity, startingDifficultySetAt, levelCheckpoint, attempts, level.level],
  );
}

/**
 * The learner's adaptive level (no single proverb taken into account): what
 * a review starts at, what Settings shows, and what each lesson starts from.
 * Recomputed only when answers or the level preferences change.
 */
export function useAdaptiveLevel(): Difficulty {
  return useAdaptiveReplay().level;
}

/**
 * The difficulty for a lesson about one proverb, built with `seed`
 * (`difficultyForLesson`):
 *
 * - Started (it has a recorded answer): the difficulty it was started at,
 *   read back from its attempt ids, so it never changes mid-way, after a
 *   reload or when the level moves.
 * - Not started: the adaptive level, nudged by the proverb's mastery.
 *
 * Any lesson can adopt it in one line, e.g. a path node:
 * `buildLesson({ proverbId, seed, difficulty: useLessonDifficulty(proverbId, seed) })`.
 */
export function useLessonDifficulty(proverbId: string, seed: string | number): Difficulty {
  const level = useAdaptiveLevel();
  const { attempts, mastery } = useLearning();
  return useMemo(() => difficultyForLesson({ level, attempts, mastery, proverbId, seed }), [level, attempts, mastery, proverbId, seed]);
}

/**
 * Save each move of the level as the new checkpoint (mounted once, in the
 * app shell), so later replays start there and trimming old attempts can
 * never move the level. Writes only when the level has moved since the
 * checkpoint; a failed write is tried again on the next change.
 */
export function useLevelCheckpointSync() {
  const { level, movedAt } = useAdaptiveReplay();
  useEffect(() => {
    if (movedAt === null) return;
    try {
      services.preferences.update({ levelCheckpoint: { level, at: movedAt } });
    } catch {
      // Storage unavailable: the replay still gives the same level from the full record.
    }
  }, [level, movedAt]);
}
