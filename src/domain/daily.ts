import { dayNumber, isValidDateKey } from './dates';
import type { DateKey } from './types';

/**
 * Deterministic daily selection.
 *
 * Days are grouped into cycles the length of the collection. Within a cycle
 * every proverb appears exactly once, in an order shuffled by a seed derived
 * from the cycle number — so the same date always yields the same proverb, no
 * proverb repeats until all have been shown, and each cycle feels fresh.
 *
 * The library grows in editions (see `LibraryEdition`). Growing the library
 * never changes the proverb for any date before the new edition starts, and
 * never cuts a cycle short: the new studies join the unshown rest of the
 * current cycle, and full cycles of the larger library follow. Past journal
 * entries also keep their own `proverbId`, so history is never lost.
 */

/** Small, fast, well-distributed 32-bit PRNG. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

const BASE_SEED = 0x57_49_5a_45; // "WIZE"

function shuffledCycle<T>(items: readonly T[], cycle: number): T[] {
  const random = mulberry32(BASE_SEED ^ Math.imul(cycle + 1, 0x9e3779b1));
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/** A cycle's shuffle, with the first two swapped if the first would repeat `previous`. */
function orderAfter<T>(items: readonly T[], cycle: number, previous: T | undefined): T[] {
  const order = shuffledCycle(items, cycle);
  // Swapping only the first two positions never changes the last item of a
  // cycle longer than two, so a later cycle can check against a raw shuffle.
  if (items.length > 2 && order[0] === previous) [order[0], order[1]] = [order[1] as T, order[0] as T];
  return order;
}

/** The order of IDs for a given cycle, guaranteeing no repeat across a cycle boundary. */
export function cycleOrder<T>(items: readonly T[], cycle: number): T[] {
  return orderAfter(items, cycle, items.length > 2 ? shuffledCycle(items, cycle - 1).at(-1) : undefined);
}

/**
 * One stage of the library's growth: from the date `from`, the first `size`
 * study IDs (in library order) are in the daily rotation. The first edition
 * covers every earlier date, and its `from` is the day-number epoch.
 *
 * On `from`, a transition cycle begins: the studies the current cycle had not
 * yet shown, plus the new ones, in a fresh shuffle. Full cycles of the larger
 * library follow. Every study is still shown once per cycle, and no date
 * before `from` changes.
 */
export interface LibraryEdition {
  readonly size: number;
  readonly from: DateKey;
}

export const FIRST_EDITION_FROM: DateKey = '1970-01-01';

/** Problems with an edition list for a library of `idCount` IDs; empty when it is valid. */
export function editionProblems(editions: readonly LibraryEdition[], idCount: number): string[] {
  const problems: string[] = [];
  const first = editions[0];
  if (!first) return ['There must be at least one edition.'];
  if (first.from !== FIRST_EDITION_FROM) problems.push(`The first edition must start from ${FIRST_EDITION_FROM}.`);
  editions.forEach((edition, i) => {
    if (!Number.isInteger(edition.size) || edition.size < 1) problems.push(`Edition ${i + 1} must have a whole-number size of at least 1.`);
    if (!isValidDateKey(edition.from)) problems.push(`Edition ${i + 1} has an invalid date: ${edition.from}.`);
    const before = editions[i - 1];
    if (before && edition.size <= before.size) problems.push(`Edition ${i + 1} must be larger than edition ${i}.`);
    if (before && edition.from <= before.from) problems.push(`Edition ${i + 1} must start after edition ${i}.`);
  });
  const last = editions.at(-1) as LibraryEdition;
  if (last.size > idCount) problems.push(`The last edition has ${last.size} studies but the library has ${idCount}.`);
  if (last.size < idCount) {
    problems.push(`${idCount - last.size} studies are not in the daily rotation. Append an edition { size: ${idCount}, from: '<at least two days after deploy>' }.`);
  }
  return problems;
}

/**
 * A run of days that rotate through the same items, from `start` (a day
 * number). The first segment also covers every day before its start; later
 * segments must start in increasing order.
 */
export interface RotationSegment {
  readonly start: number;
  readonly items: readonly string[];
}

/** The index of the segment in force on `day`. */
export function segmentIndex(segments: readonly RotationSegment[], day: number): number {
  let index = 0;
  segments.forEach((segment, i) => {
    if (i > 0 && segment.start <= day) index = i;
  });
  return index;
}

interface Placement {
  order: string[];
  position: number;
}

