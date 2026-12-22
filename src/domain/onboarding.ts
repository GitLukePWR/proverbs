import type { Difficulty } from './exercises';
import { GOAL_TOPICS, isDifficulty, isFamiliarity, isLearningGoal, type Familiarity, type LearningGoal } from './difficulty';
import { defaultGoalFor } from './habit';
import { sanitizeName } from './name';
import { DEFAULT_DAILY_TIME, isDailyTime, sanitizeFocusTopics } from './personalise';
import { DEFAULT_REMINDER_TIME, type ReminderTime } from './reminders';
import type { DailyTime, Preferences, ScenarioOptionId, TopicId } from './types';

/**
 * Onboarding: the steps, the answers, and what each answer changes. Pure, so
 * the flow can be tested step by step and carried to a native app.
 *
 * An answer left out (`undefined`) changes nothing. Every question also has a
 * neutral answer of its own, saved here so it still shows when someone comes
 * back to it, and turned into the plain default when setup ends.
 */

/** Which version of the flow ran, for the setup log. Change it when the steps change. */
export const ONBOARDING_VERSION = 'full-1';

export const ONBOARDING_STEPS = ['why', 'where', 'try', 'know', 'time', 'when', 'name', 'week', 'offer'] as const;
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];
/** The welcome comes before the counted steps. */
export type OnboardingStage = 'welcome' | OnboardingStep;
export const isOnboardingStage = (v: unknown): v is OnboardingStage => v === 'welcome' || ONBOARDING_STEPS.includes(v as OnboardingStep);

/** What each step is called beside the progress bar. */
export const STEP_NAMES: Readonly<Record<OnboardingStep, string>> = {
  why: 'Why you’re here',
  where: 'Where it helps',
  try: 'Try one',
  know: 'Proverbs and you',
  time: 'How long',
  when: 'When',
  name: 'Your name',
  week: 'Your first week',
  offer: 'Free or Premium',
};

/** The steps this person sees: no offer for someone who has Premium or can't start a trial. */
export const stepsFor = (offer: boolean): readonly OnboardingStep[] => (offer ? ONBOARDING_STEPS : ONBOARDING_STEPS.filter((s) => s !== 'offer'));

/** The step after this one, or null at the end. */
export function nextStage(stage: OnboardingStage, steps: readonly OnboardingStep[]): OnboardingStep | null {
  if (stage === 'welcome') return steps[0] ?? null;
  return steps[steps.indexOf(stage) + 1] ?? null;
}

/** The step before this one, or null on the welcome. */
export function previousStage(stage: OnboardingStage, steps: readonly OnboardingStep[]): OnboardingStage | null {
  if (stage === 'welcome') return null;
  return steps[steps.indexOf(stage) - 1] ?? 'welcome';
}

/* ------------------------------------------------------------------ */
/* Answers                                                             */
/* ------------------------------------------------------------------ */

export type WhyAnswer = LearningGoal | 'looking';
export type KnowAnswer = Familiarity | 'unsure';
export type TimeAnswer = DailyTime | 'varies';
export type WhenAnswer = 'morning' | 'midday' | 'evening' | 'any';
export const WHEN_ANSWERS: readonly WhenAnswer[] = ['morning', 'midday', 'evening', 'any'];

export interface OnboardingAnswers {
  why?: WhyAnswer;
  /** Up to three topics. Empty means "a bit of everything", chosen. */
  where?: TopicId[];
  /** The situation tried and the response picked (`proverb`: went straight to the proverb). */
  tried?: { scenarioId: string; option: ScenarioOptionId | 'proverb' };
  know?: KnowAnswer;
  /** The result of the optional level check, offered to someone who knows Proverbs well. */
  level?: Difficulty;
  time?: TimeAnswer;
  when?: WhenAnswer;
  /** Null: the field was cleared. */
  name?: string | null;
}

