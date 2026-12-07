import { useEffect, useMemo } from 'react';
import { services } from '../app/services';
import { derivedDailyXp, habitSummary, type HabitSummary, maxStreakFreezes } from '../domain/habit';
import { useLearning, usePreferences, useRepository, useScenarioProgress } from './useStores';
import { useToday } from './useToday';

/**
 * The most streak freezes this user can hold. Premium (S11) will pass its
 * entitlement here; until then everyone has the free limit.
 */
export const MAX_FREEZES = maxStreakFreezes(false);

/** Each day's XP worked out from what is stored now (journal, learning record, Wisdom in Action). */
function useDerivedDailyXp() {
  const journal = useRepository(services.journal.repository);
  const learning = useLearning();
  const scenarios = useScenarioProgress();
  return useMemo(
    () => derivedDailyXp({ attempts: learning.attempts, journal: Object.values(journal), scenarioProgress: Object.values(scenarios) }),
    [journal, learning.attempts, scenarios],
  );
}

/** XP, level, today's goal and the streak, kept current as the user practises. */
export function useHabit(): HabitSummary & { today: string } {
  const derived = useDerivedDailyXp();
  const record = useRepository(services.habit.repository);
  const { dailyGoal } = usePreferences();
  const today = useToday();
  const summary = useMemo(() => habitSummary({ record, derived, today, maxFreezes: MAX_FREEZES, goal: dailyGoal }), [record, derived, today, dailyGoal]);
  return useMemo(() => ({ ...summary, today }), [summary, today]);
}

/**
 * Keep the stored habit record up to date (mounted once, in the app shell):
 * each day's XP, freezes used and the settled day. Writes only when
 * something changed. A failed write is tried again on the next change; what
 * the screens show is derived either way.
 */
export function useHabitSync() {
  const derived = useDerivedDailyXp();
  const today = useToday();
  const record = useRepository(services.habit.repository);
  useEffect(() => {
    try {
      services.habit.reconcile(derived, today, MAX_FREEZES);
    } catch {
      // Storage full or unavailable: nothing is lost, it is derived again next time.
    }
  }, [derived, today, record]);
}
