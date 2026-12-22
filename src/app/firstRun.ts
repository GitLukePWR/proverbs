import { isEntryEmpty } from '../domain/journal';
import { shouldStartOnboarding } from '../domain/welcome';
import { services } from './services';

let left = false;

/** Setup was finished or skipped in this visit, so Today opens even where storage couldn't keep that. */
export function leaveSetup(): void {
  left = true;
}

/** Tests only: start each test as a new visit. */
export function forgetLeftSetup(): void {
  left = false;
}

/** Whether this is a new visitor, read from what is stored now. Used by the route for Today, before it draws anything. */
export function isFirstRun(): boolean {
  if (left) return false;
  const prefs = services.preferences.repository.getSnapshot();
  // A first setup under way is carried on, even if a shared proverb was saved or answered in between.
  const draft = services.onboarding.repository.getSnapshot();
  if (!prefs.welcomeDismissed && draft && draft.stage !== 'welcome' && draft.basis === undefined) return true;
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
