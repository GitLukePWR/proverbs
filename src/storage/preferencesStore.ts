import { DEFAULT_LOOK, isAccessoryId, isBackdropId, isHairColour, isHairStyle, isItemId, isOutfitId, isSkinTone, type ItemId } from '../domain/character';
import { DEFAULT_TRANSLATION_ID, isTranslationId } from '../content/translations';
import { TOPICS } from '../content/topics';
import { isDifficulty, isFamiliarity, isLearningGoal, sanitizeLevelCheckpoint } from '../domain/difficulty';
import { defaultGoalFor, isDailyGoal } from '../domain/habit';
import { DEFAULT_DAILY_TIME, isDailyTime, sanitizeFocusTopics } from '../domain/personalise';
import { sanitizeName } from '../domain/name';
import { DEFAULT_REMINDERS, sanitizeReminders } from '../domain/reminders';
import type { Preferences } from '../domain/types';
import { NAMESPACE, type DocumentSpec, isObject } from './document';
import type { KeyValueStore } from './kv';
import { createRepository, type Repository } from './repository';

export const DEFAULT_PREFERENCES: Preferences = { translationId: DEFAULT_TRANSLATION_ID, readingSize: 'standard', theme: 'system', welcomeDismissed: false, name: null, focusTopics: [], dailyTime: DEFAULT_DAILY_TIME, sounds: false, dailyGoal: defaultGoalFor(DEFAULT_DAILY_TIME), reminders: DEFAULT_REMINDERS, reminderOfferClosed: false, goal: null, familiarity: null, startingDifficulty: null, startingDifficultySetAt: null, levelCheckpoint: null, outfit: DEFAULT_LOOK.outfit, accessory: null, backdrop: null, skinTone: DEFAULT_LOOK.skinTone, hairStyle: DEFAULT_LOOK.hairStyle, hairColour: DEFAULT_LOOK.hairColour, itemsSeen: [] };

/**
 * Before accessories and backgrounds, the outfits looked at were stored as
 * the highest level among them. These were all there was.
 */
const FIRST_OUTFITS: readonly [ItemId, number][] = [['scarf', 2], ['cloak', 3], ['shawl', 5], ['robe', 7], ['hood', 9], ['mantle', 10], ['lamplight', 12]];
const seenByLevel = (level: unknown): ItemId[] => (typeof level === 'number' ? FIRST_OUTFITS.filter(([, from]) => from <= level).map(([id]) => id) : []);

const TOPIC_IDS = TOPICS.map((t) => t.id);

export const preferencesSpec: DocumentSpec<Preferences> = {
  key: `${NAMESPACE}.preferences`,
  version: 1,
  defaultValue: () => ({ ...DEFAULT_PREFERENCES, focusTopics: [], itemsSeen: [], reminders: { ...DEFAULT_REMINDERS } }),
  sanitize(data) {
    const d = isObject(data) ? data : {};
    const dailyTime = isDailyTime(d.dailyTime) ? d.dailyTime : DEFAULT_DAILY_TIME;
    return {
      translationId: isTranslationId(d.translationId) ? d.translationId : DEFAULT_PREFERENCES.translationId,
      readingSize: d.readingSize === 'large' ? 'large' : 'standard',
      // Added after v1 shipped: older documents simply lack it and get the default,
      // so no schema version bump or migration is needed.
      theme: d.theme === 'light' || d.theme === 'dark' ? d.theme : 'system',
      // Also added later. Only an explicit `true` counts as dismissed.
      welcomeDismissed: d.welcomeDismissed === true,
      // The optional name, also added without a version bump.
      name: sanitizeName(d.name),
      // Personalisation (R5), also added without a version bump.
      focusTopics: sanitizeFocusTopics(d.focusTopics, TOPIC_IDS),
      dailyTime,
      // Lesson sounds (S5), added without a version bump. Only an explicit `true` turns them on.
      sounds: d.sounds === true,
      // The habit system (S7), also without a version bump. Until a goal is
      // chosen, it follows the daily time (Quick → Gentle, Standard → Steady, Deep → Full).
      dailyGoal: isDailyGoal(d.dailyGoal) ? d.dailyGoal : defaultGoalFor(dailyTime),
      // Reminders (S12), also without a version bump: off at 08:00 until chosen.
      reminders: sanitizeReminders(d.reminders),
      reminderOfferClosed: d.reminderOfferClosed === true,
      // Onboarding answers and the starting level (S10), also without a version
      // bump: older documents have none, so lessons start at standard and adapt.
      goal: isLearningGoal(d.goal) ? d.goal : null,
      familiarity: isFamiliarity(d.familiarity) ? d.familiarity : null,
      startingDifficulty: isDifficulty(d.startingDifficulty) ? d.startingDifficulty : null,
      startingDifficultySetAt: typeof d.startingDifficultySetAt === 'string' && !Number.isNaN(Date.parse(d.startingDifficultySetAt)) ? d.startingDifficultySetAt : null,
      levelCheckpoint: sanitizeLevelCheckpoint(d.levelCheckpoint),
      // The character, also without a version bump: older documents get the
      // default look. Only the choice is stored; the level and achievements decide what can be worn.
      outfit: isOutfitId(d.outfit) ? d.outfit : DEFAULT_LOOK.outfit,
      accessory: isAccessoryId(d.accessory) ? d.accessory : null,
      backdrop: isBackdropId(d.backdrop) ? d.backdrop : null,
      skinTone: isSkinTone(d.skinTone) ? d.skinTone : DEFAULT_LOOK.skinTone,
      hairStyle: isHairStyle(d.hairStyle) ? d.hairStyle : DEFAULT_LOOK.hairStyle,
      hairColour: isHairColour(d.hairColour) ? d.hairColour : DEFAULT_LOOK.hairColour,
      itemsSeen: Array.isArray(d.itemsSeen) ? [...new Set(d.itemsSeen.filter(isItemId))] : seenByLevel(d.outfitsSeenLevel),
    };
  },
};

