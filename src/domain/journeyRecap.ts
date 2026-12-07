import { entryDay, isEntryEmpty } from './journal';
import type { Journey } from './journeys';
import type { DateKey, JournalEntry, PromptKey } from './types';

/**
 * "In your own words": for each step of a journey, one line the user wrote
 * about that step's proverb. A journey ends in the user's own takeaways, not
 * a score (vision §5.1). Pure logic over the journal: nothing new is stored,
 * and nothing is inferred from the text.
 */

export type RecapPart = PromptKey | 'notes';

export interface StepReflection {
  /** The entry the line comes from, so the screen can link to it. */
  entryId: string;
  day: DateKey;
  part: RecapPart;
  text: string;
  /** How many non-empty entries the user has on this step's proverb. */
  entryCount: number;
}

/**
 * Act first: a journey is about practice, and the Act answer is what the user
 * planned to try. Then Reflect, Understand and free notes.
 */
export const RECAP_PART_ORDER: readonly RecapPart[] = ['act', 'reflect', 'understand', 'notes'];

function firstAnswer(entry: JournalEntry): { part: RecapPart; text: string } | null {
  for (const part of RECAP_PART_ORDER) {
    const text = (part === 'notes' ? entry.notes : entry.answers[part]).trim();
    if (text) return { part, text };
  }
  return null;
}

/** Latest day first, then latest edit, so a revisited proverb shows the newest thinking. */
function latestFirst(a: JournalEntry, b: JournalEntry): number {
  const da = entryDay(a);
  const db = entryDay(b);
  if (da !== db) return da < db ? 1 : -1;
  if (a.updatedAt !== b.updatedAt) return a.updatedAt < b.updatedAt ? 1 : -1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * One entry per step, in step order: the user's latest non-empty entry on
 * that proverb, or null for a step not yet reflected on. A step therefore
 * has a line exactly when `journeyProgress` marks it done.
 */
export function journeyReflections(journey: Journey, entries: readonly JournalEntry[]): (StepReflection | null)[] {
  const byProverb = new Map<string, JournalEntry[]>();
  const stepIds = new Set(journey.steps.map((s) => s.proverbId));
  for (const e of entries) {
    if (!stepIds.has(e.proverbId) || isEntryEmpty(e)) continue;
    const list = byProverb.get(e.proverbId);
    if (list) list.push(e);
    else byProverb.set(e.proverbId, [e]);
  }

  return journey.steps.map((step) => {
    const list = byProverb.get(step.proverbId);
    if (!list) return null;
    const entry = [...list].sort(latestFirst)[0] as JournalEntry;
    const answer = firstAnswer(entry);
    if (!answer) return null;
    return { entryId: entry.id, day: entryDay(entry), ...answer, entryCount: list.length };
  });
}
