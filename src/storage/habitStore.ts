import { compareDateKeys, isValidDateKey } from '../domain/dates';
import { type DailyXp, emptyHabitRecord, type HabitRecord, reconcileHabit, type XpSources } from '../domain/habit';
import { NAMESPACE, type DocumentSpec, isObject } from './document';
import type { KeyValueStore } from './kv';
import { createRepository, type Repository } from './repository';

/** No real day comes near this; anything above is treated as damage and dropped. */
const MAX_DAILY_XP = 100_000;

/** Likewise for a head start: no real history earns one near this. */
const MAX_HEAD_START = 10_000_000;

const dateOrNull = (v: unknown) => (isValidDateKey(v) ? v : null);

function sanitizeDailyXp(raw: unknown): DailyXp {
  const out: DailyXp = {};
  if (!isObject(raw)) return out;
  for (const [day, xp] of Object.entries(raw)) {
    if (isValidDateKey(day) && Number.isInteger(xp) && (xp as number) > 0 && (xp as number) <= MAX_DAILY_XP) out[day] = xp as number;
  }
  return out;
}

function sanitizeEntryXp(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!isObject(raw)) return out;
  for (const [id, xp] of Object.entries(raw)) {
    if (id && Number.isInteger(xp) && (xp as number) > 0 && (xp as number) <= MAX_DAILY_XP) out[id] = xp as number;
  }
  return out;
}

function sanitizeDays(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter(isValidDateKey))].sort(compareDateKeys);
}

/** Sanitise a whole record (also used to read the habit part of a backup). */
export function sanitizeHabit(data: unknown): HabitRecord {
  if (!isObject(data)) return emptyHabitRecord();
  return {
    dailyXp: sanitizeDailyXp(data.dailyXp),
    reflectionXp: sanitizeDailyXp(data.reflectionXp),
    entryXp: sanitizeEntryXp(data.entryXp),
    frozenDays: sanitizeDays(data.frozenDays),
    settledThrough: dateOrNull(data.settledThrough),
    welcomeBackSeenOn: dateOrNull(data.welcomeBackSeenOn),
    // Added without a version bump. A record saved before it existed has none: worked out at the next reconcile.
    headStart: Number.isInteger(data.headStart) && (data.headStart as number) >= 0 && (data.headStart as number) <= MAX_HEAD_START ? (data.headStart as number) : null,
  };
}

/**
 * The habit record (`wize.habit`): what the habit system cannot derive (see
 * `domain/habit.ts`). Each day's exercise and scenario XP, reflection XP per
 * day and per entry, the head start on the level curve, the days a streak
 * freeze covered, the last settled day and when "welcome back" was last
 * shown. Its own document,
 * so nothing else is rewritten for it; every field is checked on read.
 */
export const habitSpec: DocumentSpec<HabitRecord> = {
  key: `${NAMESPACE}.habit`,
  version: 1,
  // No head start worked out yet: someone may have a journal from before the habit system. It comes to 0 for anyone new.
  defaultValue: () => ({ ...emptyHabitRecord(), headStart: null }),
  sanitize: sanitizeHabit,
};

export interface HabitStore {
  repository: Repository<HabitRecord>;
  /**
   * Store what has just been derived: higher XP for any day, freezes just
   * used, and the settled day. Writes only when something changed; returns
   * true if it wrote. Throws if storage rejects the write.
   */
  reconcile(sources: XpSources, today: string, maxFreezes: number): boolean;
  /** Remember that welcome back was shown today. */
  markWelcomeBackSeen(today: string): void;
  /** Forget XP and streak history (used only when the user deletes their progress). */
  clear(): void;
}

export function createHabitStore(kv: KeyValueStore): HabitStore {
  // A stale tab must never write over a record saved by a newer version of Wize.
  const repository = createRepository(kv, habitSpec, { protectNewer: true });
  return {
    repository,
    reconcile(sources, today, maxFreezes) {
      if (repository.readStatus === 'newer') return false;
      const current = repository.sync();
      const next = reconcileHabit(current, sources, today, maxFreezes);
      if (next === current) return false;
      repository.commit(next);
      return true;
    },
    markWelcomeBackSeen(today) {
      const current = repository.sync();
      if (current.welcomeBackSeenOn === today) return;
      repository.commit({ ...current, welcomeBackSeenOn: today });
    },
    clear() {
      repository.sync();
      repository.commit(emptyHabitRecord());
    },
  };
}
