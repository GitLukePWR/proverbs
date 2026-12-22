import { dayNumber, isValidDateKey } from './dates';
import { isOnboardingStage, type Answered, type OnboardingStage } from './onboarding';
import type { DateKey } from './types';

/**
 * The setup log: which onboarding steps were opened and how setup ended.
 * It stays on this device and is never sent. It holds no answers, names,
 * topics or journal text: `sanitizeSetupEvent` keeps only the fields below.
 */
export type SetupEvent = { at: string } & (
  | { name: 'onboarding_started'; version: string }
  | { name: 'onboarding_step_viewed'; step: OnboardingStage }
  | { name: 'onboarding_step_done'; step: OnboardingStage; answered: Answered | null; seconds: number }
  | { name: 'onboarding_back'; step: OnboardingStage }
  | { name: 'onboarding_resumed'; step: OnboardingStage }
  | { name: 'onboarding_skipped'; step: OnboardingStage }
  | { name: 'onboarding_completed'; seconds: number }
  | { name: 'offer_viewed'; form: 'preview' | 'paid' }
  | { name: 'offer_choice'; choice: 'trial' | 'free'; plan: 'monthly' | 'yearly' | null }
  | { name: 'trial_ended'; how: 'cancelled' | 'expired' }
  | { name: 'session_completed'; day: DateKey; daysSinceStart: number }
);

type WithoutTime<T> = T extends unknown ? Omit<T, 'at'> : never;
export type NewSetupEvent = WithoutTime<SetupEvent>;

/** Enough for many runs through setup and a year of days. The oldest go first. */
export const MAX_SETUP_EVENTS = 600;

const whole = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.round(v) : null);

/** Keep an event only if it is one we know, with only the fields it may have. */
export function sanitizeSetupEvent(raw: unknown): SetupEvent | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const e = raw as Record<string, unknown>;
  if (typeof e.at !== 'string' || Number.isNaN(Date.parse(e.at))) return null;
  const at = e.at;
  const step = isOnboardingStage(e.step) ? e.step : null;
  const seconds = whole(e.seconds);
  switch (e.name) {
    case 'onboarding_started':
      return typeof e.version === 'string' ? { at, name: e.name, version: e.version.slice(0, 20) } : null;
    case 'onboarding_step_viewed':
    case 'onboarding_back':
    case 'onboarding_resumed':
    case 'onboarding_skipped':
      return step && { at, name: e.name, step };
    case 'onboarding_step_done': {
      const answered = e.answered === 'answered' || e.answered === 'neutral' || e.answered === 'blank' ? e.answered : null;
      return step && seconds !== null ? { at, name: e.name, step, answered, seconds } : null;
    }
    case 'onboarding_completed':
      return seconds !== null ? { at, name: e.name, seconds } : null;
    case 'offer_viewed':
      return e.form === 'preview' || e.form === 'paid' ? { at, name: e.name, form: e.form } : null;
    case 'offer_choice':
      return e.choice === 'trial' || e.choice === 'free' ? { at, name: e.name, choice: e.choice, plan: e.plan === 'monthly' || e.plan === 'yearly' ? e.plan : null } : null;
    case 'trial_ended':
      return e.how === 'cancelled' || e.how === 'expired' ? { at, name: e.name, how: e.how } : null;
    case 'session_completed': {
      const days = whole(e.daysSinceStart);
      return isValidDateKey(e.day) && days !== null ? { at, name: e.name, day: e.day, daysSinceStart: days } : null;
    }
    default:
      return null;
  }
}

/**
 * The event for a day's finished session, or null when there is nothing to
 * add: setup was never opened on this device, or the day is already there.
 */
export function sessionEvent(events: readonly SetupEvent[], day: DateKey, startedOn: DateKey | null): NewSetupEvent | null {
  if (startedOn === null || dayNumber(day) < dayNumber(startedOn)) return null;
  if (events.some((e) => e.name === 'session_completed' && e.day === day)) return null;
  return { name: 'session_completed', day, daysSinceStart: dayNumber(day) - dayNumber(startedOn) };
}
