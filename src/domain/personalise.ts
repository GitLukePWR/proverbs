import {
  librarySegments,
  rotationFrom,
  segmentIndex,
  selectFromRotation,
  type LibraryEdition,
  type RotationSegment,
} from './daily';
import { addDays, compareDateKeys, dayNumber } from './dates';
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
/**
 * From this day a proverb rests for three weeks before it can come back.
 * Never move it once it has passed: days already shown would change.
 */
const LONG_REST_FROM: DateKey = '2027-01-01';
const LONG_REST_DAYS = 21;
/** Before that day it rested for three days only, so earlier days keep the proverb they had. */
const SHORT_REST_DAYS = 3;
/** Days replayed before a date with the short rest, so neighbouring dates agree. */
const WARM_UP_DAYS = 21;

/** Two days in three come from the focus pool; the third keeps the wider library in view. */
const isFocusDay = (date: DateKey) => dayNumber(date) % 3 !== 2;

const focusCache = new WeakMap<readonly RotationSegment[], WeakMap<readonly string[], RotationSegment[]>>();

/** The focus pool's own segments, cached so their transition cycles are computed once. */
function focusSegments(library: readonly RotationSegment[], focusIds: readonly string[]): RotationSegment[] {
  let byFocus = focusCache.get(library);
  if (!byFocus) focusCache.set(library, (byFocus = new WeakMap()));
  let focus = byFocus.get(focusIds);
  if (!focus) {
    focus = library.map(({ start, items }) => {
      const inEdition = new Set(items);
      return { start, items: focusIds.filter((id) => inEdition.has(id)) };
    });
    byFocus.set(focusIds, focus);
  }
  return focus;
}

/** Each focus pool's days so far with the long rest, from LONG_REST_DAYS before it began. Only ever added to. */
const shownCache = new WeakMap<readonly RotationSegment[], DailyPick[]>();

export interface DailyPick {
  readonly id: string;
  /** The focus areas chose it: a focus day, from the focus pool. A library day that happens to match does not count. */
  readonly fromFocus: boolean;
}

/**
 * The daily proverb, leaning toward the user's focus areas.
 *
 * - Deterministic: the same date, library and focus always give the same proverb.
 * - Two days in three draw from studies in the focus areas; the third from
 *   the whole library, so nothing is ever shut out.
 * - No proverb repeats within three weeks (three days before
 *   LONG_REST_FROM). Collisions step to the next study in that day's
 *   shuffled order.
 * - With no focus, or a focus pool too small to stay fresh, this is exactly
 *   the standard daily selection.
 * - The library grows by `editions`. The focus pool grows on the same date,
 *   with its own transition cycle (see `LibraryEdition`), so dates before an
 *   edition keep their proverb.
 *
 * Pass the same arrays each time: what is worked out for them is kept and reused.
 *
 * Earlier days are worked out with the current focus, not the one in force at
 * the time. So in the weeks after a focus is chosen or changed, a proverb seen
 * before the change can still come back.
 */
export function selectPersonalDaily(
  ids: readonly string[],
  focusIds: readonly string[],
  date: DateKey,
  editions: readonly LibraryEdition[],
): DailyPick {
  const library = librarySegments(ids, editions);
  const focus = focusSegments(library, focusIds);
  // A pool too small to stay fresh, or as big as the library, falls back to the whole library.
  const usable = focus.map((f, i) => f.items.length >= MIN_FOCUS_POOL && f.items.length < (library[i]?.items.length ?? 0));
  const usableOn = (day: DateKey) => usable[segmentIndex(library, dayNumber(day))] === true;

  if (!usableOn(date)) return { id: selectFromRotation(library, date), fromFocus: false };

  /** The day's own pick or, if that is among `recent`, the next study in the day's order that isn't. */
  const pickOn = (day: DateKey, recent: readonly DailyPick[]): DailyPick => {
    const isRecent = (id: string) => recent.some((r) => r.id === id);
    const focusDay = isFocusDay(day) && usableOn(day);
    let pick = focusDay ? selectFromRotation(focus, day) : selectFromRotation(library, day);
    if (isRecent(pick)) {
      const candidates = focusDay ? [...rotationFrom(focus, day), ...rotationFrom(library, day)] : rotationFrom(library, day);
      pick = candidates.find((id) => !isRecent(id)) ?? pick;
    }
    return { id: pick, fromFocus: focusDay && focusIds.includes(pick) };
  };

  if (compareDateKeys(date, LONG_REST_FROM) < 0) {
    const replayed: DailyPick[] = [];
    for (let back = WARM_UP_DAYS; back >= 0; back--) replayed.push(pickOn(addDays(date, -back), replayed.slice(-SHORT_REST_DAYS)));
    return replayed.at(-1) as DailyPick;
  }

  // Three weeks is too long to replay from any one day and still agree with its
  // neighbours, so these days are worked out once, in order, from the first:
  // each knows exactly what the days before it showed.
  let shown = shownCache.get(focus);
  if (!shown) {
    shown = Array.from({ length: LONG_REST_DAYS }, (_, i) => selectPersonalDaily(ids, focusIds, addDays(LONG_REST_FROM, i - LONG_REST_DAYS), editions));
    shownCache.set(focus, shown);
  }
  const index = LONG_REST_DAYS + dayNumber(date) - dayNumber(LONG_REST_FROM);
  while (shown.length <= index) {
    const day = addDays(LONG_REST_FROM, shown.length - LONG_REST_DAYS);
    shown.push(usableOn(day) ? pickOn(day, shown.slice(-LONG_REST_DAYS)) : { id: selectFromRotation(library, day), fromFocus: false });
  }
  return shown[index] as DailyPick;
}

/** The daily proverb's ID alone (see selectPersonalDaily). */
export const selectPersonalDailyId = (...args: Parameters<typeof selectPersonalDaily>): string => selectPersonalDaily(...args).id;
