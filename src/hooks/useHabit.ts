import { useEffect, useMemo } from 'react';
import { services } from '../app/services';
import { habitSummary, type HabitSummary, maxStreakFreezes, type XpSources } from '../domain/habit';
import { useLearning, usePreferences, useRepository, useScenarioProgress } from './useStores';
import { usePremium } from './usePremium';
import { useToday } from './useToday';

/**
 * The most streak freezes this user can hold: 3 with Premium, 1 free. When
 * Premium ends, the freezes held are clamped to the free limit (they are
 * worked out from practice history with the current limit); days already
 * covered stay covered.
 */
export function useMaxFreezes(): number {
  const { canUse } = usePremium();
  return maxStreakFreezes(canUse('extraFreezes'));
}

/** What XP is worked out from: the journal, the learning record and Wisdom in Action. */
export function useXpSources(): XpSources {
  const journal = useRepository(services.journal.repository);
  const learning = useLearning();
  const scenarios = useScenarioProgress();
  return useMemo(
    () => ({ attempts: learning.attempts, journal: Object.values(journal), scenarioProgress: Object.values(scenarios) }),
    [journal, learning.attempts, scenarios],
  );
}

/** XP, level, today's goal and the streak, kept current as the user practises. */
export function useHabit(): HabitSummary & { today: string } {
  const sources = useXpSources();
  const record = useRepository(services.habit.repository);
  const { dailyGoal } = usePreferences();
  const today = useToday();
  const maxFreezes = useMaxFreezes();
  const summary = useMemo(() => habitSummary({ record, sources, today, maxFreezes, goal: dailyGoal }), [record, sources, today, maxFreezes, dailyGoal]);
  return useMemo(() => ({ ...summary, today }), [summary, today]);
}

/**
 * Keep the stored habit record up to date (mounted once, in the app shell):
 * each day's XP, freezes used and the settled day. Writes only when
 * something changed. A failed write is tried again on the next change; what
 * the screens show is derived either way.
 */
export function useHabitSync() {
  const sources = useXpSources();
  const today = useToday();
  const record = useRepository(services.habit.repository);
  const maxFreezes = useMaxFreezes();
  useEffect(() => {
    try {
      services.habit.reconcile(sources, today, maxFreezes);
    } catch {
      // Storage full or unavailable: nothing is lost, it is derived again next time.
    }
  }, [sources, today, record, maxFreezes]);
}
