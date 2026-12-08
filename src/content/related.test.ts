import { describe, expect, it } from 'vitest';
import { confusableWith } from './confusableGists';
import { getRelatedProverbs, STUDY_IDS } from './library';
import { STUDIES } from './studies';

describe('getRelatedProverbs (the real library)', () => {
  it('offers three related proverbs on every study page', () => {
    for (const id of STUDY_IDS) {
      const related = getRelatedProverbs(id);
      expect(related, id).toHaveLength(3);
      expect(new Set(related.map((r) => r.id)).size, id).toBe(3);
      for (const r of related) {
        expect(r.id, id).not.toBe(id);
        expect(r.proverb.id).toBe(r.id);
        expect(r.sharedTopics.length > 0 || r.similarMeaning, `${id} → ${r.id}`).toBe(true);
      }
    }
  });

  it('marks a close gist as similar in meaning', () => {
    // Proverbs 15:1 and 12:18 sit in the same confusable group.
    expect(confusableWith('prov-15-1')).toContain('prov-12-18');
    const related = getRelatedProverbs('prov-15-1', undefined, STUDIES.length);
    expect(related.find((r) => r.id === 'prov-12-18')?.similarMeaning).toBe(true);
  });

  it('gives nothing for an unknown study', () => {
    expect(getRelatedProverbs('no-such-study')).toEqual([]);
  });
});
