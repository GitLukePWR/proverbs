import { cycleOrder, selectDailyId } from './daily';
import { addDays, dayNumber } from './dates';
import type { DailyTime, DateKey, TopicId } from './types';

export type { DailyTime };

/**
 * Personalisation: the user's chosen focus areas and daily time.
 *
 * Choices are made explicitly (onboarding or Settings) and are always
 * visible and editable. Nothing is inferred from journal text.
 */

export const MAX_FOCUS_TOPICS = 3;

export const DAILY_TIMES: readonly DailyTime[] = ['quick', 'standard', 'deep'] as const;
export const DEFAULT_DAILY_TIME: DailyTime = 'standard';

export const DAILY_TIME_LABELS: Record<DailyTime, { label: string; minutes: string; detail: string }> = {
  quick: { label: 'Quick', minutes: 'about 2 min', detail: 'One question to reflect on. Add more whenever you like.' },
  standard: { label: 'Standard', minutes: 'about 5 min', detail: 'Three questions: understand, reflect and act.' },
  deep: { label: 'Deep', minutes: '10 min or more', detail: 'Three questions, the background opened up, and a link to read the whole chapter.' },
};

export const isDailyTime = (value: unknown): value is DailyTime => DAILY_TIMES.includes(value as DailyTime);

/** Keep known topics only, without duplicates, at most MAX_FOCUS_TOPICS. */
export function sanitizeFocusTopics(value: unknown, known: readonly TopicId[]): TopicId[] {
  if (!Array.isArray(value)) return [];
  const out: TopicId[] = [];
  for (const t of value) {
    if (known.includes(t as TopicId) && !out.includes(t as TopicId)) out.push(t as TopicId);
  }
  return out.slice(0, MAX_FOCUS_TOPICS);
}

/** Same topics, in any order (the order makes no difference to selection). */
export const sameFocusTopics = (a: readonly TopicId[], b: readonly TopicId[]): boolean => a.length === b.length && a.every((t) => b.includes(t));

/** Toggle a topic in a focus list, keeping at most MAX_FOCUS_TOPICS (the oldest choice gives way). */
export function toggleFocusTopic(current: readonly TopicId[], topic: TopicId): TopicId[] {
  if (current.includes(topic)) return current.filter((t) => t !== topic);
  return [...current, topic].slice(-MAX_FOCUS_TOPICS);
}

/** IDs of studies that touch any focus topic, in library order. */
export function focusPool(studies: readonly { id: string; topics: readonly TopicId[] }[], focus: readonly TopicId[]): string[] {
  if (focus.length === 0) return [];
  const wanted = new Set(focus);
  return studies.filter((s) => s.topics.some((t) => wanted.has(t))).map((s) => s.id);
}

/** Smaller pools would repeat too often to feel fresh, so they fall back to the whole library. */
export const MIN_FOCUS_POOL = 4;
/** A proverb never comes back within this many days. */
const RECENT_DAYS = 3;
/** Days replayed before the target date so neighbouring dates always agree. */
const WARM_UP_DAYS = 21;

function rotate<T>(items: readonly T[], by: number): T[] {
  return [...items.slice(by), ...items.slice(0, by)];
}

function cycleFrom(ids: readonly string[], date: DateKey): string[] {
  const day = dayNumber(date);
  const cycle = Math.floor(day / ids.length);
  return rotate(cycleOrder(ids, cycle), day - cycle * ids.length);
}

/** Two days in three come from the focus pool; the third keeps the wider library in view. */
const isFocusDay = (date: DateKey) => dayNumber(date) % 3 !== 2;

/**
 * The daily proverb, leaning toward the user's focus areas.
 *
 * - Deterministic: the same date, library and focus always give the same proverb.
 * - Two days in three draw from studies in the focus areas; the third from
 *   the whole library, so nothing is ever shut out.
 * - No proverb repeats within three days. Collisions step to the next study
 *   in that day's shuffled order.
 * - With no focus, or a focus pool too small to stay fresh, this is exactly
 *   the standard daily selection.
 *
 * The replay assumes the current focus for earlier days. A day pinned by a
 * journal entry made under a different focus (or before focus was chosen)
 * isn't seen, so in that rare case a repeat within three days is possible.
 */
export function selectPersonalDailyId(ids: readonly string[], focusIds: readonly string[], date: DateKey): string {
  if (focusIds.length < MIN_FOCUS_POOL || focusIds.length >= ids.length) return selectDailyId(ids, date);

  const recent: string[] = [];
  let chosen = '';
  for (let back = WARM_UP_DAYS; back >= 0; back--) {
    const day = addDays(date, -back);
    const focusDay = isFocusDay(day);
    let pick = focusDay ? selectDailyId(focusIds, day) : selectDailyId(ids, day);
    if (recent.includes(pick)) {
      const candidates = focusDay ? [...cycleFrom(focusIds, day), ...cycleFrom(ids, day)] : cycleFrom(ids, day);
      pick = candidates.find((id) => !recent.includes(id)) ?? pick;
    }
    recent.push(pick);
    if (recent.length > RECENT_DAYS) recent.shift();
    chosen = pick;
  }
  return chosen;
}
