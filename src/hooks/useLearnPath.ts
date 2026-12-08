import { useMemo } from 'react';
import { getDailyProverbId, getProverb } from '../content/library';
import { LEARNING_PATH, pathLessonsInProgress } from '../content/path';
import { pathState, type PathState } from '../domain/path';
import { useJournalEntries, useLearning, usePreferences } from './useStores';
import { useToday } from './useToday';

/**
 * Today's proverb as Today shows it: pinned by an entry written for today if
 * there is one, otherwise the day's pick (leaning to the focus areas).
 */
export function useTodaysProverbId(): string {
  const entries = useJournalEntries();
  const prefs = usePreferences();
  const today = useToday();
  return useMemo(
    () => entries.find((e) => e.dailyDate === today && getProverb(e.proverbId))?.proverbId ?? getDailyProverbId(today, prefs.focusTopics),
    [entries, today, prefs.focusTopics],
  );
}

export interface LearnPath {
  state: PathState;
  todayProverbId: string;
  premium: boolean;
}

/**
 * The Learn path for this user: progress from the learning record, access
 * from `premium` and today's proverb. Derived on every change, never stored.
 */
export function useLearnPath({ premium = false }: { premium?: boolean } = {}): LearnPath {
  const record = useLearning();
  const todayProverbId = useTodaysProverbId();
  const inProgress = useMemo(() => pathLessonsInProgress(record.attempts), [record.attempts]);
  const state = useMemo(
    () => pathState(LEARNING_PATH, { mastery: record.mastery, inProgress, todayProverbId, premium }),
    [record.mastery, inProgress, todayProverbId, premium],
  );
  return { state, todayProverbId, premium };
}
