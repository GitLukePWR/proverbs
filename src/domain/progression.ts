import type { DateKey } from './types';

/**
 * Progression: every number and rule behind XP, levels, achievements and
 * what they unlock, in this one file. The code that applies them reads from
 * here (`habit.ts` XP and levels, `achievements.ts` milestones,
 * `character.ts` items); the drawings are in `components/character/`.
 *
 * Safe to change: words, targets still ahead of everyone, notes. Never
 * rename or reuse an id, make an existing achievement harder or move an item
 * to a higher level: people already have them (`progression.test.ts` holds
 * the originals still). To make levels slower again, add a curve and carry
 * people over as `headStartFor` does.
 */

/* ------------------------------------------------------------------ */
/* XP                                                                  */
/* ------------------------------------------------------------------ */

/**
 * XP is earned only for real practice. Nothing is ever earned for speed.
 *
 * - An exercise answered: 2 (1 if it was missed: trying still counts, but a
 *   guess is worth less than an answer you knew). Judgement items, which are
 *   never right or wrong, earn 2.
 * - A reflection: 5 for each question answered (up to 15 for one proverb).
 *   An entry with only notes earns 5.
 * - A Wisdom in Action scenario completed: 5.
 * - Achievements earn none: they already mark practice that did.
 */
export const XP = {
  exercise: 2,
  exerciseMissed: 1,
  reflectionAnswer: 5,
  scenario: 5,
} as const;

/** The most XP exercises can earn in one day, so repeating items can't pile it up. A lesson and a full review fit under it. */
export const EXERCISE_XP_PER_DAY = 40;

/** The most XP reflections can earn in one day: three full entries. */
export const REFLECTION_XP_PER_DAY = 45;
/** Days before this were earned without that limit, and keep everything. */
export const REFLECTION_LIMIT_FROM: DateKey = '2026-12-23';

/* ------------------------------------------------------------------ */
/* Levels                                                              */
/* ------------------------------------------------------------------ */

/**
 * Calm names for growing practice: someone finding their way, not a rank
 * over others. A name lasts until the next one, and the last is
 * deliberately humble.
 */
export const LEVEL_NAMES: readonly { level: number; name: string }[] = [
  { level: 1, name: 'Newcomer' },
  { level: 2, name: 'Listener' },
  { level: 3, name: 'Seeker' },
  { level: 4, name: 'Apprentice' },
  { level: 5, name: 'Gleaner' },
  { level: 6, name: 'Wayfarer' },
  { level: 7, name: 'Student' },
  { level: 8, name: 'Practitioner' },
  { level: 9, name: 'Steady hand' },
  { level: 10, name: 'Counsellor' },
  { level: 11, name: 'Steward' },
  { level: 12, name: 'Lifelong learner' },
  { level: 15, name: 'Storyteller' },
  { level: 20, name: 'Scribe' },
  { level: 25, name: 'Gatekeeper' },
  { level: 30, name: 'Elder' },
  { level: 40, name: 'Still learning' },
];

/**
 * XP from each level to the next. The first four steps are quick; then each
 * level takes `rise` more than the one before, up to `most`. There is no top
 * level: they carry on at `most`.
 */
export const LEVEL_CURVE = { first: [30, 50, 80, 120], base: 220, rise: 90, most: 2000 } as const;

/** The last level that unlocks something new. */
export const LAST_REWARD_LEVEL = 40;

/** The curve before December 2026, kept only to carry people over (see `headStartFor`). Never change it. */
export const OLD_CURVE = { starts: [0, 30, 80, 160, 280, 450, 680, 980, 1360, 1830, 2400, 3100], after: 800 } as const;

/* ------------------------------------------------------------------ */
/* Achievements                                                        */
/* ------------------------------------------------------------------ */

/**
 * Plain counts the achievements are decided from (worked out in
 * `achievementFacts`). All come from what Wize keeps for good, and count
 * days or different proverbs wherever repeating something could inflate them.
 */
