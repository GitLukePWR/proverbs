import { addDays, compareDateKeys, dayNumber, fromDateKey, toDateKey } from './dates';
import { entryDay, isEntryEmpty } from './journal';
import type { DateKey, FollowThrough, FollowThroughOutcome, JournalEntry } from './types';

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
  /** What the user has already said about how it went, if anything. */
  followThrough?: FollowThrough;
  /** From `latestPlan`: its reflection was written earlier and edited today, so the plan itself may be new. */
  editedToday?: true;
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
  return best ? toIntention(best, entryDay(best)) : null;
}

function toIntention(entry: JournalEntry, day: DateKey): Intention {
  const intention: Intention = { entryId: entry.id, day, proverbReference: entry.proverbReference, text: entry.answers.act.trim() };
  if (entry.followThrough) intention.followThrough = entry.followThrough;
  return intention;
}

/**
 * The plan written most recently, today's included, however long ago, for
 * Profile. `day` is the day it was written: catching up on an old proverb
 * today is today's plan. Days after `today` (a clock that was wrong) are
 * ignored. No day is kept for a later edit to the plan, so one edited today
 * says so rather than claiming its old day.
 */
export function latestPlan(entries: readonly JournalEntry[], today: DateKey): Intention | null {
  let best: JournalEntry | undefined;
  for (const e of entries) {
    if (!e.answers.act.trim() || compareDateKeys(e.writtenOn, today) > 0) continue;
    const byDay = best ? compareDateKeys(e.writtenOn, best.writtenOn) : 1;
    if (!best || byDay > 0 || (byDay === 0 && e.updatedAt > best.updatedAt)) best = e;
  }
  if (!best) return null;
  const plan = toIntention(best, best.writtenOn);
  if (best.writtenOn !== today && toDateKey(new Date(best.updatedAt)) === today) plan.editedToday = true;
  return plan;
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

/* ------------------------------------------------------------------ */
/* Saying how a plan went                                              */
/* ------------------------------------------------------------------ */

export const FOLLOW_THROUGH_OUTCOMES: readonly FollowThroughOutcome[] = ['tried', 'partly', 'not-yet'];

export function isFollowThroughOutcome(value: unknown): value is FollowThroughOutcome {
  return typeof value === 'string' && (FOLLOW_THROUGH_OUTCOMES as readonly string[]).includes(value);
}

/** The words on each choice, in the user's voice. */
export const FOLLOW_THROUGH_LABELS: Record<FollowThroughOutcome, string> = {
  tried: 'I tried it',
  partly: 'Partly',
  'not-yet': 'Not yet',
};

/** How the journal names a plan's outcome afterwards (kept with the journal's own words). */
export { FOLLOW_THROUGH_STATUS } from './journal';

/**
 * A calm word back once the user answers. Every outcome is fine: the point is
 * noticing, not scoring, so "not yet" gets no less warmth than "tried".
 */
export const FOLLOW_THROUGH_REPLIES: Record<FollowThroughOutcome, string> = {
  tried: 'Good. Following through is how wisdom becomes habit.',
  partly: 'A start still counts. What got in the way is worth a line.',
  'not-yet': 'That’s fine. It can still happen, or today’s plan can take its place.',
};

/**
 * The entry with the user's word on its plan, or without it (`null`, to take
 * an answer back). Only an entry with a plan can have one. `updatedAt` stays:
 * answering is not an edit of what was written, so the journal's order and
 * the day's practice are unchanged.
 */
export function withFollowThrough(entry: JournalEntry, outcome: FollowThroughOutcome | null, today: DateKey): JournalEntry {
  const { followThrough: _previous, ...rest } = entry;
  if (outcome === null || !entry.answers.act.trim()) return rest;
  return { ...rest, followThrough: { outcome, on: today } };
}

export interface FollowThroughSummary {
  /** Reflections with something written in them. */
  reflections: number;
  /** Of those, how many hold a plan (an Act answer). */
  plans: number;
  /** Plans the user said they tried, fully or in part. */
  tried: number;
}

/** What the user's reflections add up to, for Progress. Counts only; no rate, so nothing reads as a score. */
export function followThroughSummary(entries: readonly JournalEntry[]): FollowThroughSummary {
  let reflections = 0;
  let plans = 0;
  let tried = 0;
  for (const e of entries) {
    if (isEntryEmpty(e)) continue;
    reflections++;
    if (!e.answers.act.trim()) continue;
    plans++;
    if (e.followThrough && e.followThrough.outcome !== 'not-yet') tried++;
  }
  return { reflections, plans, tried };
}
