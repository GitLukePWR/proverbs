import { DEFAULT_TRANSLATION_ID, isTranslationId } from '../content/translations';
import { TOPICS } from '../content/topics';
import { DEFAULT_DAILY_TIME, isDailyTime, sanitizeFocusTopics } from '../domain/personalise';
import type { Preferences } from '../domain/types';
import { NAMESPACE, type DocumentSpec, isObject } from './document';
import type { KeyValueStore } from './kv';
import { createRepository, type Repository } from './repository';

export const DEFAULT_PREFERENCES: Preferences = { translationId: DEFAULT_TRANSLATION_ID, readingSize: 'standard', theme: 'system', welcomeDismissed: false, focusTopics: [], dailyTime: DEFAULT_DAILY_TIME, sounds: false };

const TOPIC_IDS = TOPICS.map((t) => t.id);

export const preferencesSpec: DocumentSpec<Preferences> = {
  key: `${NAMESPACE}.preferences`,
  version: 1,
  defaultValue: () => ({ ...DEFAULT_PREFERENCES, focusTopics: [] }),
  sanitize(data) {
    const d = isObject(data) ? data : {};
    return {
      translationId: isTranslationId(d.translationId) ? d.translationId : DEFAULT_PREFERENCES.translationId,
      readingSize: d.readingSize === 'large' ? 'large' : 'standard',
      // Added after v1 shipped: older documents simply lack it and get the default,
      // so no schema version bump or migration is needed.
      theme: d.theme === 'light' || d.theme === 'dark' ? d.theme : 'system',
      // Also added later. Only an explicit `true` counts as dismissed.
      welcomeDismissed: d.welcomeDismissed === true,
      // Personalisation (R5), also added without a version bump.
      focusTopics: sanitizeFocusTopics(d.focusTopics, TOPIC_IDS),
      dailyTime: isDailyTime(d.dailyTime) ? d.dailyTime : DEFAULT_DAILY_TIME,
      // Lesson sounds (S5), added without a version bump. Only an explicit `true` turns them on.
      sounds: d.sounds === true,
    };
  },
};

export interface PreferencesStore {
  repository: Repository<Preferences>;
  update(patch: Partial<Preferences>): void;
}

export function createPreferencesStore(kv: KeyValueStore): PreferencesStore {
  const repository = createRepository(kv, preferencesSpec);
  return {
    repository,
    update: (patch) => repository.commit({ ...repository.getSnapshot(), ...patch }),
  };
}
