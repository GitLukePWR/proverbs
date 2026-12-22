import { compareDateKeys } from '../domain/dates';
import { emptyHabitRecord, type HabitRecord, headStartOf, mergeHabit, withPractice } from '../domain/habit';
import { isEntryEmpty, sortEntries } from '../domain/journal';
import { type LearningRecord, mergeLearning, seedMastery } from '../domain/learning';
import type { AchievementId } from '../domain/progression';
import { sameFocusTopics } from '../domain/personalise';
import { sameReminders, sanitizeReminders } from '../domain/reminders';
import type { Bookmark, DateKey, JournalEntry, Preferences, ScenarioProgress, TopicId } from '../domain/types';
import { type AchievementLog, type AchievementStore, sanitizeReached } from './achievementStore';
import type { BookmarkStore } from './bookmarkStore';
import { sanitizeHabit, type HabitStore } from './habitStore';
import { isObject } from './document';
import { journalSpec, type JournalStore } from './journalStore';
import { bookmarksSpec } from './bookmarkStore';
import { sanitizeLearning, type LearningStore } from './learningStore';
import { preferencesSpec, type PreferencesStore } from './preferencesStore';
import { scenarioProgressSpec, type ScenarioProgressStore } from './scenarioProgressStore';

/**
 * Backup and restore.
 *
 * A backup is one JSON file holding everything Wize stores: journal entries,
 * bookmarks, preferences, Wisdom in Action progress, the learning record,
 * XP and the days achievements were reached. Restoring merges a backup into what is already on the device. It
 * never deletes anything.
 *
 * Compatibility: the format stays at version 1 and grows only by optional
 * fields, which older versions of Wize ignore (`learning`, `habit`, `achievements`): a backup
 * made now still restores (journal, bookmarks, settings, scenarios) in an
 * older install, and a file without it (made before the learning record
 * existed, or an older journal-only export) restores here. Bump the version
 * only for a change an older reader would get wrong.
 *
 * Everything here is pure (no browser APIs), so the same format can carry a
 * user's data from the web app into a future native app.
 */

export const BACKUP_KIND = 'wize-backup';
export const BACKUP_VERSION = 1;
/** Older journal-only exports (Settings → Export JSON before backups existed). */
const LEGACY_JOURNAL_KIND = 'journal-export';
/** Refuse files larger than this before reading them. */
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

export interface BackupContents {
  journal: JournalEntry[];
  bookmarks: Bookmark[];
  /** Null when the file holds no preferences (e.g. a journal-only export). */
  preferences: Preferences | null;
  scenarioProgress: ScenarioProgress[];
  /** Null when the file holds no learning record (made before it existed, or a journal-only export). */
  learning: LearningRecord | null;
  /**
   * XP per day and the days a streak freeze covered. Optional: null or
   * absent when the file has none (made before the habit system existed);
   * the journal and progress it brings in are counted again on this device.
   */
  habit?: HabitRecord | null;
  /** The day each achievement was reached. Absent when the file has none (made before December 2026). */
  achievements?: AchievementLog['seen'];
}

export interface ParsedBackup extends BackupContents {
  kind: typeof BACKUP_KIND | typeof LEGACY_JOURNAL_KIND;
  exportedAt: string | null;
  /** Journal entries in the file that were unreadable and skipped. */
  skippedEntries: number;
  /** The file's settings were saved before lesson sounds existed, so this device's sound choice is kept. */
  noSounds?: boolean;
  /** The file's settings were saved before the daily goal existed, so this device's goal is kept. */
  noDailyGoal?: boolean;
  /** The file's settings were saved before reminders existed, so this device's reminder choice is kept. */
  noReminders?: boolean;
  /** The file's settings were saved before onboarding asked about level (S10), so this device's answers and level are kept. */
  noLevel?: boolean;
  /** The file's settings were saved before the character existed, so this device's look is kept. */
  noCharacter?: boolean;
  /** Likewise before accessories and backgrounds. */
  noAccessories?: boolean;
}

export type ParseResult = { ok: true; backup: ParsedBackup } | { ok: false; error: string };

