import { compareDateKeys, dayNumber } from './dates';
import { entryDay, isEntryEmpty } from './journal';
import type { DateKey, JournalEntry } from './types';

/**
 * Review: a proverb the user reflected on comes back a few days later as a
 * short recall exercise. They see the first line and choose how it ends.
 *
 * Pure logic over the journal and the library. Nothing new is stored: the
 * schedule is counted from the day the user last reflected on a proverb, so
 * writing about it again simply restarts its spacing.
 */

/**
 * Days after the last reflection on which a proverb comes back. Widening gaps
 * follow the spacing effect: each return is a little harder, and that effort
 * is what makes it stick.
 */
export const REVIEW_INTERVALS: readonly number[] = [3, 7, 14, 30, 60, 120, 240, 365];

/** Keep each option short enough to read at a glance on a phone. */
const MAX_ENDING_LENGTH = 150;
/** Neither half may be shorter than this share of the verse, so the cue and the ending both carry meaning. */
const MIN_PART_SHARE = 0.28;

export interface CoupletSplit {
  /** The opening line(s), shown as the cue. */
  opening: string;
  /** How it ends: the correct answer. */
  ending: string;
}

/**
 * Split a proverb into an opening and an ending.
 *
 * - A passage of several verses splits between verses, at the boundary
 *   nearest its middle, so no verse is cut in two.
 * - A single verse splits at the clause break nearest its middle, preferring
 *   a strong break (`;` `:` `.`) to a comma. Most of Proverbs is two-line
 *   parallelism, so this usually falls between the lines.
 *
 * Returns null when there is no sensible break (a one-line saying with no
 * pause, or an ending too long to read as an option).
 */
export function splitCouplet(verses: readonly string[]): CoupletSplit | null {
  const parts = verses.map((v) => v.trim()).filter(Boolean);
  const split = parts.length > 1 ? splitBetweenVerses(parts) : parts[0] ? splitWithinVerse(parts[0]) : null;
  if (!split || !split.opening || !split.ending || split.ending.length > MAX_ENDING_LENGTH) return null;
  // A line that closes a quotation opened in another verse would read oddly as an option.
  if (hasUnmatchedQuote(split.opening) || hasUnmatchedQuote(split.ending)) return null;
  return split;
}

function hasUnmatchedQuote(text: string): boolean {
  const count = (re: RegExp) => (text.match(re) ?? []).length;
  return count(/“/g) !== count(/”/g);
}

/** Whether an ending starts with a capital letter, so all three options can match and casing gives nothing away. */
function startsUpper(text: string): boolean {
  const first = text.match(/\p{L}/u)?.[0] ?? '';
  return first !== first.toLowerCase();
}

function splitBetweenVerses(parts: readonly string[]): CoupletSplit {
  const total = parts.join(' ').length;
  let best = 1;
  let bestDistance = Infinity;
  for (let i = 1; i < parts.length; i++) {
    const distance = Math.abs(parts.slice(0, i).join(' ').length - total / 2);
    if (distance < bestDistance) [best, bestDistance] = [i, distance];
  }
  return { opening: parts.slice(0, best).join(' '), ending: parts.slice(best).join(' ') };
}

function splitWithinVerse(text: string): CoupletSplit | null {
  const mid = text.length / 2;
  let best: { at: number; score: number } | null = null;
  for (const match of text.matchAll(/[,;:.](?=\s)/g)) {
    const at = (match.index ?? 0) + 1;
    if (at < text.length * MIN_PART_SHARE || at > text.length * (1 - MIN_PART_SHARE)) continue;
    const score = Math.abs(at - mid) * (match[0] === ',' ? 1 : 0.6);
    if (!best || score < best.score) best = { at, score };
  }
  return best && { opening: text.slice(0, best.at).trim(), ending: text.slice(best.at).trim() };
}

/** A study as the review needs it: Scripture text comes from the translation file. */
export interface ReviewSource {
  proverbId: string;
  reference: string;
  /** Verse texts in order. */
  verses: readonly string[];
}

export interface ReviewChoice {
  /** The ending's own proverb, so feedback can say where a wrong line comes from. */
  proverbId: string;
  reference: string;
  ending: string;
  correct: boolean;
}

export interface Review {
  proverbId: string;
  reference: string;
  opening: string;
  /** Three endings in a stable, shuffled order; exactly one is correct. */
  choices: ReviewChoice[];
  /** The user's most recent non-empty entry on this proverb. */
  entry: JournalEntry;
  /** Whole days since that entry (one of REVIEW_INTERVALS). */
  daysAgo: number;
}

/** A cheap integer hash, so each day and proverb gets its own stable order. */
function hash(n: number): number {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function stringHash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  return h;
}

