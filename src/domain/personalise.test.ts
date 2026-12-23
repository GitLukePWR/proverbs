import { describe, expect, it } from 'vitest';
import { STUDIES } from '../content/studies';
import { STUDY_IDS } from '../content/library';
import { TOPICS } from '../content/topics';
import { FIRST_EDITION_FROM, selectDailyId, type LibraryEdition } from './daily';
import { addDays } from './dates';
import { focusPool, isDailyTime, MAX_FOCUS_TOPICS, MIN_FOCUS_POOL, selectPersonalDailyId, toggleFocusTopic } from './personalise';
import type { TopicId } from './types';

const days = (start: string, n: number) => Array.from({ length: n }, (_, i) => addDays(start, i));

/** How many days a proverb rests before it can come back: longer from 1 January 2027. Written out here, so moving that date fails. */
const restOn = (day: string) => (day < '2027-01-01' ? 3 : 21);

/** The whole library as one edition, for the tests that are not about its growth. */
const whole: readonly LibraryEdition[] = [{ size: STUDY_IDS.length, from: FIRST_EDITION_FROM }];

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
  /** A later edition of the library, with studies that do not exist yet. */
  const extras = Array.from({ length: 8 }, (_, i) => `new-${i}`);
  const grown = [...STUDY_IDS, ...extras];

  it('is exactly the standard selection with no focus or a tiny pool', () => {
    for (const d of [...days('2026-01-01', 200), ...days('2027-01-01', 400)]) {
      expect(selectPersonalDailyId(STUDY_IDS, [], d, whole)).toBe(selectDailyId(STUDY_IDS, d));
      expect(selectPersonalDailyId(STUDY_IDS, STUDY_IDS.slice(0, MIN_FOCUS_POOL - 1), d, whole)).toBe(selectDailyId(STUDY_IDS, d));
    }
  });

  it('is deterministic and only picks from the library', () => {
    const pool = focusPool(STUDIES, ['money']);
    for (const d of days('2026-01-01', 100)) {
      const pick = selectPersonalDailyId(STUDY_IDS, pool, d, whole);
      expect(selectPersonalDailyId(STUDY_IDS, pool, d, whole)).toBe(pick);
      expect(STUDY_IDS).toContain(pick);
    }
  });

  it('never repeats a proverb within three days (three weeks from 2027), for several focus choices over years', () => {
    const dates = days('2024-01-01', 1500);
    for (const focus of focusSets) {
      const pool = focusPool(STUDIES, focus);
      const picks = dates.map((d) => selectPersonalDailyId(STUDY_IDS, pool, d, whole));
      for (let i = 1; i < picks.length; i++) {
        expect(picks.slice(Math.max(0, i - restOn(dates[i]!)), i), `${focus.join('+')} day ${i}`).not.toContain(picks[i]);
      }
    }
  });

  it('gives a day the same proverb whichever day is asked for first', () => {
    const dates = days('2026-12-20', 60);
    for (const focus of focusSets) {
      // A new array for the pool each time, so nothing worked out for one order is reused by the other.
      const [forwards, backwards] = [focusPool(STUDIES, focus), focusPool(STUDIES, focus)];
      const inOrder = dates.map((d) => selectPersonalDailyId(STUDY_IDS, forwards, d, whole));
      const reversed = [...dates].reverse().map((d) => selectPersonalDailyId(STUDY_IDS, backwards, d, whole));
      expect(reversed.reverse(), focus.join('+')).toEqual(inOrder);
    }
  });

  it('leans toward the focus areas without shutting out the rest of the library', () => {
    for (const focus of focusSets) {
      const pool = new Set(focusPool(STUDIES, focus));
      const ids = [...pool];
      for (const start of ['2026-01-01', '2027-01-01']) {
        const picks = days(start, 360).map((d) => selectPersonalDailyId(STUDY_IDS, ids, d, whole));
        const share = picks.filter((id) => pool.has(id)).length / picks.length;
        expect(share, focus.join('+')).toBeGreaterThan(0.6);
        expect(picks.some((id) => !pool.has(id)), focus.join('+')).toBe(true);
        // Every focus study comes up within a year.
        for (const id of pool) expect(picks, `${focus.join('+')} ${id}`).toContain(id);
      }
    }
  });

  it('keeps every date before a new edition, then brings the new studies in without repeats', () => {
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
            expect(selectPersonalDailyId(grown, grownPool, d, editions), `${focus.join('+')} ${d}`).toBe(selectPersonalDailyId(STUDY_IDS, pool, d, whole));
          }
          const dates = days(addDays(from, -30), 400);
          const picks = dates.map((d) => selectPersonalDailyId(grown, grownPool, d, editions));
          for (let i = 1; i < picks.length; i++) {
            expect(picks.slice(Math.max(0, i - restOn(dates[i]!)), i), `${focus.join('+')} ${from} day ${i}`).not.toContain(picks[i]);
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

  it('starts using an area once new studies make it big enough, without repeating the days before', () => {
    const from = '2027-07-01';
    const editions: LibraryEdition[] = [
      { size: STUDY_IDS.length, from: FIRST_EDITION_FROM },
      { size: grown.length, from },
    ];
    const pool = [...STUDY_IDS.slice(3, 3 + MIN_FOCUS_POOL - 1), ...extras];
    const dates = days(addDays(from, -30), 90);
    const picks = dates.map((d) => selectPersonalDailyId(grown, pool, d, editions));
    // Too small until then, so those days are the standard selection.
    expect(picks.slice(0, 30)).toEqual(dates.slice(0, 30).map((d) => selectDailyId(STUDY_IDS, d)));
    for (let i = 30; i < picks.length; i++) expect(picks.slice(i - 21, i), dates[i]).not.toContain(picks[i]);
    for (const id of extras) expect(picks, id).toContain(id);
  });
});