/** Serialise everything worth keeping. Empty journal drafts are left out. */
export function createBackup(contents: BackupContents, now = new Date()): string {
  return JSON.stringify(
    {
      app: 'wize',
      kind: BACKUP_KIND,
      version: BACKUP_VERSION,
      exportedAt: now.toISOString(),
      journal: sortEntries(contents.journal.filter((e) => !isEntryEmpty(e))),
      bookmarks: contents.bookmarks,
      preferences: contents.preferences,
      scenarioProgress: contents.scenarioProgress,
      learning: contents.learning && { attempts: contents.learning.attempts, mastery: contents.learning.mastery },
      // The device's welcome-back day is left out: it isn't progress.
      habit: contents.habit
        ? {
            dailyXp: contents.habit.dailyXp,
            reflectionXp: contents.habit.reflectionXp,
            entryXp: contents.habit.entryXp,
            frozenDays: contents.habit.frozenDays,
            settledThrough: contents.habit.settledThrough,
            // Null (not worked out yet) is left out, and worked out from the XP on restore.
            headStart: contents.habit.headStart ?? undefined,
          }
        : undefined,
      achievements: contents.achievements,
    },
    null,
    2,
  );
}

const NOT_A_BACKUP = 'This file isn’t a Wize backup. Choose a .json file downloaded from Wize Settings.';

/** Read a backup file's text. Every record is validated with the same rules the stores use. */
export function parseBackup(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: NOT_A_BACKUP };
  }
  if (!isObject(raw) || raw.app !== 'wize') return { ok: false, error: NOT_A_BACKUP };

  const version = typeof raw.version === 'number' ? raw.version : NaN;
  const exportedAt = typeof raw.exportedAt === 'string' && !Number.isNaN(Date.parse(raw.exportedAt)) ? raw.exportedAt : null;

  if (raw.kind === LEGACY_JOURNAL_KIND) {
    if (version !== 1) return { ok: false, error: tooNew() };
    const entries = Array.isArray(raw.entries) ? raw.entries : null;
    if (!entries) return { ok: false, error: NOT_A_BACKUP };
    const journal = Object.values(journalSpec.sanitize(entries));
    return {
      ok: true,
      backup: { kind: LEGACY_JOURNAL_KIND, exportedAt, journal, bookmarks: [], preferences: null, scenarioProgress: [], learning: null, skippedEntries: entries.length - journal.length },
    };
  }

  if (raw.kind === BACKUP_KIND) {
    if (!(version >= 1)) return { ok: false, error: NOT_A_BACKUP };
    if (version > BACKUP_VERSION) return { ok: false, error: tooNew() };
    const entries = Array.isArray(raw.journal) ? raw.journal : [];
    const journal = Object.values(journalSpec.sanitize(entries));
    return {
      ok: true,
      backup: {
        kind: BACKUP_KIND,
        exportedAt,
        journal,
        bookmarks: bookmarksSpec.sanitize(raw.bookmarks),
        preferences: isObject(raw.preferences) ? preferencesSpec.sanitize(raw.preferences) : null,
        scenarioProgress: Object.values(scenarioProgressSpec.sanitize(raw.scenarioProgress)),
        learning: isObject(raw.learning) ? sanitizeLearning(raw.learning) : null,
        habit: isObject(raw.habit) ? { ...sanitizeHabit(raw.habit), welcomeBackSeenOn: null } : null,
        achievements: sanitizeReached(raw.achievements),
        skippedEntries: entries.length - journal.length,
        ...(isObject(raw.preferences) && !('sounds' in raw.preferences) ? { noSounds: true } : {}),
        ...(isObject(raw.preferences) && !('dailyGoal' in raw.preferences) ? { noDailyGoal: true } : {}),
        ...(isObject(raw.preferences) && !('reminders' in raw.preferences) ? { noReminders: true } : {}),
        ...(isObject(raw.preferences) && !('familiarity' in raw.preferences) ? { noLevel: true } : {}),
        ...(isObject(raw.preferences) && !('outfit' in raw.preferences) ? { noCharacter: true } : {}),
        ...(isObject(raw.preferences) && !('accessory' in raw.preferences) ? { noAccessories: true } : {}),
      },
    };
  }

  return { ok: false, error: NOT_A_BACKUP };
}

function tooNew() {
  return 'This backup was made by a newer version of Wize. Reload the app to update it, then try again.';
}

