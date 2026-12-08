import { describe, expect, it } from 'vitest';
import { relatedProverbs, type RelatedCandidate } from './related';
import type { TopicId } from './types';

const study = (id: string, ...topics: string[]): RelatedCandidate => ({ id, topics: topics as TopicId[] });

const LIBRARY: RelatedCandidate[] = [
  study('a', 'speech', 'anger'),
  study('b', 'speech', 'anger'),
  study('c', 'speech'),
  study('d', 'anger'),
  study('e', 'money'),
  study('f', 'work'),
  study('g', 'speech', 'anger', 'work'),
];

describe('relatedProverbs', () => {
  it('ranks by the number of shared topics first', () => {
    const ids = relatedProverbs('a', LIBRARY, [], 6).map((r) => r.id);
    // b and g share two topics; c and d share one.
    expect(ids.slice(0, 2).sort()).toEqual(['b', 'g']);
    expect(ids.slice(2).sort()).toEqual(['c', 'd']);
  });

  it('then prefers a proverb with a similar gist among equals', () => {
    const ids = relatedProverbs('a', LIBRARY, ['d'], 6).map((r) => r.id);
    expect(ids.indexOf('d')).toBe(2);
    expect(ids.indexOf('c')).toBe(3);
  });

  it('then prefers one sharing the main (first) topic', () => {
    // c shares 'speech', a's main topic; d shares only 'anger'.
    const ids = relatedProverbs('a', LIBRARY, [], 6).map((r) => r.id);
    expect(ids.slice(2)).toEqual(['c', 'd']);
  });

  it('includes a similar gist that shares no topic, after every shared-topic one', () => {
    const out = relatedProverbs('a', LIBRARY, ['e'], 6);
    expect(out.map((r) => r.id).at(-1)).toBe('e');
    expect(out.find((r) => r.id === 'e')).toEqual({ id: 'e', sharedTopics: [], similarMeaning: true });
  });

  it('never suggests an unrelated proverb or the proverb itself', () => {
    const ids = relatedProverbs('a', LIBRARY, [], 10).map((r) => r.id);
    expect(ids).not.toContain('a');
    expect(ids).not.toContain('e');
    expect(ids).not.toContain('f');
  });

  it('returns three by default, with the shared topics in the original order', () => {
    const out = relatedProverbs('a', LIBRARY, []);
    expect(out).toHaveLength(3);
    expect(out.find((r) => r.id === 'g')?.sharedTopics).toEqual(['speech', 'anger']);
  });

  it('is deterministic and independent of library order', () => {
    const once = relatedProverbs('a', LIBRARY, ['d']);
    expect(relatedProverbs('a', LIBRARY, ['d'])).toEqual(once);
    expect(relatedProverbs('a', [...LIBRARY].reverse(), ['d'])).toEqual(once);
  });

  it('gives nothing for an unknown proverb or a count of zero', () => {
    expect(relatedProverbs('zzz', LIBRARY, [])).toEqual([]);
    expect(relatedProverbs('a', LIBRARY, [], 0)).toEqual([]);
  });

  it('returns fewer than asked when only a few are related', () => {
    expect(relatedProverbs('f', LIBRARY, []).map((r) => r.id)).toEqual(['g']);
  });
});
