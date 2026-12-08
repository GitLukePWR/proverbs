import { describe, expect, it } from 'vitest';
import { editionProblems } from '../domain/daily';
import { LIBRARY_EDITIONS, STUDY_IDS } from './library';

/**
 * Editions already merged. Changing or removing one would change the daily
 * proverb for dates already shown, so this list only ever grows: add each
 * new edition here in the same change that adds it to LIBRARY_EDITIONS.
 */
const MERGED_EDITIONS = [
  { size: 55, from: '1970-01-01' },
  { size: 63, from: '2026-12-08' },
  { size: 83, from: '2026-12-14' },
  { size: 108, from: '2026-12-21' },
];

describe('library editions', () => {
  it('put every study in the daily rotation, growing in order', () => {
    // If this fails after adding studies, append an edition to LIBRARY_EDITIONS in library.ts.
    expect(editionProblems(LIBRARY_EDITIONS, STUDY_IDS.length)).toEqual([]);
  });

  it('never change or remove a merged edition', () => {
    expect(LIBRARY_EDITIONS.slice(0, MERGED_EDITIONS.length)).toEqual(MERGED_EDITIONS);
  });
});