export interface CurrentData {
  journal: Record<string, JournalEntry>;
  bookmarks: Bookmark[];
  preferences: Preferences;
  scenarioProgress: Record<string, ScenarioProgress>;
  learning: LearningRecord;
  /** Optional so callers without the habit system still work; treated as empty. */
  habit?: HabitRecord;
  achievements?: AchievementLog;
}

export interface RestorePlan {
  journal: Record<string, JournalEntry>;
  bookmarks: Bookmark[];
  scenarioProgress: Record<string, ScenarioProgress>;
  learning: LearningRecord;
  habit: HabitRecord;
  /** Null when the backup reached nothing this device hadn't, or no log was given. */
  achievements: AchievementLog | null;
  /** Null when the backup has no preferences, or they match this device's. */
  preferences: Preferences | null;
  summary: {
    entriesAdded: number;
    entriesUpdated: number;
    /** Entries in the backup that are already on this device (same or newer copy). */
    entriesUnchanged: number;
    bookmarksAdded: number;
    scenariosAdded: number;
    scenariosUpdated: number;
    /** Proverbs new to the learning record (from the backup's record, or seeded from its journal). */
    learningAdded: number;
    /** Proverbs whose learning progress the backup replaces with a more recent copy. */
    learningUpdated: number;
    /** Answered exercises added to the history. */
    attemptsAdded: number;
    /** Days of practice history (XP) the backup adds or raises. */
    practiceDaysAdded: number;
    /** The backup's level is carried over from before levels took more XP, and stands higher than this device's. */
    levelRaised: boolean;
    /** Achievements reached on the other device and not noted here. */
    achievementsAdded: number;
    /** The backup's settings differ from this device's and will replace them. */
    preferencesChanged: boolean;
    skippedEntries: number;
  };
}

const newer = (a: string, b: string) => Date.parse(a) > Date.parse(b);

/**
 * Merge a backup into the current data without deleting anything.
 * Records are matched by ID; when both sides have one, the most recently
 * updated copy wins. Bookmarks are a union.
 *
 * Learning: mastery per proverb, the newer copy wins (real answers always
 * beat a seed); attempts are a union by id. A backup without a learning
 * record (made before it existed, or journal-only) has the entries and scenarios it brings
 * in seeded the same way as the first-run migration, for proverbs with no
 * mastery yet (`today` is the local day), so its progress is kept too.
 */
