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
