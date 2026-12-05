import { describe, expect, it } from 'vitest';
import { STUDY_IDS, getDailyProverbId } from '../content/library';
import {
  cycleOrder,
  editionProblems,
  FIRST_EDITION_FROM,
  librarySegments,
  selectDailyId,
  selectFromRotation,
  type LibraryEdition,
} from './daily';
import { addDays, dayNumber } from './dates';

const ids = Array.from({ length: 30 }, (_, i) => `p${i}`);
const days = (start: string, n: number) => Array.from({ length: n }, (_, i) => addDays(start, i));

describe('daily selection', () => {
  it('is deterministic for a given date', () => {
    expect(selectDailyId(ids, '2026-11-01')).toBe(selectDailyId(ids, '2026-11-01'));
    expect(getDailyProverbId('2026-11-01')).toBe(getDailyProverbId('2026-11-01'));
  });

  it('changes with the date', () => {
    expect(selectDailyId(ids, '2026-11-01')).not.toBe(selectDailyId(ids, '2026-11-02'));
  });

  it('shows every proverb exactly once per cycle', () => {
    const cycleStart = Math.ceil(dayNumber('2026-01-01') / ids.length) * ids.length;
    const start = addDays('1970-01-01', cycleStart);
    const seen = Array.from({ length: ids.length }, (_, i) => selectDailyId(ids, addDays(start, i)));
    expect(new Set(seen).size).toBe(ids.length);
  });

  it('never shows the same proverb on two consecutive days, including across cycles', () => {
    let prev = selectDailyId(ids, '2020-01-01');
    for (let i = 1; i < 3000; i++) {
      const next = selectDailyId(ids, addDays('2020-01-01', i));
      expect(next).not.toBe(prev);
      prev = next;
    }
  });

  it('orders cycles differently', () => {
    expect(cycleOrder(ids, 10)).not.toEqual(cycleOrder(ids, 11));
  });

  it('only selects from the library', () => {
    for (let i = 0; i < 400; i++) expect(STUDY_IDS).toContain(getDailyProverbId(addDays('2026-01-01', i)));
  });

  it('handles tiny collections and rejects empty ones', () => {
    expect(selectDailyId(['only'], '2026-11-01')).toBe('only');
    expect(() => selectDailyId([], '2026-11-01')).toThrow();
  });
});

describe('library editions', () => {
  const small = Array.from({ length: 10 }, (_, i) => `p${i}`);
  const grown = [...small, 'n0', 'n1', 'n2'];
  const before: LibraryEdition[] = [{ size: 10, from: FIRST_EDITION_FROM }];
  const pick = (ids: readonly string[], editions: readonly LibraryEdition[], date: string) => selectFromRotation(librarySegments(ids, editions), date);
  const at = (ids: readonly string[], editions: readonly LibraryEdition[], day: number) => pick(ids, editions, addDays('1970-01-01', day));

  it('keeps the first edition identical to the plain rotation', () => {
    for (const d of days('2020-01-01', 500)) expect(pick(small, before, d)).toBe(selectDailyId(small, d));
  });

  it('leaves studies beyond the last edition out of the rotation', () => {
    for (const d of days('2026-01-01', 400)) expect(pick(grown, before, d)).toBe(selectDailyId(small, d));
  });

  // Try the change on every position of the cycle in progress.
  const froms = Array.from({ length: 10 }, (_, i) => 20_790 + i);

  it('never changes a date before the new edition, and brings the new studies in on its date', () => {
    for (const from of froms) {
      const editions = [...before, { size: 13, from: addDays('1970-01-01', from) }];
      for (let day = from - 300; day < from; day++) expect(at(grown, editions, day)).toBe(selectDailyId(small, addDays('1970-01-01', day)));
      // The rest of the cycle in progress plus the 3 new studies, then full cycles of 13.
      const shown = Array.from({ length: 10 }, (_, i) => at(grown, editions, from - 10 + i));
      const cycleStart = Math.floor(from / 10) * 10;
      const remaining = 10 - (from - cycleStart);
      const transition = Array.from({ length: remaining + 3 }, (_, i) => at(grown, editions, from + i));
      expect(transition).toEqual(expect.arrayContaining(['n0', 'n1', 'n2']));
      const sinceCycleStart = Array.from({ length: from - cycleStart }, (_, i) => at(grown, editions, cycleStart + i));
      expect(new Set([...sinceCycleStart, ...transition])).toEqual(new Set(grown));
      expect(new Set(transition).size).toBe(transition.length);
      expect(shown.length).toBe(10);
      for (let c = 0; c < 4; c++) {
        const first = from + transition.length + c * 13;
        const cycle = Array.from({ length: 13 }, (_, i) => at(grown, editions, first + i));
        expect(new Set(cycle)).toEqual(new Set(grown));
      }
    }
  });

  it('never shows the same proverb on consecutive days across editions', () => {
    for (const from of froms) {
      const editions = [...before, { size: 13, from: addDays('1970-01-01', from) }, { size: 15, from: addDays('1970-01-01', from + 6) }];
      const ids = [...grown, 'm0', 'm1'];
      let prev = at(ids, editions, from - 100);
      for (let day = from - 99; day < from + 300; day++) {
        const next = at(ids, editions, day);
        expect(next, `from ${from}, day ${day}`).not.toBe(prev);
        prev = next;
      }
      // Every study comes up after the last edition.
      const later = Array.from({ length: 40 }, (_, i) => at(ids, editions, from + 6 + i));
      expect(new Set(later)).toEqual(new Set(ids));
    }
  });

  it('keeps every cycle complete when a new edition starts during a transition', () => {
    const ids = [...grown, 'm0', 'm1'];
    for (const from of froms) {
      const cycleStart = Math.floor(from / 10) * 10;
      const transitionLength = 10 - (from - cycleStart) + 3;
      for (let gap = 1; gap < transitionLength; gap++) {
        const editions = [...before, { size: 13, from: addDays('1970-01-01', from) }, { size: 15, from: addDays('1970-01-01', from + gap) }];
        const seq = Array.from({ length: 15 * 6 }, (_, i) => at(ids, editions, cycleStart + i));
        // From the cycle start before the change: no repeat until all 15 have been shown.
        const firstRepeat = seq.findIndex((id, i) => seq.indexOf(id) < i);
        expect(new Set(seq.slice(0, firstRepeat)), `from ${from}, gap ${gap}`).toEqual(new Set(ids));
        // Then complete cycles of 15.
        for (let c = 0; c < 3; c++) expect(new Set(seq.slice(firstRepeat + c * 15, firstRepeat + (c + 1) * 15))).toEqual(new Set(ids));
      }
    }
  });

  it('reports problems with the edition list', () => {
    const after: LibraryEdition[] = [...before, { size: 13, from: '2026-12-07' }];
    expect(editionProblems(after, 13)).toEqual([]);
    expect(editionProblems(before, 13)).toEqual([expect.stringContaining('3 studies are not in the daily rotation')]);
    expect(editionProblems([], 5)).toHaveLength(1);
    expect(editionProblems([{ size: 10, from: '2026-01-01' }], 10)).toHaveLength(1);
    expect(editionProblems([...before, { size: 10, from: '2026-12-07' }], 10)).toHaveLength(1);
    expect(editionProblems([...before, { size: 12, from: '2026-02-30' }], 12)).toHaveLength(1);
    expect(editionProblems([...after, { size: 14, from: '2026-12-07' }], 14)).toHaveLength(1);
    expect(editionProblems(after, 12)).toHaveLength(1);
  });
});
