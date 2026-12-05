import { addDays, compareDateKeys, fromDateKey } from './dates';
import type { DateKey } from './types';

/**
 * The guided daily session: a short, ordered flow through the day's proverb
 * with a clear finish. Pure logic, so a native app can reuse it as it is.
 *
 * Progress is derived from data the app already stores (the day's journal
 * entry and Wisdom in Action progress), so there is nothing new to save or
 * migrate.
 */
export const SESSION_STEPS = ['read', 'practise', 'reflect', 'done'] as const;
export type SessionStep = (typeof SESSION_STEPS)[number];

/** The steps shown in the progress indicator (Done is the finish, not a step). */
export const SESSION_PROGRESS_STEPS = ['read', 'practise', 'reflect'] as const satisfies readonly SessionStep[];

export const SESSION_STEP_LABELS: Record<SessionStep, string> = {
  read: 'Read',
  practise: 'Practise',
  reflect: 'Reflect',
  done: 'Done',
};

export interface SessionProgress {
  /** The day's entry has at least one written answer or note. */
  reflected: boolean;
  /** The day's Wisdom in Action scenario has been answered. */
  practised: boolean;
}

export const isSessionStep = (value: unknown): value is SessionStep => SESSION_STEPS.includes(value as SessionStep);

/**
 * A day counts as done once the user has written a reflection. Practice is
 * encouraged but optional, so a short day still counts.
 */
export const isSessionComplete = (progress: SessionProgress): boolean => progress.reflected;

/** Where to reopen the session: the finish if done, otherwise the first unfinished step. */
export function resumeStep(progress: SessionProgress): SessionStep {
  if (progress.reflected) return 'done';
  if (progress.practised) return 'reflect';
  return 'read';
}

export function nextStep(step: SessionStep): SessionStep {
  const i = SESSION_STEPS.indexOf(step);
  return SESSION_STEPS[Math.min(i + 1, SESSION_STEPS.length - 1)] as SessionStep;
}

export function previousStep(step: SessionStep): SessionStep {
  const i = SESSION_STEPS.indexOf(step);
  return SESSION_STEPS[Math.max(i - 1, 0)] as SessionStep;
}

export interface RhythmDay {
  date: DateKey;
  reflected: boolean;
  /** Later than `today`: shown, but not yet reachable. */
  upcoming: boolean;
}

/**
 * The Monday-to-Sunday week containing `date`, with the days the user
 * reflected. Used for a gentle weekly rhythm: no streak to lose.
 */
export function weekRhythm(activeDays: Iterable<DateKey>, date: DateKey, today: DateKey): RhythmDay[] {
  const active = new Set(activeDays);
  const weekday = (fromDateKey(date).getDay() + 6) % 7; // Monday = 0
  const monday = addDays(date, -weekday);
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(monday, i);
    return { date: day, reflected: active.has(day), upcoming: compareDateKeys(day, today) > 0 };
  });
}