export interface AchievementFacts {
  lessonsCompleted: number;
  reflections: number;
  scenariosCompleted: number;
  reviewsCompleted: number;
  /** The longest run of days, a streak freeze keeping it going. */
  longestRun: number;
  /** Whole weeks practised, Monday to Sunday. */
  fullWeeks: number;
  journeysCompleted: number;
  /** Themes with a completed scenario, and how many themes the scenario library covers. */
  themesExplored: number;
  themesAvailable: number;
  /** Proverbs with any practice, at Strong or better, and Mastered. */
  practised: number;
  strong: number;
  mastered: number;
  /** Topics with a practised proverb, and how many topics there are. */
  topicsPractised: number;
  topicsAvailable: number;
  /** Days with any practice; with a reflection; with a reflection and an exercise or scenario. */
  practiceDays: number;
  reflectionDays: number;
  wholeDays: number;
  /** Days whose plan was tried, or partly tried. */
  planDays: number;
  /** The most days away before practising again. */
  longestAway: number;
  /** The most days between two reflections on one proverb. */
  longestReturn: number;
  /** Months of the year (of 12) with any practice, in any year. */
  monthsPractised: number;
  /** Scenarios with every response opened. */
  scenariosAllOpened: number;
  /** Mastered proverbs once answered wrongly. */
  masteredAfterMiss: number;
}

export type AchievementTier = 'bronze' | 'silver' | 'gold';
export const TIER_LABELS: Readonly<Record<AchievementTier, string>> = { bronze: 'Bronze', silver: 'Silver', gold: 'Gold' };

interface AchievementRule {
  id: string;
  title: string;
  /** What it marks, in the past tense once reached. */
  description: string;
  /** How to reach it, while it is still ahead. */
  hint: string;
  tier: AchievementTier;
  /** Achievements that count the same thing, one after another. Only the next of a set is shown ahead. */
  set?: string;
  /** What is counted, and how many it takes (a number, or another count). */
  counts: keyof AchievementFacts;
  target: number | keyof AchievementFacts;
  /** Shown only as "Hidden" until it is reached. Never unlocks an item, so a locked item can always say how. */
  hidden?: true;
}

