import { isEntryEmpty } from './journal';
import type { JournalEntry, TopicId } from './types';

/**
 * A journey is a short, ordered path through existing studies on one theme.
 * Every step is a study the user can read and reflect on in any order; the
 * order is a suggestion that builds the idea step by step.
 */
export interface JourneyStep {
  /** Stable ID of the study (see content/studies.ts). */
  proverbId: string;
  /** A short angle on the step, e.g. "Listen before you answer". Original Wize wording. */
  title: string;
}

export interface Journey {
  /** Stable identifier, e.g. `jr-words`. Never rename or reuse once shipped. */
  id: string;
  title: string;
  topic: TopicId;
  /** One sentence: what this journey is about. */
  summary: string;
  /** What the user should take away by the end. Honest, not a promise. */
  outcome: string;
  steps: JourneyStep[];
}

export interface JourneyProgress {
  /** One flag per step, in order: true once the user has reflected on that study. */
  done: boolean[];
  doneCount: number;
  /** Index of the first step not yet reflected on, or null when every step is done. */
  nextIndex: number | null;
  complete: boolean;
}

/**
 * Proverbs the user has written something about, from any day or screen.
 * Progress is derived from the journal, so there is no separate state to
 * store, back up or keep in sync, and deleting an entry is reflected at once.
 */
export function reflectedProverbIds(entries: readonly JournalEntry[]): Set<string> {
  const ids = new Set<string>();
  for (const e of entries) if (!isEntryEmpty(e)) ids.add(e.proverbId);
  return ids;
}

export function journeyProgress(journey: Journey, reflected: ReadonlySet<string>): JourneyProgress {
  const done = journey.steps.map((s) => reflected.has(s.proverbId));
  const doneCount = done.filter(Boolean).length;
  const next = done.indexOf(false);
  return { done, doneCount, nextIndex: next === -1 ? null : next, complete: next === -1 };
}

/** Where a study sits in a journey (1-based), or null if it is not a step. */
export function stepPosition(journey: Journey, proverbId: string): { step: number; total: number } | null {
  const index = journey.steps.findIndex((s) => s.proverbId === proverbId);
  return index === -1 ? null : { step: index + 1, total: journey.steps.length };
}

/** App route for a step, carrying the journey so the study can show where it sits. */
export const journeyStepPath = (journeyId: string, proverbId: string): string =>
  `/proverb/${proverbId}?journey=${journeyId}`;

/**
 * The journey the user is part-way through, or null: some steps reflected
 * on, some still open. With several, the one reflected in most recently.
 */
export function journeyInProgress(journeys: readonly Journey[], entries: readonly JournalEntry[]): { journey: Journey; progress: JourneyProgress } | null {
  const reflected = reflectedProverbIds(entries);
  const open = journeys.map((journey) => ({ journey, progress: journeyProgress(journey, reflected) })).filter((j) => !j.progress.complete);
  // Most recent reflection on any of its steps; ties keep list order.
  const lastActivity = new Map<string, string>();
  for (const e of entries) {
    if (isEntryEmpty(e)) continue;
    const prev = lastActivity.get(e.proverbId);
    if (!prev || e.updatedAt > prev) lastActivity.set(e.proverbId, e.updatedAt);
  }
  let best: { journey: Journey; progress: JourneyProgress } | null = null;
  let bestAt = '';
  for (const j of open) {
    if (j.progress.doneCount === 0) continue;
    const at = j.journey.steps.reduce((max, s) => {
      const t = lastActivity.get(s.proverbId) ?? '';
      return t > max ? t : max;
    }, '');
    if (!best || at > bestAt) {
      best = j;
      bestAt = at;
    }
  }
  return best;
}

/**
 * Which journey to offer at the end of a daily session, so finishing the day
 * points somewhere meaningful rather than just "come back tomorrow".
 *
 * - `here`: today's proverb is a step of a journey (an unfinished one first).
 * - `continue`: the unfinished journey the user reflected in most recently.
 * - `suggest`: nothing started yet: the first journey on one of the user's
 *   focus areas, in the order they chose them, or else the first in the list.
 *   Only from the second day of reflecting, so a first finished day stays a
 *   simple, uncluttered moment.
 * - null when every journey is complete.
 *
 * Pure and derived from the journal, like progress: nothing is stored.
 */
export type JourneyNudge =
  | { kind: 'here'; journey: Journey; progress: JourneyProgress; step: number }
  | { kind: 'continue'; journey: Journey; progress: JourneyProgress }
  | { kind: 'suggest'; journey: Journey; progress: JourneyProgress };

export function journeyNudge(
  journeys: readonly Journey[],
  entries: readonly JournalEntry[],
  proverbId: string,
  focusTopics: readonly TopicId[],
): JourneyNudge | null {
  const reflected = reflectedProverbIds(entries);
  const all = journeys.map((journey) => ({ journey, progress: journeyProgress(journey, reflected) }));

  const containing = all.filter((j) => stepPosition(j.journey, proverbId) !== null);
  const here = containing.find((j) => !j.progress.complete) ?? containing[0];
  if (here) return { kind: 'here', ...here, step: stepPosition(here.journey, proverbId)!.step };

  const open = all.filter((j) => !j.progress.complete);
  if (open.length === 0) return null;

  const best = journeyInProgress(journeys, entries);
  if (best) return { kind: 'continue', ...best };

  const daysReflected = new Set(entries.filter((e) => !isEntryEmpty(e)).map((e) => e.writtenOn));
  if (daysReflected.size < 2) return null;
  for (const topic of focusTopics) {
    const match = open.find((j) => j.journey.topic === topic);
    if (match) return { kind: 'suggest', ...match };
  }
  return { kind: 'suggest', ...open[0]! };
}