export function planRestore(current: CurrentData, backup: ParsedBackup, today: DateKey): RestorePlan {
  const journal = { ...current.journal };
  // Records the restore brings in, for seeding learning from a backup that has no learning record.
  const arrivedEntries: JournalEntry[] = [];
  const arrivedProgress: ScenarioProgress[] = [];
  let entriesAdded = 0;
  let entriesUpdated = 0;
  let entriesUnchanged = 0;
  for (const entry of backup.journal) {
    const existing = journal[entry.id];
    if (!existing) {
      journal[entry.id] = entry;
      arrivedEntries.push(entry);
      entriesAdded++;
    } else if (newer(entry.updatedAt, existing.updatedAt)) {
      journal[entry.id] = entry;
      arrivedEntries.push(entry);
      entriesUpdated++;
    } else if (entry.updatedAt === existing.updatedAt && entry.followThrough && !existing.followThrough) {
      // Saying how a plan went leaves updatedAt alone, so the same writing can
      // arrive with an answer this device doesn't have yet: keep the answer.
      journal[entry.id] = { ...existing, followThrough: entry.followThrough };
      entriesUpdated++;
    } else {
      entriesUnchanged++;
    }
  }

  const have = new Set(current.bookmarks.map((b) => b.proverbId));
  const addedBookmarks = backup.bookmarks.filter((b) => !have.has(b.proverbId));
  const bookmarks = [...current.bookmarks, ...addedBookmarks].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  const scenarioProgress = { ...current.scenarioProgress };
  let scenariosAdded = 0;
  let scenariosUpdated = 0;
  for (const progress of backup.scenarioProgress) {
    const existing = scenarioProgress[progress.scenarioId];
    if (!existing) {
      scenarioProgress[progress.scenarioId] = progress;
      arrivedProgress.push(progress);
      scenariosAdded++;
    } else if (newer(progress.updatedAt, existing.updatedAt)) {
      scenarioProgress[progress.scenarioId] = progress;
      arrivedProgress.push(progress);
      scenariosUpdated++;
    }
  }

  const merged = mergeLearning(current.learning, backup.learning ?? { attempts: [], mastery: {} });
  // A backup with its own learning record is taken as it is; an older one has
  // its journal and Wisdom in Action seeded, as on first run.
  const seeded = backup.learning ? {} : seedMastery({ journal: arrivedEntries, scenarioProgress: arrivedProgress }, today);
  const unseeded = Object.values(seeded).filter((state) => !merged.record.mastery[state.proverbId]);
  const learning: LearningRecord =
    unseeded.length === 0
      ? merged.record
      : { ...merged.record, mastery: { ...merged.record.mastery, ...Object.fromEntries(unseeded.map((s) => [s.proverbId, s])) } };

  // Focus topics are a list: the same topics in another order are no change.
  // Reminders are a small object: the same choice is no change.
  const samePreference = (a: unknown, b: unknown) =>
    Array.isArray(a) && Array.isArray(b)
      ? sameFocusTopics(a as TopicId[], b as TopicId[])
      : isObject(a) && isObject(b)
        ? 'level' in a || 'level' in b
          ? a.level === b.level && a.at === b.at
          : sameReminders(sanitizeReminders(a), sanitizeReminders(b))
        : a === b;

  // Once the welcome is closed on either side it stays closed: an older backup
  // (which lacks the flag) must never bring it back. The flag alone is not a
  // setting the user would recognise, so it doesn't count as a change. (A backup
  // whose only difference is the flag leaves it unwritten; that's harmless,
  // because the restored data itself means the welcome won't be shown.)
  const incoming = backup.preferences && {
    ...backup.preferences,
    welcomeDismissed: backup.preferences.welcomeDismissed || current.preferences.welcomeDismissed,
    // A file from before lesson sounds only has the default (off), not a choice: keep this device's.
    sounds: backup.noSounds ? current.preferences.sounds : backup.preferences.sounds,
    // A file from before the daily goal only has the default, not a choice: keep this device's.
    dailyGoal: backup.noDailyGoal ? current.preferences.dailyGoal : backup.preferences.dailyGoal,
    // Likewise a file from before reminders: keep this device's reminder choice.
    reminders: backup.noReminders ? current.preferences.reminders : backup.preferences.reminders,
    // Like the welcome, a reminder offer answered on either side stays answered.
    reminderOfferClosed: backup.preferences.reminderOfferClosed || current.preferences.reminderOfferClosed,
    // A file from before S10 has no onboarding answers or level: keep this device's.
    ...(backup.noLevel
      ? {
          goal: current.preferences.goal,
          familiarity: current.preferences.familiarity,
          startingDifficulty: current.preferences.startingDifficulty,
          startingDifficultySetAt: current.preferences.startingDifficultySetAt,
          levelCheckpoint: current.preferences.levelCheckpoint,
        }
      : {}),
    // A file from before the character has only the default look: keep this device's.
    ...(backup.noCharacter
      ? {
          outfit: current.preferences.outfit,
          skinTone: current.preferences.skinTone,
          hairStyle: current.preferences.hairStyle,
          hairColour: current.preferences.hairColour,
        }
      : {}),
    ...(backup.noAccessories ? { accessory: current.preferences.accessory, backdrop: current.preferences.backdrop } : {}),
    // A file with no name in it never takes this device's away.
    name: backup.preferences.name ?? current.preferences.name,
    // Like the welcome: items looked at on either side stay looked at.
    itemsSeen: [...new Set([...current.preferences.itemsSeen, ...backup.preferences.itemsSeen])],
  };
  const preferencesChanged =
    incoming !== null &&
    (Object.keys(incoming) as (keyof Preferences)[]).some((key) => !DEVICE_FLAGS.has(key) && !samePreference(incoming[key], current.preferences[key]));

  // XP history: the higher value per day, and every covered streak day. A
  // file without it adds nothing here; what it brings in is counted again.
  const currentHabit = current.habit ?? emptyHabitRecord();
  // The exception is the head start: a file with no XP history is from before the levels changed.
  const old: HabitRecord = { ...emptyHabitRecord(), headStart: null };
  const oldHeadStart = backup.habit ? 0 : headStartOf(withPractice(old, { attempts: backup.learning?.attempts ?? [], journal: backup.journal, scenarioProgress: backup.scenarioProgress }));
  const habit = backup.habit
    ? mergeHabit(currentHabit, backup.habit)
    : { record: oldHeadStart > headStartOf(currentHabit) ? { ...currentHabit, headStart: oldHeadStart } : currentHabit, daysAdded: 0, headStartRaised: oldHeadStart > headStartOf(currentHabit) };

  // Achievements: every one either side reached, on the earlier of the two days.
  const log = current.achievements;
  const reached = { ...log?.seen };
  let achievementsAdded = 0;
  let achievementsChanged = false;
  for (const [id, day] of Object.entries(backup.achievements ?? {}) as [AchievementId, DateKey][]) {
    const here = reached[id];
    if (here && compareDateKeys(here, day) <= 0) continue;
    if (!here) achievementsAdded++;
    reached[id] = day;
    achievementsChanged = true;
  }

  return {
    journal,
    bookmarks,
    scenarioProgress,
    learning,
    habit: habit.record,
    achievements: log && achievementsChanged ? { ...log, seen: reached } : null,
    preferences: preferencesChanged ? incoming : null,
    summary: {
      entriesAdded,
      entriesUpdated,
      entriesUnchanged,
      bookmarksAdded: addedBookmarks.length,
      scenariosAdded,
      scenariosUpdated,
      learningAdded: merged.masteryAdded + unseeded.length,
      learningUpdated: merged.masteryUpdated,
      attemptsAdded: merged.attemptsAdded,
      practiceDaysAdded: habit.daysAdded,
      levelRaised: habit.headStartRaised,
      achievementsAdded: log ? achievementsAdded : 0,
      preferencesChanged,
      skippedEntries: backup.skippedEntries,
    },
  };
}

