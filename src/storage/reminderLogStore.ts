import { isValidDateKey } from '../domain/dates';
import type { DateKey } from '../domain/types';
import { NAMESPACE, type DocumentSpec, isObject } from './document';
import type { KeyValueStore } from './kv';
import { createRepository, type Repository } from './repository';

/**
 * The last day a reminder was shown on this device. Shared by every open
 * tab through storage, so only one of them shows the day's reminder. Device
 * state, so it is not part of backups.
 */
export interface ReminderLog {
  lastNotifiedOn: DateKey | null;
}

export const reminderLogSpec: DocumentSpec<ReminderLog> = {
  key: `${NAMESPACE}.reminderLog`,
  version: 1,
  defaultValue: () => ({ lastNotifiedOn: null }),
  sanitize(data) {
    const d = isObject(data) ? data : {};
    return { lastNotifiedOn: isValidDateKey(d.lastNotifiedOn) ? d.lastNotifiedOn : null };
  },
};

export interface ReminderLogStore {
  repository: Repository<ReminderLog>;
  /**
   * Claim today's reminder for this tab. Re-reads storage first, so a tab
   * that already showed today's reminder wins. Returns false if one was
   * already shown today, or if the claim can't be saved (better to stay
   * quiet than to risk a second reminder).
   */
  claim(today: DateKey): boolean;
  /**
   * Undo a claim whose reminder could not be shown, restoring the day
   * before it, so a later check can try again. Leaves storage alone if
   * another tab has written since.
   */
  release(today: DateKey, previous: DateKey | null): void;
}

export function createReminderLogStore(kv: KeyValueStore): ReminderLogStore {
  const repository = createRepository(kv, reminderLogSpec);
  return {
    repository,
    claim(today) {
      if (repository.sync().lastNotifiedOn === today) return false;
      try {
        repository.commit({ lastNotifiedOn: today });
      } catch {
        return false;
      }
      return true;
    },
    release(today, previous) {
      if (repository.sync().lastNotifiedOn !== today) return;
      try {
        repository.commit({ lastNotifiedOn: previous });
      } catch {
        // Stays claimed: at worst, no reminder today.
      }
    },
  };
}