const transitionCache = new WeakMap<readonly RotationSegment[], Map<number, string[]>>();

/**
 * The transition cycle that opens segment `index`: the previous segment's
 * unshown remainder of its cycle (still in this segment), plus this segment's
 * new items, shuffled, never opening with the previous day's pick.
 */
function transitionOrder(segments: readonly RotationSegment[], index: number): string[] {
  let cache = transitionCache.get(segments);
  if (!cache) transitionCache.set(segments, (cache = new Map()));
  const cached = cache.get(index);
  if (cached) return cached;

  const { start, items } = segments[index] as RotationSegment;
  const previous = segments[index - 1] as RotationSegment;
  const kept = new Set(items);
  let remainder: string[] = [];
  let previousPick: string | undefined;
  if (previous.items.length > 0) {
    const { order, position } = placeIn(segments, index - 1, start);
    remainder = order.slice(position).filter((id) => kept.has(id));
    previousPick = pickOnDay(segments, start - 1);
  }
  const before = new Set(previous.items);
  const pool = [...remainder, ...items.filter((id) => !before.has(id))];
  const order = shuffledCycle(pool, start);
  if (order.length > 1 && order[0] === previousPick) [order[0], order[1]] = [order[1] as string, order[0] as string];
  cache.set(index, order);
  return order;
}

/** The cycle order segment `index` gives on `day`, and the day's position in it. */
function placeIn(segments: readonly RotationSegment[], index: number, day: number): Placement {
  const segment = segments[index];
  if (!segment || segment.items.length === 0) throw new Error('Cannot select a daily proverb from an empty collection');
  const { items } = segment;
  const n = items.length;
  if (index === 0) {
    const cycle = Math.floor(day / n);
    return { order: cycleOrder(items, cycle), position: day - cycle * n };
  }
  const transition = transitionOrder(segments, index);
  const offset = day - segment.start;
  if (offset < transition.length) return { order: transition, position: offset };
  const cyclesStart = segment.start + transition.length;
  const local = Math.floor((day - cyclesStart) / n);
  const position = day - cyclesStart - local * n;
  const cycle = local + Math.floor(cyclesStart / n);
  // The first full cycle follows the transition, not a raw shuffle, so it checks against the transition's last pick.
  const order = local === 0 ? orderAfter(items, cycle, transition.at(-1)) : cycleOrder(items, cycle);
  return { order, position };
}

function pickOnDay(segments: readonly RotationSegment[], day: number): string {
  const { order, position } = placeIn(segments, segmentIndex(segments, day), day);
  return order[position] as string;
}

/** The pick for a date across a sequence of rotation segments. */
export function selectFromRotation(segments: readonly RotationSegment[], date: DateKey): string {
  return pickOnDay(segments, dayNumber(date));
}

/**
 * That day's cycle order starting from that day's pick, then wrapping, then
 * any of the segment's items a transition cycle leaves out (for finding the
 * next fresh item).
 */
export function rotationFrom(segments: readonly RotationSegment[], date: DateKey): string[] {
  const day = dayNumber(date);
  const index = segmentIndex(segments, day);
  const { order, position } = placeIn(segments, index, day);
  const inOrder = new Set(order);
  const rest = (segments[index]?.items ?? []).filter((id) => !inOrder.has(id));
  return [...order.slice(position), ...order.slice(0, position), ...rest];
}

const segmentsCache = new WeakMap<readonly LibraryEdition[], WeakMap<readonly string[], RotationSegment[]>>();

/**
 * Rotation segments for a library that grows by editions. IDs beyond the last
 * edition are left out. The result is cached per (ids, editions) pair, so the
 * transition-cycle cache (keyed on the segments array) is reused across calls
 * instead of being rebuilt for every date.
 */
export function librarySegments(ids: readonly string[], editions: readonly LibraryEdition[]): RotationSegment[] {
  let byIds = segmentsCache.get(editions);
  if (!byIds) segmentsCache.set(editions, (byIds = new WeakMap()));
  let segments = byIds.get(ids);
  if (!segments) {
    segments = editions.map((edition, i) => ({ start: i === 0 ? 0 : dayNumber(edition.from), items: ids.slice(0, edition.size) }));
    byIds.set(ids, segments);
  }
  return segments;
}

export function selectDailyId(ids: readonly string[], date: DateKey): string {
  return selectFromRotation([{ start: 0, items: ids }], date);
}
