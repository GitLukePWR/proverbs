import type { Familiarity, LearningGoal, LevelCheckpoint } from './difficulty';
import type { Difficulty } from './exercises';
import type { HairColour, HairStyle, SkinTone } from './character';
import type { AccessoryId, BackdropId, ItemId, OutfitId } from './progression';
import type { ReminderPreferences } from './reminders';
/**
 * Core content and user-data models for Wize.
 *
 * These types are framework-agnostic: nothing here depends on React or on
 * browser APIs, so the same models can back a future native (Capacitor) app or
 * a synchronised cloud store.
 */

export type TranslationId = 'web';

export interface Translation {
  id: TranslationId;
  name: string;
  abbreviation: string;
  /** Short licence statement shown wherever the text is displayed. */
  licence: string;
  /** Optional longer attribution / source note. */
  attribution: string;
}

/** A Bible reference within a single chapter. `verseEnd` is omitted for single verses. */
export interface ScriptureReference {
  book: 'Proverbs';
  chapter: number;
  verseStart: number;
  verseEnd?: number;
}

export type TopicId =
  | 'wisdom'
  | 'discipline'
  | 'speech'
  | 'relationships'
  | 'work'
  | 'money'
  | 'humility'
  | 'integrity'
  | 'decisions'
  | 'emotions'
  | 'faith'
  | 'justice';

export interface ReflectionPrompts {
  /** What does the proverb reveal about wisdom, character or human behaviour? */
  understand: string;
  /** Where does it touch my life right now? */
  reflect: string;
  /** What will I do differently? */
  act: string;
}

export type PromptKey = keyof ReflectionPrompts;
export const PROMPT_KEYS: readonly PromptKey[] = ['understand', 'reflect', 'act'] as const;

/**
 * A word to blank out of a study's verses, with a curated word bank.
 */
export interface StudyKeyword {
  /**
   * A single meaning-carrying word (never a function word) that appears
   * exactly once, as a whole word, in the study's WEB text. Matching is
   * case-insensitive; it is written as it appears in the verse.
   */
  word: string;
  /**
   * Three plausible words of the same part of speech that do not appear in
   * the verse and would clearly change or break its meaning. Never
   * near-synonyms that would also be right.
   */
  distractors: [string, string, string];
}

/**
 * Curated study material for a proverb. This is the editorial record; it does
 * not contain Scripture text, which is resolved from a translation at runtime
 * so that translations can be swapped without touching commentary.
 */
export interface ProverbStudy extends ScriptureReference {
  /** Stable identifier, e.g. `prov-3-5-6`. Never reuse or rename once shipped. */
  id: string;
  /** Plain-language explanation ("In Today's Words"). Original wording, not Scripture. */
  meaning: string;
  /**
   * The proverb's core meaning in one plain line (ideally 40–90 characters,
   * at most 100). Original Wize writing: it never quotes the verse, adds
   * nothing the `meaning` does not say, and is distinct enough from every
   * other study's gist that a learner can tell which one fits. Used by
   * lesson exercises ("which line best captures the meaning?").
   */
  gist: string;
  /** The word that carries the proverb, for "complete the proverb" exercises. */
  keyword: StudyKeyword;
  /** One concrete action for today ("Live It Today"). */
  practice: string;
  prompts: ReflectionPrompts;
  topics: TopicId[];
  /** Optional historical, cultural or literary context. */
  context?: string;
  /**
   * Optional "Where it needs judgement" note: a common misreading, or the
   * limits of the proverb. Original Wize writing. Any text it puts in double
   * quotes must come from this study's own verses.
   */
  judgement?: string;
  /**
   * A tempting over-reading of the proverb that the `judgement` note
   * explicitly corrects, for "Does the proverb say this?" exercises (the
   * answer is always no). One sentence of at most 140 characters, original
   * Wize writing that never quotes the verse. Present exactly when
   * `judgement` is.
   */
  misreading?: string;
}

/** "Why does it hold?": one reason that fits the proverb and three that don't. */
export interface WhyQuestion {
  /** The question, about this proverb in particular. */
  ask: string;
  /** The reason that holds. */
  right: string;
  /** The closest wrong answer: left out of gentle lessons. */
  near: string;
  wrong: readonly [string, string];
  /** Shown after the answer. Adds an example or a picture; never repeats `right`. */
  because: string;
}

