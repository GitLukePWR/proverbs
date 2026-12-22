import { isValidDateKey } from '../domain/dates';
import { type AchievementId, isAchievementId } from '../domain/achievements';
import type { DateKey } from '../domain/types';
import { NAMESPACE, type DocumentSpec, isObject } from './document';
import type { KeyValueStore } from './kv';
import { createRepository, type Repository } from './repository';

/**
 * Which achievements this device has already noticed, and when
 * (`wize.achievements`), so each is celebrated once.
 *
 * Device-only, like the reminder log, and deliberately left out of backups:
 * whether an achievement is reached is derived from the journal, learning
 * record, habit ledger and Wisdom in Action, which backups already carry.
 * Restoring on another device works the milestones out again; the only
 * thing that depends on this document is whether a toast has been shown
 * here. It holds no journal text.
 */
export interface AchievementLog {
  /** The day each achievement was first noticed on this device. */
  seen: Partial<Record<AchievementId, DateKey>>;
  /**
   * False until the first look on this device. That first look records
   * everything already reached without a toast, so someone who has used
   * Wize for months isn't greeted by a burst of celebrations.
   */
  started: boolean;
  /**
   * The last day whose finished Done card has been on screen, so the day's
   * celebration plays once and never on a later look.
   */
  dayDoneOn: DateKey | null;
}

export const achievementSpec: DocumentSpec<AchievementLog> = {
  key: `${NAMESPACE}.achievements`,
  version: 1,
  defaultValue: () => ({ seen: {}, started: false, dayDoneOn: null }),
  sanitize(data) {
    const d = isObject(data) ? data : {};
    const seen: Partial<Record<AchievementId, DateKey>> = {};
    if (isObject(d.seen)) for (const [id, day] of Object.entries(d.seen)) if (isAchievementId(id) && isValidDateKey(day)) seen[id] = day;
    return { seen, started: d.started === true, dayDoneOn: isValidDateKey(d.dayDoneOn) ? d.dayDoneOn : null };
  },
};

export interface AchievementStore {
  repository: Repository<AchievementLog>;
  /**
   * Note achievements as seen today and return those this call noted (the
   * ones to celebrate). Re-reads storage first, so when two tabs notice the
   * same milestone only one celebrates it. Returns nothing if the write
   * fails: better no toast than the same toast on every change.
   */
  claim(ids: readonly AchievementId[], today: DateKey): AchievementId[];
  /** The first look on this device: note what is already reached, quietly. */
  start(ids: readonly AchievementId[], today: DateKey): void;
  /** Note that this day's finished Done card has been seen. Nothing to do if it can't be saved: at worst the celebration plays again. */
  markDayDone(day: DateKey): void;
  /** Forget every achievement (not that today is done), so the next look starts quietly again (after clearing progress). */
  reset(): void;
}

export function createAchievementStore(kv: KeyValueStore): AchievementStore {
  // A log written by a newer version of Wize is left alone: read as empty here, never overwritten.
  const repository = createRepository(kv, achievementSpec, { protectNewer: true });

  const note = (ids: readonly AchievementId[], today: DateKey, started: boolean): AchievementId[] => {
    const current = repository.sync();
    const fresh = [...new Set(ids)].filter((id) => !current.seen[id]);
    if (fresh.length === 0 && current.started === started) return [];
    const seen = { ...current.seen };
    for (const id of fresh) seen[id] = today;
    try {
      repository.commit({ ...current, seen, started: current.started || started });
    } catch {
      return [];
    }
    return fresh;
  };

  return {
    repository,
    claim: (ids, today) => note(ids, today, true),
    start(ids, today) {
      if (repository.sync().started) return;
      note(ids, today, true);
    },
    markDayDone(day) {
      if (repository.sync().dayDoneOn === day) return;
      try {
        repository.commit({ ...repository.getSnapshot(), dayDoneOn: day });
      } catch {
        // It may play once more, which is harmless.
      }
    },
    reset() {
      if (repository.readStatus === 'newer') return;
      try {
        repository.commit({ seen: {}, started: false, dayDoneOn: repository.sync().dayDoneOn });
      } catch {
        // Nothing lost: at worst, a milestone stays marked as reached.
      }
    },
  };
}

