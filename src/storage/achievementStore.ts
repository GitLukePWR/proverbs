import { isValidDateKey } from '../domain/dates';
import { type AchievementId, isAchievementId } from '../domain/achievements';
import { ACHIEVEMENT_CATALOGUE } from '../domain/progression';
import type { DateKey } from '../domain/types';
import { NAMESPACE, type DocumentSpec, isObject } from './document';
import type { KeyValueStore } from './kv';
import { createRepository, type Repository } from './repository';

/**
 * Which achievements this device has already noticed, and when
 * (`wize.achievements`), so each is celebrated once.
 *
 * Whether an achievement is reached is derived from the journal, learning
 * record, habit ledger and Wisdom in Action. The day each was noticed is
 * kept as well, and goes into backups, so one stays reached (with what it
 * unlocked) after an entry behind it is deleted. The rest of this document
 * is about this device: which message has been shown here. It holds no
 * journal text.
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
  /**
   * Which set of achievements was last looked at (`ACHIEVEMENT_CATALOGUE`).
   * When Wize has gained some since, those already reached are noted with
   * one message instead of one each.
   */
  catalogue: number;
  /** Those noted that way: reached some day before the one in `seen`, so no day is shown. */
  undated: AchievementId[];
}

/** The days in a stored log or a backup, keeping only what can be read. */
export function sanitizeReached(raw: unknown): Partial<Record<AchievementId, DateKey>> {
  const seen: Partial<Record<AchievementId, DateKey>> = {};
  if (isObject(raw)) for (const [id, day] of Object.entries(raw)) if (isAchievementId(id) && isValidDateKey(day)) seen[id] = day;
  return seen;
}

export const achievementSpec: DocumentSpec<AchievementLog> = {
  key: `${NAMESPACE}.achievements`,
  // Version 2 came with the second set. A tab still running version 1 drops ids it doesn't know
  // when it writes; it leaves a newer version alone, so what was reached is never lost to one.
  version: 2,
  migrations: { 1: (data) => (isObject(data) ? { ...data, catalogue: 1 } : data) },
  defaultValue: () => ({ seen: {}, started: false, dayDoneOn: null, catalogue: ACHIEVEMENT_CATALOGUE, undated: [] }),
  sanitize(data) {
    const d = isObject(data) ? data : {};
    const catalogue = Number.isInteger(d.catalogue) && (d.catalogue as number) >= 1 ? (d.catalogue as number) : 1;
    const seen = sanitizeReached(d.seen);
    const undated = Array.isArray(d.undated) ? [...new Set(d.undated.filter(isAchievementId))].filter((id) => seen[id]) : [];
    return { seen, started: d.started === true, dayDoneOn: isValidDateKey(d.dayDoneOn) ? d.dayDoneOn : null, catalogue, undated };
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
  /** Wize has gained achievements since the last look: note those already reached and return them, for one message. */
  catchUp(ids: readonly AchievementId[], today: DateKey): AchievementId[];
  /** Note that this day's finished Done card has been seen. Nothing to do if it can't be saved: at worst the celebration plays again. */
  markDayDone(day: DateKey): void;
  /** Forget every achievement (not that today is done), so the next look starts quietly again (after clearing progress). */
  reset(): void;
}

export function createAchievementStore(kv: KeyValueStore): AchievementStore {
  // A log written by a newer version of Wize is left alone: read as empty here, never overwritten.
  const repository = createRepository(kv, achievementSpec, { protectNewer: true });

  const note = (ids: readonly AchievementId[], today: DateKey, catalogue?: number, undated = false): AchievementId[] => {
    const current = repository.sync();
    const fresh = [...new Set(ids)].filter((id) => !current.seen[id]);
    if (fresh.length === 0 && current.started && (catalogue === undefined || current.catalogue >= catalogue)) return [];
    const seen = { ...current.seen };
    for (const id of fresh) seen[id] = today;
    try {
      repository.commit({ ...current, seen, started: true, catalogue: Math.max(current.catalogue, catalogue ?? 0), undated: undated ? [...current.undated, ...fresh] : current.undated });
    } catch {
      return [];
    }
    return fresh;
  };

  return {
    repository,
    claim: (ids, today) => note(ids, today),
    start(ids, today) {
      if (repository.sync().started) return;
      note(ids, today, ACHIEVEMENT_CATALOGUE);
    },
    catchUp: (ids, today) => note(ids, today, ACHIEVEMENT_CATALOGUE, true),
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
        repository.commit({ seen: {}, started: false, dayDoneOn: repository.sync().dayDoneOn, catalogue: ACHIEVEMENT_CATALOGUE, undated: [] });
      } catch {
        // Nothing lost: at worst, a milestone stays marked as reached.
      }
    },
  };
}