/** Something a person might say about the proverb, and three replies. One is wise. */
export interface WeighQuestion {
  /** An objection, an excuse or a misuse, in everyday speech. */
  says: string;
  best: string;
  /** Replies that go wrong, usually in opposite directions. */
  others: readonly [string, string];
  because: string;
}

/** An everyday scene: is it what the proverb is talking about? */
export interface Scene {
  text: string;
  /** True for a scene of either half of the proverb, kept or broken. */
  fits: boolean;
  /** Shown after the answer: why it is, or why it only looks like it. */
  note: string;
}

/** A question about the learner, for studies with no Wisdom in Action scenario. Never right or wrong. */
export interface YoursQuestion {
  ask: string;
  options: readonly { text: string; reply: string }[];
}

/**
 * The practice questions written for one study (`content/questions/`). They
 * ask why a proverb holds, where it applies and where it doesn't, so a
 * lesson makes someone think rather than find the same line again. Original
 * Wize writing: text in double quotes must come from the study's own verses.
 */
export interface StudyQuestions {
  why: WhyQuestion;
  weigh: WeighQuestion;
  /** One or two of the three fit. */
  scenes: readonly [Scene, Scene, Scene];
  /** A moment this proverb speaks to better than the others do, without its wording. */
  moment: string;
  /** Present exactly when the study has no scenario. */
  yours?: YoursQuestion;
}

export interface Verse {
  number: number;
  text: string;
}

/** A study joined with its Scripture text in a particular translation. */
export interface Proverb extends ProverbStudy {
  reference: string;
  translationId: TranslationId;
  verses: Verse[];
  text: string;
}

/** Calendar date in the user's local timezone, formatted `YYYY-MM-DD`. */
export type DateKey = string;

export type ReflectionAnswers = Record<PromptKey, string>;

export interface JournalEntry {
  id: string;
  proverbId: string;
  /** Human-readable reference captured at the time of writing, e.g. "Proverbs 3:5–6". */
  proverbReference: string;
  /**
   * Snapshot of the Scripture and prompts the user responded to, so historic
   * entries stay meaningful even if the content library later changes.
   */
  snapshot: {
    text: string;
    translationId: TranslationId;
    prompts: ReflectionPrompts;
  };
  /** The daily-proverb date this entry belongs to, or null if journaled from Explore. */
  dailyDate: DateKey | null;
  /** Local calendar day on which the entry was started. */
  writtenOn: DateKey;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
  answers: ReflectionAnswers;
  notes: string;
  /**
   * How the entry's Act answer (its plan) went, as the user said at a later
   * check-in. Absent until they answer. Saying so is not an edit of the
   * writing, so it leaves `updatedAt` alone.
   */
  followThrough?: FollowThrough;
}

/** The user's own word on a plan: tried, partly, or not yet. Never inferred. */
export type FollowThroughOutcome = 'tried' | 'partly' | 'not-yet';

export interface FollowThrough {
  outcome: FollowThroughOutcome;
  /** The day the user said so. */
  on: DateKey;
}

export type ReadingSize = 'standard' | 'large';

/** "system" follows the device's light/dark setting. */
export type ThemePreference = 'system' | 'light' | 'dark';

