import { createBookmarkStore } from '../storage/bookmarkStore';
import { createHabitStore } from '../storage/habitStore';
import { createJournalStore } from '../storage/journalStore';
import { createWebStorageStore } from '../storage/kv';
import { createLearningStore } from '../storage/learningStore';
import { createPreferencesStore } from '../storage/preferencesStore';
import { createReminderLogStore } from '../storage/reminderLogStore';
import { createScenarioProgressStore } from '../storage/scenarioProgressStore';

/**
 * Composition root: the only place that knows persistence is localStorage.
 * Swap `kv` (or the stores) here to move to native storage or a sync service.
 */
const kv = createWebStorageStore(() => (typeof window !== 'undefined' ? window.localStorage : undefined));

export const services = {
  storageIsPersistent: kv.persistent,
  journal: createJournalStore(kv),
  bookmarks: createBookmarkStore(kv),
  preferences: createPreferencesStore(kv),
  scenarioProgress: createScenarioProgressStore(kv),
  learning: createLearningStore(kv),
  habit: createHabitStore(kv),
  reminderLog: createReminderLogStore(kv),
};

const stores = [services.journal, services.bookmarks, services.preferences, services.scenarioProgress, services.learning, services.habit, services.reminderLog];

export const storageRecoveredFromError = stores.some((s) => s.repository.readStatus === 'recovered' || s.repository.readStatus === 'newer');

// The first time the learning record exists, seed it from the journal and
// Wisdom in Action, so progress made before it existed is kept. Runs once.
services.learning.seedIfNeeded(() => ({
  journal: services.journal.list(),
  scenarioProgress: Object.values(services.scenarioProgress.repository.getSnapshot()),
}));

// Keep multiple open tabs in step.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    for (const store of stores) {
      if (event.key === null || event.key === store.repository.key) store.repository.reload();
    }
  });
}
