import { addDays, compareDateKeys, dayNumber, fromDateKey } from './dates';
import { entryDay } from './journal';
import type { DateKey, JournalEntry } from './types';

/**
 * Act → follow-through: the "Act" answer from a recent reflection comes back
 * the next time the user opens Today, so a good intention gets a check-in
 * instead of being forgotten. Pure logic, derived from the journal alone, so
 * nothing new is stored and a native app can reuse it as it is.
 */

/** How far back an intention is still worth a check-in. A skipped day or two still counts. */
export const FOLLOW_THROUGH_WINDOW_DAYS = 3;

export interface Intention {
  entryId: string;
  /** The day the intention belongs to (its daily date, or the day it was written). */
  day: DateKey;
  proverbReference: string;
  /** The user's own Act answer, trimmed. */
  text: string;
}

/**
 * The most recent non-empty Act answer from the last few days before `today`.
 * Today's own entry, anything written today (such as catching up on
 * yesterday's proverb) and anything older than the window are ignored.
 */
export function latestIntention(entries: readonly JournalEntry[], today: DateKey, windowDays = FOLLOW_THROUGH_WINDOW_DAYS): Intention | null {
  const earliest = addDays(today, -windowDays);
  let best: JournalEntry | undefined;
  for (const e of entries) {
    const day = entryDay(e);
    if (compareDateKeys(day, today) >= 0 || compareDateKeys(e.writtenOn, today) >= 0 || compareDateKeys(day, earliest) < 0) continue;
    if (!e.answers.act.trim()) continue;
    if (!best) {
      best = e;
      continue;
    }
    const byDay = compareDateKeys(day, entryDay(best));
    if (byDay > 0 || (byDay === 0 && e.updatedAt > best.updatedAt)) best = e;
  }
  if (!best) return null;
  return { entryId: best.id, day: entryDay(best), proverbReference: best.proverbReference, text: best.answers.act.trim() };
}

/** "yesterday", or the weekday name ("Tuesday") for an intention a few days old. */
export function intentionDayName(day: DateKey, today: DateKey, locale?: string): string {
  if (dayNumber(today) - dayNumber(day) === 1) return 'yesterday';
  return fromDateKey(day).toLocaleDateString(locale, { weekday: 'long' });
}

/** The line that starts today's notes when the user chooses to say how it went. */
export function followUpStarter(dayName: string): string {
  const possessive = dayName === 'yesterday' ? 'yesterday’s' : `${dayName}’s`;
  return `How ${possessive} plan went: `;
}

/** True once today's notes already hold the follow-up line, so the check-in has done its job. */
export function hasFollowedUp(notes: string | undefined, dayName: string): boolean {
  return !!notes && notes.includes(followUpStarter(dayName).trim());
}
