import type { TopicId } from './types';

export interface RelatedCandidate {
  id: string;
  topics: readonly TopicId[];
}

export interface RelatedProverb {
  id: string;
  /** Topics it shares with the proverb on screen, in that proverb's order. */
  sharedTopics: TopicId[];
  /** Its gist says nearly the same thing: a good one to compare with. */
  similarMeaning: boolean;
}

/** A small, stable string hash (FNV-1a), so ties break the same way on every device. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Proverbs to read next, for a study page. Pure and deterministic: the same
 * library always gives the same answer.
 *
 * Shared topics come first (more shared topics rank higher), then proverbs
 * whose gist is close (`similar`), which make good "compare with" reading,
 * then proverbs that share this one's first topic, its main subject (studies
 * list topics most central first), so a tie goes to the closer theme.
 * A proverb with neither is never suggested, so a short list is better than
 * an unrelated one. Remaining ties break on a hash of the pair, so different
 * pages suggest different proverbs rather than always the earliest ones.
 */
export function relatedProverbs(
  id: string,
  library: readonly RelatedCandidate[],
  similar: readonly string[],
  count = 3,
): RelatedProverb[] {
  const self = library.find((s) => s.id === id);
  if (!self || count <= 0) return [];
  const similarSet = new Set(similar);
  const main = self.topics[0];

  return library
    .filter((s) => s.id !== id)
    .map((s) => ({
      id: s.id,
      sharedTopics: self.topics.filter((t) => s.topics.includes(t)),
      similarMeaning: similarSet.has(s.id),
      sharesMain: main !== undefined && s.topics.includes(main),
      tie: hash(`${id}|${s.id}`),
    }))
    .filter((c) => c.sharedTopics.length > 0 || c.similarMeaning)
    .sort(
      (a, b) =>
        b.sharedTopics.length - a.sharedTopics.length ||
        Number(b.similarMeaning) - Number(a.similarMeaning) ||
        Number(b.sharesMain) - Number(a.sharesMain) ||
        a.tie - b.tie ||
        (a.id < b.id ? -1 : 1),
    )
    .slice(0, count)
    .map(({ id: relatedId, sharedTopics, similarMeaning }) => ({ id: relatedId, sharedTopics, similarMeaning }));
}
