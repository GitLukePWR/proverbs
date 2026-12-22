import type { Journey } from '../domain/journeys';
import type { Scenario, TopicId } from '../domain/types';
import { getJourney, JOURNEYS } from './journeys';
import { listScenarios, getScenario } from './scenarioLibrary';

/** Shown for "a bit of everything", or when nothing was chosen. */
const EVERYONE = 'sc-unfair-criticism';

/** The proverb shown on its own where no situation covers the topic (Trust in God). */
export const TASTE_PROVERB_ID = 'prov-3-5-6';

/**
 * The situation to try in onboarding: written for the first topic chosen,
 * or else touching it. Null when no situation covers that topic yet.
 */
export function situationFor(topics: readonly TopicId[]): Scenario | null {
  const topic = topics[0];
  if (topic === undefined) return getScenario(EVERYONE) ?? null;
  const all = listScenarios();
  return all.find((s) => s.topics[0] === topic) ?? all.find((s) => s.topics.includes(topic)) ?? null;
}

/** Topics with no journey of their own, and the one that sits closest. */
const NEAREST_JOURNEY: Partial<Record<TopicId, string>> = { wisdom: 'jr-decisions', discipline: 'jr-anger' };

/** The journey to suggest for the first topic chosen, or the first journey for everyone else. */
export function journeyFor(topics: readonly TopicId[]): Journey {
  const topic = topics[0];
  const own = topic && JOURNEYS.find((j) => j.topic === topic);
  const near = topic && NEAREST_JOURNEY[topic];
  return own || (near && getJourney(near)) || JOURNEYS[0]!;
}