/** Calm names in UK English, easiest first. All free, never compared with anyone. Never rename an id. */
const RULES = [
  // Bronze
  { id: 'first-lesson', title: 'First lesson', description: 'You finished your first lesson.', hint: 'Finish a daily lesson.', tier: 'bronze', counts: 'lessonsCompleted', target: 1 },
  { id: 'first-reflection', title: 'First reflection', description: 'You wrote your first reflection.', hint: 'Answer a reflection question in your journal.', tier: 'bronze', counts: 'reflections', target: 1 },
  { id: 'first-scenario', title: 'Wisdom in action', description: 'You worked through your first Wisdom in Action scenario.', hint: 'Work through a Wisdom in Action scenario.', tier: 'bronze', set: 'scenarios', counts: 'scenariosCompleted', target: 1 },
  { id: 'first-review', title: 'Coming back round', description: 'You finished your first review.', hint: 'Finish a review when proverbs come round again.', tier: 'bronze', counts: 'reviewsCompleted', target: 1 },
  { id: 'whole-5', title: 'Five whole days', description: 'On five days you both practised and reflected.', hint: 'Write a reflection and do a lesson or scenario on the same day, five times.', tier: 'bronze', set: 'whole-days', counts: 'wholeDays', target: 5 },
  { id: 'plans-3', title: 'Keeping your word', description: 'You tried your plan on three different days.', hint: 'Write a plan, try it, then tell Wize how it went. Three days.', tier: 'bronze', set: 'plans', counts: 'planDays', target: 3 },
  { id: 'week-in-a-row', title: 'Seven days running', description: 'You practised seven days in a row.', hint: 'Practise on seven days in a row. A streak freeze keeps a run going.', tier: 'bronze', set: 'run', counts: 'longestRun', target: 7 },
  { id: 'full-week', title: 'A full week', description: 'You practised every day from Monday to Sunday.', hint: 'Practise on every day of one week, Monday to Sunday.', tier: 'bronze', set: 'weeks', counts: 'fullWeeks', target: 1 },
  { id: 'days-10', title: 'Ten days of practice', description: 'You practised on ten different days.', hint: 'Practise on ten days. They needn’t be in a row.', tier: 'bronze', set: 'days', counts: 'practiceDays', target: 10 },
  { id: 'words-10', title: 'In your own words', description: 'You wrote a reflection on ten different days.', hint: 'Write a reflection on ten days.', tier: 'bronze', set: 'words', counts: 'reflectionDays', target: 10 },
  { id: 'root-10', title: 'Taking root', description: 'Ten proverbs have grown strong.', hint: 'Keep reviewing until ten proverbs reach Strong.', tier: 'bronze', set: 'strong', counts: 'strong', target: 10 },
  { id: 'met-25', title: 'Twenty-five proverbs met', description: 'You practised twenty-five different proverbs.', hint: 'Practise twenty-five different proverbs.', tier: 'bronze', set: 'met', counts: 'practised', target: 25 },
  { id: 'first-journey', title: 'Journey’s end', description: 'You completed your first journey.', hint: 'Reflect on every step of a journey.', tier: 'bronze', set: 'journeys', counts: 'journeysCompleted', target: 1 },
  { id: 'mastered-10', title: '10 proverbs mastered', description: 'Ten proverbs have settled in for the long term.', hint: 'Keep reviewing until ten proverbs reach Mastered.', tier: 'bronze', set: 'mastered', counts: 'mastered', target: 10 },
  // Silver
  { id: 'every-theme', title: 'Every theme explored', description: 'You explored a Wisdom in Action scenario in every theme they cover.', hint: 'Explore a Wisdom in Action scenario in each theme.', tier: 'silver', counts: 'themesExplored', target: 'themesAvailable' },
  { id: 'every-topic', title: 'A taste of everything', description: 'You practised a proverb in every topic.', hint: 'Practise at least one proverb in each topic.', tier: 'silver', counts: 'topicsPractised', target: 'topicsAvailable' },
  { id: 'scenarios-15', title: 'Fifteen situations', description: 'You worked through fifteen Wisdom in Action scenarios.', hint: 'Work through fifteen Wisdom in Action scenarios.', tier: 'silver', set: 'scenarios', counts: 'scenariosCompleted', target: 15 },
  { id: 'plans-15', title: 'As good as your word', description: 'You tried your plan on fifteen different days.', hint: 'Try your plan and tell Wize how it went, on fifteen days.', tier: 'silver', set: 'plans', counts: 'planDays', target: 15 },
  { id: 'whole-30', title: 'Thirty whole days', description: 'On thirty days you both practised and reflected.', hint: 'Write a reflection and do a lesson or scenario on the same day, thirty times.', tier: 'silver', set: 'whole-days', counts: 'wholeDays', target: 30 },
  { id: 'weeks-4', title: 'Four full weeks', description: 'You practised every day in four separate weeks.', hint: 'Fill four weeks, Monday to Sunday. They needn’t be in a row.', tier: 'silver', set: 'weeks', counts: 'fullWeeks', target: 4 },
  { id: 'root-25', title: 'Deep roots', description: 'Twenty-five proverbs have grown strong.', hint: 'Keep reviewing until twenty-five proverbs reach Strong.', tier: 'silver', set: 'strong', counts: 'strong', target: 25 },
  { id: 'days-50', title: 'Fifty days of practice', description: 'You practised on fifty different days.', hint: 'Practise on fifty days, at your own pace.', tier: 'silver', set: 'days', counts: 'practiceDays', target: 50 },
  { id: 'words-50', title: 'Fifty days of words', description: 'You wrote a reflection on fifty different days.', hint: 'Write a reflection on fifty days.', tier: 'silver', set: 'words', counts: 'reflectionDays', target: 50 },
  { id: 'met-60', title: 'Sixty proverbs met', description: 'You practised sixty different proverbs.', hint: 'Practise sixty different proverbs.', tier: 'silver', set: 'met', counts: 'practised', target: 60 },
  { id: 'journeys-4', title: 'Four journeys', description: 'You completed four journeys.', hint: 'Reflect on every step of four journeys.', tier: 'silver', set: 'journeys', counts: 'journeysCompleted', target: 4 },
  { id: 'run-30', title: 'Thirty days running', description: 'You practised thirty days in a row.', hint: 'Practise on thirty days in a row. A streak freeze keeps a run going.', tier: 'silver', set: 'run', counts: 'longestRun', target: 30 },
  { id: 'mastered-30', title: '30 proverbs mastered', description: 'Thirty proverbs have settled in for the long term.', hint: 'Keep reviewing until thirty proverbs reach Mastered.', tier: 'silver', set: 'mastered', counts: 'mastered', target: 30 },
  // Gold
  { id: 'root-50', title: 'A sturdy tree', description: 'Fifty proverbs have grown strong.', hint: 'Keep reviewing until fifty proverbs reach Strong.', tier: 'gold', set: 'strong', counts: 'strong', target: 50 },
  { id: 'scenarios-50', title: 'Fifty situations', description: 'You worked through fifty Wisdom in Action scenarios.', hint: 'Work through fifty Wisdom in Action scenarios.', tier: 'gold', set: 'scenarios', counts: 'scenariosCompleted', target: 50 },
  { id: 'plans-50', title: 'Wisdom you can see', description: 'You tried your plan on fifty different days.', hint: 'Try your plan and tell Wize how it went, on fifty days.', tier: 'gold', set: 'plans', counts: 'planDays', target: 50 },
  { id: 'whole-100', title: 'A hundred whole days', description: 'On a hundred days you both practised and reflected.', hint: 'Write a reflection and do a lesson or scenario on the same day, a hundred times.', tier: 'gold', set: 'whole-days', counts: 'wholeDays', target: 100 },
  { id: 'journeys-12', title: 'The long road', description: 'You completed twelve journeys.', hint: 'Reflect on every step of twelve journeys.', tier: 'gold', set: 'journeys', counts: 'journeysCompleted', target: 12 },
  // 108 and 83 are the library's size when each milestone was set. They stay
  // as the library grows, so a milestone once reached is never moved.
  { id: 'met-108', title: 'The whole shelf', description: 'You practised 108 different proverbs.', hint: 'Practise 108 different proverbs.', tier: 'gold', set: 'met', counts: 'practised', target: 108 },
  { id: 'words-150', title: 'A book of your own', description: 'You wrote a reflection on 150 different days.', hint: 'Write a reflection on 150 days.', tier: 'gold', set: 'words', counts: 'reflectionDays', target: 150 },
  { id: 'days-200', title: 'Two hundred days', description: 'You practised on two hundred different days.', hint: 'Practise on two hundred days, at your own pace.', tier: 'gold', set: 'days', counts: 'practiceDays', target: 200 },
  { id: 'mastered-83', title: 'A whole library’s worth', description: 'Eighty-three proverbs have settled in: as many as Wize held when this goal was set.', hint: 'Master 83 proverbs, as many as Wize held when this goal was set.', tier: 'gold', set: 'mastered', counts: 'mastered', target: 83 },
  { id: 'run-100', title: 'A hundred days running', description: 'You practised a hundred days in a row.', hint: 'Practise on a hundred days in a row. A streak freeze keeps a run going.', tier: 'gold', set: 'run', counts: 'longestRun', target: 100 },
  { id: 'weeks-26', title: 'Half a year of full weeks', description: 'You practised every day in twenty-six separate weeks.', hint: 'Fill twenty-six weeks, Monday to Sunday. They needn’t be in a row.', tier: 'gold', set: 'weeks', counts: 'fullWeeks', target: 26 },
  // Hidden
  { id: 'back-again', title: 'Glad you’re back', description: 'You came back to practise after two weeks or more away.', hint: '', tier: 'bronze', counts: 'longestAway', target: 14, hidden: true },
  { id: 'second-time', title: 'Second time lucky', description: 'You mastered a proverb you once got wrong.', hint: '', tier: 'bronze', counts: 'masteredAfterMiss', target: 1, hidden: true },
  { id: 'long-way-round', title: 'The long way round', description: 'You opened every response in five scenarios.', hint: '', tier: 'silver', counts: 'scenariosAllOpened', target: 5, hidden: true },
  { id: 'new-eyes', title: 'New eyes', description: 'You reflected on the same proverb again, at least 90 days later.', hint: '', tier: 'silver', counts: 'longestReturn', target: 90, hidden: true },
  { id: 'every-month', title: 'All year round', description: 'You have practised in all twelve months of the year.', hint: '', tier: 'gold', counts: 'monthsPractised', target: 12, hidden: true },
] as const satisfies readonly AchievementRule[];