/** Coerce stored answers, dropping anything unusable. */
export function sanitizeAnswers(raw: unknown, topics: readonly TopicId[]): OnboardingAnswers {
  const d = typeof raw === 'object' && raw !== null && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const out: OnboardingAnswers = {};
  if (d.why === 'looking' || isLearningGoal(d.why)) out.why = d.why;
  if (Array.isArray(d.where)) out.where = sanitizeFocusTopics(d.where, topics);
  const tried = d.tried as { scenarioId?: unknown; option?: unknown } | undefined;
  if (tried && typeof tried === 'object' && typeof tried.scenarioId === 'string' && ['a', 'b', 'c', 'proverb'].includes(tried.option as string)) {
    out.tried = { scenarioId: tried.scenarioId, option: tried.option as ScenarioOptionId | 'proverb' };
  }
  if (d.know === 'unsure' || isFamiliarity(d.know)) out.know = d.know;
  if (isDifficulty(d.level) && out.know === 'well') out.level = d.level;
  if (d.time === 'varies' || isDailyTime(d.time)) out.time = d.time;
  if (WHEN_ANSWERS.includes(d.when as WhenAnswer)) out.when = d.when as WhenAnswer;
  if (d.name === null || typeof d.name === 'string') out.name = sanitizeName(d.name);
  return out;
}

/** How a step was left, for the setup log. The answer itself is never logged. */
export type Answered = 'answered' | 'neutral' | 'blank';

export function howAnswered(step: OnboardingStage, a: OnboardingAnswers): Answered | null {
  switch (step) {
    case 'why':
      return a.why === undefined ? 'blank' : a.why === 'looking' ? 'neutral' : 'answered';
    case 'where':
      return a.where === undefined ? 'blank' : a.where.length === 0 ? 'neutral' : 'answered';
    case 'try':
      return a.tried === undefined ? 'blank' : a.tried.option === 'proverb' ? 'neutral' : 'answered';
    case 'know':
      return a.know === undefined ? 'blank' : a.know === 'unsure' ? 'neutral' : 'answered';
    case 'time':
      return a.time === undefined ? 'blank' : a.time === 'varies' ? 'neutral' : 'answered';
    case 'when':
      return a.when === undefined ? 'blank' : a.when === 'any' ? 'neutral' : 'answered';
    case 'name':
      return a.name ? 'answered' : 'blank';
    default:
      return null;
  }
}

/** The topics in the order step 2 lists them: those that suit the first answer first. Nothing is chosen for anyone. */
export function orderTopics<T extends { id: TopicId }>(topics: readonly T[], why: WhyAnswer | undefined): T[] {
  const first: readonly TopicId[] = why && why !== 'looking' ? GOAL_TOPICS[why] : [];
  const suggested = first.flatMap((id) => topics.filter((t) => t.id === id));
  return [...suggested, ...topics.filter((t) => !first.includes(t.id))];
}

/* ------------------------------------------------------------------ */
/* What the answers change                                             */
/* ------------------------------------------------------------------ */

/** The reminder time each part of the day starts from. It is only suggested: nothing is turned on. */
export const WHEN_TIMES: Readonly<Record<Exclude<WhenAnswer, 'any'>, ReminderTime>> = { morning: '08:00', midday: '12:30', evening: '20:00' };

const timeOf = (answer: TimeAnswer): DailyTime => (answer === 'varies' ? DEFAULT_DAILY_TIME : answer);

/** The preferences these answers change. A question left blank changes nothing. `now` is an ISO time. */
export function preferencesFrom(a: OnboardingAnswers, prefs: Preferences, now: string): Partial<Preferences> {
  const out: Partial<Preferences> = {};
  if (a.why !== undefined) out.goal = a.why === 'looking' ? null : a.why;
  if (a.where !== undefined) out.focusTopics = [...a.where];
  if (a.name !== undefined) out.name = a.name;
  if (a.time !== undefined) {
    out.dailyTime = timeOf(a.time);
    // The daily goal follows the time, unless a different goal was chosen in Settings.
    if (prefs.dailyGoal === defaultGoalFor(prefs.dailyTime)) out.dailyGoal = defaultGoalFor(out.dailyTime);
  }
  // A reminder already running keeps the time someone set for it.
  if (a.when !== undefined && a.when !== 'any' && !prefs.reminders.enabled) out.reminders = { ...prefs.reminders, time: WHEN_TIMES[a.when] };
  if (a.know !== undefined) {
    const familiarity = a.know === 'unsure' ? null : a.know;
    out.familiarity = familiarity;
    if (a.level !== undefined) {
      // A level check is a fresh start: answers from before it no longer move the level.
      Object.assign(out, { startingDifficulty: a.level, startingDifficultySetAt: now, levelCheckpoint: null });
    } else if (familiarity !== prefs.familiarity || (a.know === 'unsure' && prefs.startingDifficulty !== null)) {
      // A new answer starts again from that answer, not from an older level. "Not sure" promises the middle.
      Object.assign(out, { startingDifficulty: null, startingDifficultySetAt: now, levelCheckpoint: null });
    }
  }
  return out;
}