/** Device UI state carried with preferences that the user wouldn't recognise as a setting. */
const DEVICE_FLAGS = new Set<keyof Preferences>(['welcomeDismissed', 'reminderOfferClosed', 'itemsSeen']);

/** True when restoring would change nothing on this device. */
export function isEmptyPlan({ summary: s }: RestorePlan): boolean {
  return (
    s.entriesAdded + s.entriesUpdated + s.bookmarksAdded + s.scenariosAdded + s.scenariosUpdated + s.learningAdded + s.learningUpdated + s.attemptsAdded + s.practiceDaysAdded + s.achievementsAdded === 0 &&
    !s.levelRaised &&
    !s.preferencesChanged
  );
}

export interface RestoreStores {
  journal: JournalStore;
  bookmarks: BookmarkStore;
  preferences: PreferencesStore;
  scenarioProgress: ScenarioProgressStore;
  learning: LearningStore;
  /** Optional so callers without the habit system still work. */
  habit?: HabitStore;
  achievements?: AchievementStore;
}

/**
 * Write a plan to the stores. If any write fails (e.g. storage is full),
 * the writes already made are rolled back, so a restore is all or nothing.
 * Throws after rolling back.
 */
export function applyRestore(stores: RestoreStores, plan: RestorePlan): void {
  const steps: { repo: { getSnapshot(): unknown; commit(v: never): void }; next: unknown }[] = [
    { repo: stores.journal.repository, next: plan.journal },
    { repo: stores.scenarioProgress.repository, next: plan.scenarioProgress },
    { repo: stores.bookmarks.repository, next: plan.bookmarks },
    { repo: stores.learning.repository, next: plan.learning },
  ];
  if (stores.habit && plan.habit !== stores.habit.repository.getSnapshot()) steps.push({ repo: stores.habit.repository, next: plan.habit });
  if (stores.achievements && plan.achievements) steps.push({ repo: stores.achievements.repository, next: plan.achievements });
  if (plan.preferences) steps.push({ repo: stores.preferences.repository, next: plan.preferences });

  const done: { repo: (typeof steps)[number]['repo']; previous: unknown }[] = [];
  try {
    for (const { repo, next } of steps) {
      const previous = repo.getSnapshot();
      repo.commit(next as never);
      done.push({ repo, previous });
    }
  } catch (error) {
    for (const { repo, previous } of done.reverse()) {
      try {
        repo.commit(previous as never);
      } catch {
        // The previous value was already stored once, so this should fit; nothing more can be done.
      }
    }
    throw error;
  }
}
