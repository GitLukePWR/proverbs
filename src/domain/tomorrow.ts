import { addDays } from './dates';
import { latestIntention } from './followThrough';
import type { DateKey, JournalEntry, ProverbStudy, TopicId } from './types';

/**
 * What tomorrow brings, for the end of today's session: the theme of
 * tomorrow's proverb (not the proverb itself, so tomorrow still has something
 * to open) and whether tomorrow will check in on the plan written today.
 * Derived from content and the journal alone; nothing new is stored.
 */
export interface TomorrowPreview {
  /** The theme to name for tomorrow's proverb. */
  topic: TopicId;
  /** True when the theme is one of the user's focus areas. */
  fromFocus: boolean;
  /** True when tomorrow's Reflect step will bring back today's Act answer. */
  planCheckIn: boolean;
}

/**
 * The topic to name for a study: the first of the user's focus areas (in the
 * order they chose them) that the study covers, otherwise its first topic.
 */
export function previewTopic(study: Pick<ProverbStudy, 'topics'>, focusTopics: readonly TopicId[]): { topic: TopicId; fromFocus: boolean } | null {
  const focused = focusTopics.find((t) => study.topics.includes(t));
  if (focused) return { topic: focused, fromFocus: true };
  const first = study.topics[0];
  return first ? { topic: first, fromFocus: false } : null;
}

/**
 * The preview for the day after `today`. `tomorrowStudy` is tomorrow's daily
 * proverb as the rotation picks it now. Returns null when there is nothing
 * honest to say (a study with no topics).
 */
export function tomorrowPreview(input: {
  today: DateKey;
  tomorrowStudy: Pick<ProverbStudy, 'topics'>;
  focusTopics: readonly TopicId[];
  entries: readonly JournalEntry[];
}): TomorrowPreview | null {
  const theme = previewTopic(input.tomorrowStudy, input.focusTopics);
  if (!theme) return null;
  // Use the same rule Today will use tomorrow, so the promise matches what appears.
  const intention = latestIntention(input.entries, addDays(input.today, 1));
  return { ...theme, planCheckIn: intention?.day === input.today };
}