/** The part of the day a reminder time stands for. The untouched default stands for none. */
function whenFrom({ reminders }: Preferences): WhenAnswer | undefined {
  if (!reminders.enabled && reminders.time === DEFAULT_REMINDER_TIME) return undefined;
  return WHEN_ANSWERS.find((w) => w !== 'any' && WHEN_TIMES[w] === reminders.time);
}

/** The settings a second run through setup starts from. If they change meanwhile, a half-finished run is out of date. */
export const settingsBasis = (p: Preferences): string =>
  JSON.stringify([p.name, p.goal, p.focusTopics, p.familiarity, p.startingDifficulty, p.dailyTime, p.dailyGoal, p.reminders.enabled, p.reminders.time]);

/** What someone who has set Wize up before sees chosen already. */
export function shownAnswers(a: OnboardingAnswers, prefs: Preferences, returning: boolean): OnboardingAnswers {
  if (!returning) return a;
  return {
    ...(prefs.goal ? { why: prefs.goal } : {}),
    ...(prefs.focusTopics.length > 0 ? { where: prefs.focusTopics } : {}),
    ...(prefs.familiarity ? { know: prefs.familiarity } : {}),
    time: prefs.dailyTime,
    ...(whenFrom(prefs) ? { when: whenFrom(prefs) } : {}),
    name: prefs.name,
    ...a,
  };
}

/** "work", "work and money", "work, money and friendship". */
export const joinAnd = (words: readonly string[]): string => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`);

/* ------------------------------------------------------------------ */
/* Your first week                                                     */
/* ------------------------------------------------------------------ */

/** What each day holds, in plain words. Never a result by a date, nor a promise about who someone will become. */
export const WEEK_LINES: Readonly<Record<WhyAnswer, string>> = {
  decisions: 'Each day, one proverb to help you make wiser decisions.',
  character: 'Each day, one proverb and a small way to practise patience, honesty or self-control.',
  relationships: 'Each day, one proverb to help you listen, speak and treat people well.',
  scripture: 'Each day, one proverb explained in plain words.',
  looking: 'Each day, one proverb and one small way to live it.',
};

/** The line under "Your first week in Wize". It says it was built from answers only when there are some. */
export function weekLine(a: OnboardingAnswers): string {
  const line = WEEK_LINES[a.why ?? 'looking'];
  const answered = a.why !== undefined || (a.where?.length ?? 0) > 0 || a.time !== undefined || a.when !== undefined;
  return answered ? `Built from your answers. ${line}` : line;
}

const LENGTHS: Readonly<Record<DailyTime, string>> = { quick: 'about 2 minutes', standard: 'about 5 minutes', deep: '10 minutes or more' };
const MOMENTS: Readonly<Record<WhenAnswer, string>> = { morning: ', first thing', midday: ', in the middle of the day', evening: ', in the evening', any: '' };

/** "About 5 minutes, in the evening". */
export function rhythmLine(a: OnboardingAnswers): string {
  const length = LENGTHS[timeOf(a.time ?? 'varies')];
  const line = `${length}${MOMENTS[a.when ?? 'any']}`;
  return line.charAt(0).toUpperCase() + line.slice(1);
}

/** The line above the offer. */
export const offerLine = (a: OnboardingAnswers): string =>
  a.where && a.where.length > 0 ? 'Spend longer on the subjects you care about, and keep what you learn.' : 'Work through the whole path at your own pace.';