/** Most recent non-empty entry per proverb (by day, then last edit). */
function latestEntries(entries: readonly JournalEntry[]): Map<string, JournalEntry> {
  const latest = new Map<string, JournalEntry>();
  for (const e of entries) {
    if (isEntryEmpty(e)) continue;
    const current = latest.get(e.proverbId);
    if (!current) {
      latest.set(e.proverbId, e);
      continue;
    }
    const byDay = compareDateKeys(entryDay(e), entryDay(current));
    if (byDay > 0 || (byDay === 0 && e.updatedAt > current.updatedAt)) latest.set(e.proverbId, e);
  }
  return latest;
}

/**
 * The review for `today`, or null when nothing is due.
 *
 * A proverb is due when the user's latest reflection on it was exactly one
 * of REVIEW_INTERVALS days ago. When several are due, the one reflected on
 * longest ago comes back first, since it is the one most likely to have
 * faded. Proverbs already on screen today (`excludedIds`: today's proverb and
 * the scenario's) are never reviewed and never offered as distractors, so
 * the answer is never visible above the question.
 */
export function pickReview(
  entries: readonly JournalEntry[],
  sources: readonly ReviewSource[],
  today: DateKey,
  excludedIds: readonly string[],
): Review | null {
  const excluded = new Set(excludedIds);
  const byId = new Map(sources.map((s) => [s.proverbId, s]));
  const todayNumber = dayNumber(today);
  const due: { source: ReviewSource; split: CoupletSplit; entry: JournalEntry; daysAgo: number }[] = [];

  for (const [proverbId, entry] of latestEntries(entries)) {
    if (excluded.has(proverbId)) continue;
    const daysAgo = todayNumber - dayNumber(entryDay(entry));
    if (!REVIEW_INTERVALS.includes(daysAgo)) continue;
    const source = byId.get(proverbId);
    const split = source && splitCouplet(source.verses);
    if (source && split) due.push({ source, split, entry, daysAgo });
  }
  if (due.length === 0) return null;
  due.sort((a, b) => b.daysAgo - a.daysAgo || (a.source.proverbId < b.source.proverbId ? -1 : 1));
  const { source, split, entry, daysAgo } = due[0] as (typeof due)[number];

  const seed = hash(todayNumber ^ stringHash(source.proverbId));
  const distractors = pickDistractors(source, split.ending, sources, excluded, seed);
  if (distractors.length < 2) return null;

  const choices: ReviewChoice[] = [
    { proverbId: source.proverbId, reference: source.reference, ending: split.ending, correct: true },
    ...distractors.map((d) => ({ ...d, correct: false })),
  ];
  // Place the correct ending at a stable position for the day (0, 1 or 2).
  const at = seed % 3;
  [choices[0], choices[at]] = [choices[at] as ReviewChoice, choices[0] as ReviewChoice];

  return { proverbId: source.proverbId, reference: source.reference, opening: split.opening, choices, entry, daysAgo };
}

/**
 * Two endings from other proverbs that start with the same case and are of a
 * similar length, so neither capitalisation nor length gives the answer away.
 * Proverbs on screen today are left out.
 */
function pickDistractors(
  source: ReviewSource,
  ending: string,
  sources: readonly ReviewSource[],
  excluded: ReadonlySet<string>,
  seed: number,
): Omit<ReviewChoice, 'correct'>[] {
  const pool: Omit<ReviewChoice, 'correct'>[] = [];
  for (const s of sources) {
    if (s.proverbId === source.proverbId || excluded.has(s.proverbId)) continue;
    const split = splitCouplet(s.verses);
    if (!split || split.ending === ending) continue;
    pool.push({ proverbId: s.proverbId, reference: s.reference, ending: split.ending });
  }
  const upper = startsUpper(ending);
  const sameCase = pool.filter((p) => startsUpper(p.ending) === upper);
  const base = sameCase.length >= 2 ? sameCase : pool;
  const ratio = (e: string) => e.length / ending.length;
  const similar = base.filter((p) => ratio(p.ending) >= 0.6 && ratio(p.ending) <= 1.6);
  const from = similar.length >= 2 ? similar : base;
  if (from.length < 2) return [];
  const first = seed % from.length;
  // A second, different index: step by a seed-derived offset in 1..n-1.
  const second = (first + 1 + (hash(seed) % (from.length - 1))) % from.length;
  return [from[first], from[second]] as Omit<ReviewChoice, 'correct'>[];
}

/** "3 days ago", "1 week ago", "2 months ago", "1 year ago" for the review's intervals. */
export function reviewAgoLabel(daysAgo: number): string {
  if (daysAgo < 7) return `${daysAgo} days ago`;
  if (daysAgo < 30) return daysAgo === 7 ? '1 week ago' : `${Math.round(daysAgo / 7)} weeks ago`;
  if (daysAgo < 365) return daysAgo < 60 ? '1 month ago' : `${Math.round(daysAgo / 30)} months ago`;
  return '1 year ago';
}