export type AchievementId = (typeof RULES)[number]['id'];
export interface AchievementDefinition extends AchievementRule {
  id: AchievementId;
}
export const ACHIEVEMENTS: readonly AchievementDefinition[] = RULES;

/** Goes up when achievements are added, so what someone has already done is granted once, with one message. */
export const ACHIEVEMENT_CATALOGUE = 2;

/* ------------------------------------------------------------------ */
/* Items                                                               */
/* ------------------------------------------------------------------ */

export type ItemKind = 'outfit' | 'accessory' | 'backdrop';
export type ItemUnlock = { level: number } | { achievement: AchievementId };

interface ItemRule {
  id: string;
  kind: ItemKind;
  name: string;
  /** One calm line about it. */
  note: string;
  unlock: ItemUnlock;
}

/**
 * What the character can wear, in unlock order: something at every level
 * from 2 to LAST_REWARD_LEVEL, then what only achievements unlock. Never
 * rename or reuse an id (stored in preferences), and never raise a level.
 */
const ITEM_RULES = [
  { id: 'linen', kind: 'outfit', name: 'Linen tunic', note: 'Plain and comfortable. Where everyone begins.', unlock: { level: 1 } },
  { id: 'scarf', kind: 'outfit', name: 'Morning scarf', note: 'For the first few mornings you made time to listen.', unlock: { level: 2 } },
  { id: 'cloak', kind: 'outfit', name: 'Traveller’s cloak', note: 'For setting out to look for wisdom.', unlock: { level: 3 } },
  { id: 'dawn-hills', kind: 'backdrop', name: 'Dawn hills', note: 'First light, and a whole day ahead.', unlock: { level: 4 } },
  { id: 'shawl', kind: 'outfit', name: 'Gleaner’s shawl', note: 'For gathering what others pass by.', unlock: { level: 5 } },
  { id: 'spectacles', kind: 'accessory', name: 'Round spectacles', note: 'For reading the small print, and people.', unlock: { level: 6 } },
  { id: 'robe', kind: 'outfit', name: 'Student’s robe', note: 'For someone who keeps coming back to learn.', unlock: { level: 7 } },
  { id: 'olive-grove', kind: 'backdrop', name: 'Olive grove', note: 'Slow to grow, and worth the wait.', unlock: { level: 8 } },
  { id: 'hood', kind: 'outfit', name: 'Evergreen hood', note: 'Steady in any weather.', unlock: { level: 9 } },
  { id: 'mantle', kind: 'outfit', name: 'Counsellor’s mantle', note: 'For one who listens before they speak.', unlock: { level: 10 } },
  { id: 'headband', kind: 'accessory', name: 'Woven headband', note: 'Three colours, one steady pattern.', unlock: { level: 11 } },
  { id: 'lamplight', kind: 'outfit', name: 'Lamplight robe', note: 'For a lifelong learner. Wisdom is a lamp to the feet.', unlock: { level: 12 } },
  { id: 'starry-night', kind: 'backdrop', name: 'Starry night', note: 'For the thinking that waits until it’s quiet.', unlock: { level: 13 } },
  { id: 'olive-sprig', kind: 'accessory', name: 'Olive sprig', note: 'A small sign of peace, tucked behind the ear.', unlock: { level: 14 } },
  { id: 'harvest-coat', kind: 'outfit', name: 'Harvest coat', note: 'For work done in its season.', unlock: { level: 15 } },
  { id: 'market-awning', kind: 'backdrop', name: 'Market awning', note: 'Where wisdom calls out in the street.', unlock: { level: 16 } },
  { id: 'straw-hat', kind: 'accessory', name: 'Straw hat', note: 'Shade for a long day’s work.', unlock: { level: 17 } },
  { id: 'quiet-river', kind: 'backdrop', name: 'Quiet river', note: 'Deep water, in no hurry.', unlock: { level: 18 } },
  { id: 'leaf-earrings', kind: 'accessory', name: 'Leaf earrings', note: 'A listening ear is worth decorating.', unlock: { level: 19 } },
  { id: 'shepherd', kind: 'outfit', name: 'Shepherd’s wrap', note: 'For knowing the state of your flock.', unlock: { level: 20 } },
  { id: 'reading-room', kind: 'backdrop', name: 'Reading room', note: 'A full shelf and nowhere to be.', unlock: { level: 21 } },
  { id: 'quill-brooch', kind: 'accessory', name: 'Quill brooch', note: 'For words chosen with care.', unlock: { level: 22 } },
  { id: 'fig-courtyard', kind: 'backdrop', name: 'Fig tree courtyard', note: 'Look after the tree and you’ll eat its fruit.', unlock: { level: 23 } },
  { id: 'sparrow', kind: 'accessory', name: 'Sparrow', note: 'It came to listen, and stayed.', unlock: { level: 24 } },
  { id: 'gatekeeper', kind: 'outfit', name: 'Gatekeeper’s coat', note: 'For knowing what to let in.', unlock: { level: 25 } },
  { id: 'city-dusk', kind: 'backdrop', name: 'City wall at dusk', note: 'Lamps lit, gates closed, all well.', unlock: { level: 26 } },
  { id: 'potters-cap', kind: 'accessory', name: 'Potter’s cap', note: 'For patient hands.', unlock: { level: 27 } },
  { id: 'weaver', kind: 'outfit', name: 'Weaver’s robe', note: 'One thread at a time.', unlock: { level: 28 } },
  { id: 'vineyard', kind: 'backdrop', name: 'Vineyard', note: 'Tended a little every day.', unlock: { level: 29 } },
  { id: 'scribe', kind: 'outfit', name: 'Scribe’s cloak', note: 'For what was worth writing down.', unlock: { level: 30 } },
  { id: 'garland', kind: 'accessory', name: 'Flower garland', note: 'A garland of grace for your head.', unlock: { level: 31 } },
  { id: 'mountain-lake', kind: 'backdrop', name: 'Mountain lake', note: 'Still enough to see yourself in.', unlock: { level: 32 } },
  { id: 'vinedresser', kind: 'outfit', name: 'Vinedresser’s coat', note: 'For cutting back so more can grow.', unlock: { level: 33 } },
  { id: 'silver-clasp', kind: 'accessory', name: 'Silver clasp', note: 'Refined, not rushed.', unlock: { level: 34 } },
  { id: 'night-watch', kind: 'outfit', name: 'Night-watch cloak', note: 'For keeping an eye on what matters.', unlock: { level: 35 } },
  { id: 'autumn-orchard', kind: 'backdrop', name: 'Autumn orchard', note: 'Apples of gold, and a good word in season.', unlock: { level: 36 } },
  { id: 'owl', kind: 'accessory', name: 'Little owl', note: 'Says little. Misses nothing.', unlock: { level: 37 } },
  { id: 'first-snow', kind: 'backdrop', name: 'First snow', note: 'Everything hushed at once.', unlock: { level: 38 } },
  { id: 'laurel', kind: 'accessory', name: 'Golden laurel', note: 'For years, not for winning.', unlock: { level: 39 } },
  { id: 'seasons', kind: 'outfit', name: 'Robe of many seasons', note: 'Spring, summer, autumn, winter, and round again.', unlock: { level: 40 } },
  // From achievements only.
  { id: 'worn-path', kind: 'backdrop', name: 'Worn path', note: 'Made by walking it.', unlock: { achievement: 'days-50' } },
  { id: 'feather-pen', kind: 'accessory', name: 'Feather pen', note: 'Kept behind the ear, always in reach.', unlock: { achievement: 'words-50' } },
  { id: 'ember-pin', kind: 'accessory', name: 'Ember pin', note: 'Thirty days, and still glowing.', unlock: { achievement: 'run-30' } },
  { id: 'peacemaker', kind: 'outfit', name: 'Peacemaker’s sash', note: 'For fifty hard moments, thought through.', unlock: { achievement: 'scenarios-50' } },
  { id: 'maker', kind: 'outfit', name: 'Maker’s apron', note: 'For wisdom that got its hands dirty.', unlock: { achievement: 'plans-50' } },
  { id: 'pilgrim', kind: 'outfit', name: 'Pilgrim’s cloak', note: 'Dusty at the hem from twelve journeys.', unlock: { achievement: 'journeys-12' } },
  { id: 'scroll-hall', kind: 'backdrop', name: 'Hall of scrolls', note: 'All of it read, and most of it remembered.', unlock: { achievement: 'mastered-83' } },
  { id: 'sunrise', kind: 'outfit', name: 'Sunrise robe', note: 'For a hundred mornings, one after another.', unlock: { achievement: 'run-100' } },
] as const satisfies readonly ItemRule[];

type Rule = (typeof ITEM_RULES)[number];
export type ItemId = Rule['id'];
export type OutfitId = Extract<Rule, { kind: 'outfit' }>['id'];
export type AccessoryId = Extract<Rule, { kind: 'accessory' }>['id'];
export type BackdropId = Extract<Rule, { kind: 'backdrop' }>['id'];
export interface Item extends ItemRule {
  id: ItemId;
}
export const ITEMS: readonly Item[] = ITEM_RULES;

export type Rarity = 'everyday' | 'fine' | 'rare' | 'treasured';
export const RARITY_LABELS: Readonly<Record<Rarity, string>> = { everyday: 'Everyday', fine: 'Fine', rare: 'Rare', treasured: 'Treasured' };
/** The level each rarity starts at. */
export const RARITY_FROM: Readonly<Record<Rarity, number>> = { everyday: 1, fine: 10, rare: 20, treasured: 30 };
/** The rarity of an item that comes from an achievement, by its tier. */
export const RARITY_OF_TIER: Readonly<Record<AchievementTier, Rarity>> = { bronze: 'fine', silver: 'rare', gold: 'treasured' };
