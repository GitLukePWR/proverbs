import { useMemo } from 'react';
import { getDailyProverbId, getProverb } from '../content/library';
import { LEARNING_PATH, pathLessonsInProgress } from '../content/path';
import { pathLessonAllowance, pathRoundsStartedOn, pathState, pinnedTodayProverbId, type PathLessonAllowance, type PathState } from '../domain/path';
import { useJournalEntries, useLearning, usePreferences } from './useStores';
import { useToday } from './useToday';

const isKnown = (proverbId: string) => getProverb(proverbId) !== undefined;

/**
 * Today's proverb for the free rule on Learn: pinned by an entry written for
 * today or by today's lesson once either exists (see `pinnedTodayProverbId`),
 * otherwise the day's pick, leaning to the focus areas as on Today.
 */
export function useTodaysProverbId(): string {
  const entries = useJournalEntries();
  const record = useLearning();
  const prefs = usePreferences();
  const today = useToday();
  return useMemo(
    () => pinnedTodayProverbId({ today, entries, attempts: record.attempts, pick: getDailyProverbId(today, prefs.focusTopics), isKnown }),
    [entries, record.attempts, today, prefs.focusTopics],
  );
}

export interface LearnPath {
  state: PathState;
  todayProverbId: string;
  premium: boolean;
  /** Path lessons that can still be started today. */
  allowance: PathLessonAllowance;
}

/**
 * The Learn path for this user: progress from the learning record, access
 * from `premium` (every unit) and today's proverb, and today's allowance of
 * path lessons (unlimited with `unlimitedLessons`, which defaults to `premium`).
 * Derived on every change, never stored.
 */
export function useLearnPath({ premium, unlimitedLessons = premium }: { premium: boolean; unlimitedLessons?: boolean }): LearnPath {
  const record = useLearning();
  const today = useToday();
  const todayProverbId = useTodaysProverbId();
  const inProgress = useMemo(() => pathLessonsInProgress(record.attempts), [record.attempts]);
  const state = useMemo(
    () => pathState(LEARNING_PATH, { mastery: record.mastery, inProgress, todayProverbId, premium }),
    [record.mastery, inProgress, todayProverbId, premium],
  );
  const allowance = useMemo(
    () => pathLessonAllowance(unlimitedLessons, pathRoundsStartedOn(record.attempts, today).size),
    [unlimitedLessons, record.attempts, today],
  );
  return { state, todayProverbId, premium, allowance };
}