export interface Preferences {
  translationId: TranslationId;
  readingSize: ReadingSize;
  theme: ThemePreference;
  /** The first-run welcome on Today has been closed. Device UI state, not a reading setting. */
  welcomeDismissed: boolean;
  /** What to call the user, or null when they have not said. Optional and kept on this device (see domain/name.ts). */
  name: string | null;
  /** Up to three topics the daily proverb leans toward. Empty means the whole library, evenly. */
  focusTopics: TopicId[];
  /** How long a typical day should take. Shapes the session; never hides content. */
  dailyTime: DailyTime;
  /** Soft synthesised sounds when answering in a lesson. Off unless turned on. */
  sounds: boolean;
  /** How much practice (in XP) makes a full day. Shown as the ring in the header. */
  dailyGoal: DailyGoal;
  /** Daily reminders: on or off, and the time (see domain/reminders.ts). */
  reminders: ReminderPreferences;
  /** The offer of a reminder after a finished day was answered or closed. Device UI state, like welcomeDismissed. */
  reminderOfferClosed: boolean;
  /** "What brings you here?" from onboarding, or null if not answered. It suggested the focus areas. */
  goal: LearningGoal | null;
  /** "How well do you know Proverbs?" from onboarding, or null if not answered. Sets the starting level when there is no placement. */
  familiarity: Familiarity | null;
  /** The starting level from the placement check or Settings › Lesson level; null to start from familiarity. */
  startingDifficulty: Difficulty | null;
  /** ISO time the starting level was last set: only lesson answers from then on move it. Null to use every answer. */
  startingDifficultySetAt: string | null;
  /** Where the adaptive level last moved (see `LevelCheckpoint`); null until it first moves. */
  levelCheckpoint: LevelCheckpoint | null;
  /** What the character wears. Each is drawn only if it is unlocked (see `domain/character.ts`). */
  outfit: OutfitId;
  accessory: AccessoryId | null;
  backdrop: BackdropId | null;
  skinTone: SkinTone;
  hairStyle: HairStyle;
  hairColour: HairColour;
  /** Items already looked at in Your character, for "new" markers. Device UI state, like welcomeDismissed. */
  itemsSeen: ItemId[];
}

export type DailyTime = 'quick' | 'standard' | 'deep';

/** The daily goal: gentle (10 XP), steady (20 XP) or full (30 XP). See `domain/habit.ts`. */
export type DailyGoal = 'gentle' | 'steady' | 'full';

export interface Bookmark {
  proverbId: string;
  createdAt: string;
}

/* ------------------------------------------------------------------ */
/* Wisdom in Action                                                    */
/* ------------------------------------------------------------------ */

export type ScenarioOptionId = 'a' | 'b' | 'c';
export const SCENARIO_OPTION_IDS: readonly ScenarioOptionId[] = ['a', 'b', 'c'] as const;

export interface ScenarioOption {
  id: ScenarioOptionId;
  /** Short statement of the response, e.g. "Stay composed and ask for specifics." */
  label: string;
  /** One sentence describing what this response looks like in practice. */
  detail: string;
  /** Why it appeals, likely consequences (short and long term), and how the proverb speaks to it. */
  feedback: string;
}

/**
 * A curated, realistic decision linked to one proverb study. All text is
 * original Wize commentary; Scripture is resolved from the linked study.
 */
export interface Scenario {
  /** Stable identifier, e.g. `sc-unfair-criticism`. Never rename once shipped. */
  id: string;
  /** Stable ID of the linked proverb study (see content/studies.ts). */
  proverbId: string;
  topics: TopicId[];
  title: string;
  /** Second-person setup, readable in a few seconds. */
  situation: string;
  /** The decision prompt, e.g. "How do you respond?" */
  question: string;
  options: [ScenarioOption, ScenarioOption, ScenarioOption];
  /**
   * The option most aligned with the proverb, or null when the wise choice
   * genuinely depends on context. Editorial metadata: the UI deliberately
   * does not label answers right or wrong.
   */
  alignedOptionId: ScenarioOptionId | null;
  /** The most wisdom-aligned approach, including nuance and limits. */
  wiserPath: string;
  /** How the proverb speaks to this situation (commentary, not Scripture). */
  connection: string;
  /** One optional personal follow-up question. */
  followUp: string;
}

export interface ScenarioProgress {
  scenarioId: string;
  proverbId: string;
  /** The user's current choice. Changing it never touches the journal. */
  selectedOptionId: ScenarioOptionId;
  /** Every option whose feedback the user has opened, in first-viewed order. */
  viewedOptionIds: ScenarioOptionId[];
  completed: boolean;
  /** Local calendar day the scenario was first completed. */
  completedOn: DateKey;
  completedAt: string; // ISO timestamp of first completion
  updatedAt: string; // ISO timestamp of the latest change
  /** True once the user chose to take the follow-up into their journal. */
  journalPrompted: boolean;
}
