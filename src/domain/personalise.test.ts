import { describe, expect, it } from 'vitest';
import { STUDIES } from '../content/studies';
import { STUDY_IDS } from '../content/library';
import { TOPICS } from '../content/topics';
import { FIRST_EDITION_FROM, selectDailyId, type LibraryEdition } from './daily';
import { addDays } from './dates';
import { focusPool, isDailyTime, MAX_FOCUS_TOPICS, MIN_FOCUS_POOL, selectPersonalDailyId, toggleFocusTopic } from './personalise';
import type { TopicId } from './types';

const days = (start: string, n: number) => Array.from({ length: n }, (_, i) => addDays(start, i));

describe('focus topics', () => {
  it('adds and removes topics, keeping at most three', () => {
    let focus: TopicId[] = [];
    focus = toggleFocusTopic(focus, 'work');
    focus = toggleFocusTopic(focus, 'money');
    focus = toggleFocusTopic(focus, 'speech');
    expect(focus).toEqual(['work', 'money', 'speech']);
    focus = toggleFocusTopic(focus, 'emotions');
    expect(focus).toHaveLength(MAX_FOCUS_TOPICS);
    expect(focus).toEqual(['money', 'speech', 'emotions']);
    expect(toggleFocusTopic(focus, 'speech')).toEqual(['money', 'emotions']);
  });

  it('builds the focus pool from the library in order', () => {
    const pool = focusPool(STUDIES, ['money']);
    expect(pool.length).toBeGreaterThanOrEqual(MIN_FOCUS_POOL);
    for (const id of pool) expect(STUDIES.find((s) => s.id === id)?.topics).toContain('money');
    expect(pool).toEqual(STUDY_IDS.filter((id) => pool.includes(id)));
    expect(focusPool(STUDIES, [])).toEqual([]);
  });

  it('gives every topic enough studies to personalise on its own', () => {
    for (const t of TOPICS) expect(focusPool(STUDIES, [t.id]).length, t.id).toBeGreaterThanOrEqual(MIN_FOCUS_POOL);
  });

  it('recognises daily times', () => {
    expect(isDailyTime('quick')).toBe(true);
    expect(isDailyTime(2)).toBe(false);
  });
});

describe('personalised daily selection', () => {
  const focusSets: TopicId[][] = [['money'], ['speech', 'relationships'], ['work', 'integrity', 'emotions'], ['justice']];

  it('is exactly the standard selection with no focus or a tiny pool', () => {
    for (const d of days('2026-01-01', 200)) {
      expect(selectPersonalDailyId(STUDY_IDS, [], d)).toBe(selectDailyId(STUDY_IDS, d));
      expect(selectPersonalDailyId(STUDY_IDS, STUDY_IDS.slice(0, MIN_FOCUS_POOL - 1), d)).toBe(selectDailyId(STUDY_IDS, d));
    }
  });

  it('is deterministic and only picks from the library', () => {
    const pool = focusPool(STUDIES, ['money']);
    for (const d of days('2026-01-01', 100)) {
      const pick = selectPersonalDailyId(STUDY_IDS, pool, d);
      expect(selectPersonalDailyId(STUDY_IDS, pool, d)).toBe(pick);
      expect(STUDY_IDS).toContain(pick);
    }
  });

  it('never repeats a proverb within three days, for several focus choices over years', () => {
    for (const focus of focusSets) {
      const pool = focusPool(STUDIES, focus);
      const picks = days('2024-01-01', 1500).map((d) => selectPersonalDailyId(STUDY_IDS, pool, d));
      for (let i = 1; i < picks.length; i++) {
        expect(picks.slice(Math.max(0, i - 3), i), `${focus.join('+')} day ${i}`).not.toContain(picks[i]);
      }
    }
  });

  it('leans toward the focus areas without shutting out the rest of the library', () => {
    for (const focus of focusSets) {
      const pool = new Set(focusPool(STUDIES, focus));
      const picks = days('2026-01-01', 360).map((d) => selectPersonalDailyId(STUDY_IDS, [...pool], d));
      const share = picks.filter((id) => pool.has(id)).length / picks.length;
      expect(share, focus.join('+')).toBeGreaterThan(0.6);
      expect(picks.some((id) => !pool.has(id)), focus.join('+')).toBe(true);
      // Every focus study comes up within a year.
      for (const id of pool) expect(picks, `${focus.join('+')} ${id}`).toContain(id);
    }
  });

  it('keeps every date before a new edition, then brings the new studies in without repeats', () => {
    const extras = Array.from({ length: 8 }, (_, i) => `new-${i}`);
    const grown = [...STUDY_IDS, ...extras];
    for (const from of ['2027-01-10', '2027-01-29']) {
      const editions: LibraryEdition[] = [
        { size: STUDY_IDS.length, from: FIRST_EDITION_FROM },
        { size: grown.length, from },
      ];
      for (const focus of focusSets) {
        const pool = focusPool(STUDIES, focus);
        // New studies in the focus pool, or none (the pool keeps its size).
        for (const grownPool of [[...pool, ...extras.slice(0, 4)], pool]) {
          for (const d of days(addDays(from, -60), 60)) {
            expect(selectPersonalDailyId(grown, grownPool, d, editions), `${focus.join('+')} ${d}`).toBe(selectPersonalDailyId(STUDY_IDS, pool, d));
          }
          const picks = days(addDays(from, -30), 400).map((d) => selectPersonalDailyId(grown, grownPool, d, editions));
          for (let i = 1; i < picks.length; i++) {
            expect(picks.slice(Math.max(0, i - 3), i), `${focus.join('+')} ${from} day ${i}`).not.toContain(picks[i]);
          }
          // New focus studies come up within the year (other new studies are covered with no focus below).
          for (const id of grownPool.filter((id) => extras.includes(id))) expect(picks.slice(30), id).toContain(id);
          expect(picks.slice(0, 30).some((id) => extras.includes(id))).toBe(false);
        }
      }
      // New studies join the unshown rest of the current cycle, so each comes up within one cycle of the grown library.
      const plain = days(from, grown.length).map((d) => selectPersonalDailyId(grown, [], d, editions));
      for (const id of extras) expect(plain, id).toContain(id);
    }
  });
});
