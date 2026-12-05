import { addDays, compareDateKeys, dayNumber, isValidDateKey } from './dates';
import { entryDay, isEntryEmpty } from './journal';
import type { DateKey, JournalEntry, PromptKey } from './types';

/**
 * "Looking back": one of the user's own past reflections, brought back so the
 * archive keeps paying off. Pure logic over the journal; nothing new is stored
 * and nothing is inferred from the text.
 *
 * Choice, in order:
 * 1. An entry from exactly 1–10 years ago ("A year ago today"), nearest first.
 *    Only whole years count: a daily writer would hit a month or week
 *    anniversary every day, and "today" would stop meaning anything.
 * 2. Otherwise one entry at least a week old, rotating each day and never
 *    the same entry two days running when there is a choice.
 *
 * Entries from the last week are left alone: they are still fresh in mind.
 */

export const LOOK_BACK_MIN_AGE_DAYS = 7;
const MAX_YEARS = 10;

export type LookBackPart = PromptKey | 'notes';

export interface LookBack {
  entry: JournalEntry;
  /** "A year ago today", "3 weeks ago" … */
  label: string;
  /** True when the entry falls on an anniversary of today. */
  anniversary: boolean;
  /** Which answer is shown, and its trimmed text. */
  part: LookBackPart;
  text: string;
}

/** Reflect first (where it touched their life), then Act, Understand and notes. */
const PART_ORDER: readonly LookBackPart[] = ['reflect', 'act', 'understand', 'notes'];

function excerpt(entry: JournalEntry): { part: LookBackPart; text: string } | null {
  for (const part of PART_ORDER) {
    const text = (part === 'notes' ? entry.notes : entry.answers[part]).trim();
    if (text) return { part, text };
  }
  return null;
}

/** The same day of the month, `months` earlier, or null when it doesn't exist (31 Mar → 31 Feb). */
function monthsBefore(today: DateKey, months: number): DateKey | null {
  const [y, m, d] = today.split('-').map(Number) as [number, number, number];
  const index = y * 12 + (m - 1) - months;
  const key = `${String(Math.floor(index / 12)).padStart(4, '0')}-${String((index % 12) + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return isValidDateKey(key) ? key : null;
}

function anniversaries(today: DateKey): { day: DateKey; label: string }[] {
  const out: { day: DateKey; label: string }[] = [];
  for (let years = 1; years <= MAX_YEARS; years++) {
    const day = monthsBefore(today, years * 12);
    if (day) out.push({ day, label: years === 1 ? 'A year ago today' : `${years} years ago today` });
  }
  return out;
}

/** "1 week ago", "5 weeks ago", "3 months ago", "2 years ago", for days ≥ 7. */
export function timeAgoLabel(day: DateKey, today: DateKey): string {
  const days = dayNumber(today) - dayNumber(day);
  if (days < 56) {
    const weeks = Math.floor(days / 7);
    return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`;
  }
  if (days < 365) return `${Math.max(2, Math.floor(days / 30.4375))} months ago`;
  const years = Math.floor(days / 365.25);
  return years <= 1 ? 'A year ago' : `${years} years ago`;
}

/** Newest edit first, so a day with two entries shows the one the user touched last. */
function newestFirst(a: JournalEntry, b: JournalEntry): number {
  if (a.updatedAt !== b.updatedAt) return a.updatedAt < b.updatedAt ? 1 : -1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** Oldest day first, then id, so the rotation is deterministic. */
function byDayThenId(a: JournalEntry, b: JournalEntry): number {
  return compareDateKeys(entryDay(a), entryDay(b)) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

/** A cheap integer hash, so consecutive days land far apart in the list. */
function dayHash(n: number): number {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function eligible(entries: readonly JournalEntry[], today: DateKey): JournalEntry[] {
  const latest = addDays(today, -LOOK_BACK_MIN_AGE_DAYS);
  return entries.filter((e) => !isEntryEmpty(e) && compareDateKeys(entryDay(e), latest) <= 0 && excerpt(e));
}

/** The rotation's raw pick for a day, before avoiding yesterday's. */
function rawRotation(entries: readonly JournalEntry[], today: DateKey): JournalEntry[] | null {
  const ordered = eligible(entries, today).sort(byDayThenId);
  if (ordered.length === 0) return null;
  const i = dayHash(dayNumber(today)) % ordered.length;
  return [...ordered.slice(i), ...ordered.slice(0, i)];
}

export function pickLookBack(entries: readonly JournalEntry[], today: DateKey): LookBack | null {
  const candidates = eligible(entries, today);
  if (candidates.length === 0) return null;

  const build = (entry: JournalEntry, label: string, anniversary: boolean): LookBack => ({
    entry,
    label,
    anniversary,
    ...(excerpt(entry) as { part: LookBackPart; text: string }),
  });

  for (const { day, label } of anniversaries(today)) {
    const match = candidates.filter((e) => entryDay(e) === day).sort(newestFirst)[0];
    if (match) return build(match, label, true);
  }

  // Yesterday's rotation pick (ignoring anniversaries, which are rare) is skipped when possible.
  const order = rawRotation(entries, today) as JournalEntry[];
  const yesterdays = rawRotation(entries, addDays(today, -1))?.[0];
  const chosen = (order[0] === yesterdays && order.length > 1 ? order[1] : order[0]) as JournalEntry;
  return build(chosen, timeAgoLabel(entryDay(chosen), today), false);
}