/**
 * What the character wears, and which items have been looked at, are read
 * from here once it exists (`wize.character`). A tab still running a version
 * from before accessories rewrites the whole preferences document with only
 * the outfits it knows; it never touches this one, so nothing worn is lost.
 */
export type Worn = Pick<Preferences, 'outfit' | 'accessory' | 'backdrop' | 'itemsSeen'>;

export const wornSpec: DocumentSpec<Worn | null> = {
  key: `${NAMESPACE}.character`,
  version: 1,
  defaultValue: () => null,
  sanitize: (data) => wornOf(preferencesSpec.sanitize(data)),
};
const wornOf = ({ outfit, accessory, backdrop, itemsSeen }: Preferences): Worn => ({ outfit, accessory, backdrop, itemsSeen });
const sameWorn = (a: Worn, b: Worn) =>
  a.outfit === b.outfit && a.accessory === b.accessory && a.backdrop === b.backdrop && a.itemsSeen.length === b.itemsSeen.length && a.itemsSeen.every((id, i) => id === b.itemsSeen[i]);

/** The preferences, with what is worn laid over them from its own document. One value to everything that reads or writes it. */
function withWorn(base: Repository<Preferences>, worn: Repository<Worn | null>): Repository<Preferences> {
  let from: [Preferences, Worn | null] | null = null;
  let value = base.getSnapshot();
  const getSnapshot = () => {
    const [p, w] = [base.getSnapshot(), worn.getSnapshot()];
    if (!from || from[0] !== p || from[1] !== w) {
      from = [p, w];
      value = w ? { ...p, ...w } : p;
    }
    return value;
  };
  return {
    key: base.key,
    get readStatus() {
      return base.readStatus;
    },
    getSnapshot,
    commit(next) {
      const before = getSnapshot();
      base.commit(next);
      if (sameWorn(before, next)) return;
      try {
        worn.commit(wornOf(next));
      } catch (error) {
        base.commit(before);
        throw error;
      }
    },
    subscribe(listener) {
      const stop = [base.subscribe(listener), worn.subscribe(listener)];
      return () => stop.forEach((s) => s());
    },
    reload() {
      worn.reload();
      base.reload();
    },
    sync() {
      worn.sync();
      base.sync();
      return getSnapshot();
    },
  };
}

export interface PreferencesStore {
  repository: Repository<Preferences>;
  /** The document behind what is worn, so another tab's change to it can be read. Everything else uses `repository`. */
  worn: Repository<Worn | null>;
  update(patch: Partial<Preferences>): void;
}

export function createPreferencesStore(kv: KeyValueStore): PreferencesStore {
  const worn = createRepository(kv, wornSpec);
  const repository = withWorn(createRepository(kv, preferencesSpec), worn);
  return {
    repository,
    worn,
    update: (patch) => repository.commit({ ...repository.getSnapshot(), ...patch }),
  };
}
