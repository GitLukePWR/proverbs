import { isEntryEmpty } from '../domain/journal';
import { shouldStartOnboarding } from '../domain/welcome';
import { services } from './services';

let left = false;

/** Setup was finished or skipped in this visit, so Today opens even where storage couldn't keep that. */
export function leaveSetup(): void {
  left = true;
}

/** Whether this is a new visitor, read from what is stored now. Used by the route for Today, before it draws anything. */
export function isFirstRun(): boolean {
  if (left) return false;
  const prefs = services.preferences.repository.getSnapshot();
  return shouldStartOnboarding({
    dismissed: prefs.welcomeDismissed,
    hasUsedWize:
      services.journal.list().some((e) => !isEntryEmpty(e)) ||
      services.bookmarks.repository.getSnapshot().length > 0 ||
      Object.keys(services.scenarioProgress.repository.getSnapshot()).length > 0 ||
      services.learning.repository.getSnapshot().attempts.length > 0 ||
      Object.keys(services.habit.repository.getSnapshot().dailyXp).length > 0,
    hasSetUp: prefs.name !== null || prefs.goal !== null || prefs.familiarity !== null || prefs.startingDifficulty !== null || prefs.focusTopics.length > 0 || prefs.reminders.enabled,
  });
}
