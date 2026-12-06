import { describe, expect, it } from 'vitest';
import { reviewSources } from '../content/reviewSources';
import { addDays } from './dates';
import { pickReview, REVIEW_INTERVALS, reviewAgoLabel, splitCouplet } from './review';
import type { JournalEntry } from './types';

let seq = 0;
function entry(proverbId: string, day: string, answers: Partial<JournalEntry['answers']> = { reflect: 'At work.' }, extra: Partial<JournalEntry> = {}): JournalEntry {
  seq += 1;
  return {
    id: `e${String(seq).padStart(3, '0')}`,
    proverbId,
    proverbReference: proverbId,
    snapshot: { text: '…', translationId: 'web', prompts: { understand: 'U', reflect: 'R', act: 'A' } },
    dailyDate: day,
    writtenOn: day,
    createdAt: `${day}T08:00:00.000Z`,
    updatedAt: `${day}T08:00:00.000Z`,
    answers: { understand: '', reflect: '', act: '', ...answers },
    notes: '',
    ...extra,
  };
}

const TODAY = '2026-12-06';
const SOURCES = reviewSources('web');
const TODAY_ID = 'prov-3-5-6';

describe('splitCouplet', () => {
  it('splits a two-line proverb between its lines', () => {
    expect(splitCouplet(['A gentle answer turns away wrath, but a harsh word stirs up anger.'])).toEqual({
      opening: 'A gentle answer turns away wrath,',
      ending: 'but a harsh word stirs up anger.',
    });
  });

  it('prefers a strong break to a comma near the middle', () => {
    expect(splitCouplet(['Death and life are in the power of the tongue; those who love it will eat its fruit.'])?.ending).toBe(
      'those who love it will eat its fruit.',
    );
  });

  it('splits a passage between verses, never inside one', () => {
    const verses = ['Trust in Yahweh with all your heart, and don’t lean on your own understanding.', 'In all your ways acknowledge him, and he will make your paths straight.'];
    expect(splitCouplet(verses)).toEqual({ opening: verses[0], ending: verses[1] });
  });

  it('returns null for a saying with no pause or an ending too long to read as an option', () => {
    expect(splitCouplet(['A word fitly spoken is like apples of gold in settings of silver.'])).toBeNull();
    expect(splitCouplet(['Short one.', 'x'.repeat(200)])).toBeNull();
    expect(splitCouplet([])).toBeNull();
  });

  it('keeps every word of the Scripture text across the two halves', () => {
    for (const s of SOURCES) {
      const split = splitCouplet(s.verses);
      if (split) expect(`${split.opening} ${split.ending}`).toBe(s.verses.join(' ').trim());
    }
  });

  it('gives most of the library a usable split', () => {
    const usable = SOURCES.filter((s) => splitCouplet(s.verses)).length;
    expect(usable / SOURCES.length).toBeGreaterThan(0.85);
  });
});

describe('pickReview', () => {
  it('returns nothing without a reflection due today', () => {
    expect(pickReview([], SOURCES, TODAY, [TODAY_ID])).toBeNull();
    expect(pickReview([entry('prov-15-1', addDays(TODAY, -2))], SOURCES, TODAY, [TODAY_ID])).toBeNull();
    expect(pickReview([entry('prov-15-1', addDays(TODAY, -5))], SOURCES, TODAY, [TODAY_ID])).toBeNull();
  });

  it('brings a proverb back on each interval after the reflection', () => {
    const day = '2026-01-10';
    const e = entry('prov-15-1', day);
    for (const n of REVIEW_INTERVALS) {
      expect(pickReview([e], SOURCES, addDays(day, n), [TODAY_ID])).toMatchObject({ proverbId: 'prov-15-1', daysAgo: n, entry: e });
    }
  });

  it('counts from the latest reflection, so writing again restarts the spacing', () => {
    const entries = [entry('prov-15-1', addDays(TODAY, -7)), entry('prov-15-1', addDays(TODAY, -2))];
    expect(pickReview(entries, SOURCES, TODAY, [TODAY_ID])).toBeNull();
    expect(pickReview(entries, SOURCES, addDays(TODAY, 1), [TODAY_ID])?.daysAgo).toBe(3);
  });

  it('ignores empty entries, today’s proverb and proverbs with no usable split', () => {
    const d = addDays(TODAY, -3);
    expect(pickReview([entry('prov-15-1', d, { reflect: '  ' })], SOURCES, TODAY, [TODAY_ID])).toBeNull();
    expect(pickReview([entry(TODAY_ID, d)], SOURCES, TODAY, [TODAY_ID])).toBeNull();
    expect(pickReview([entry('prov-25-11', d)], SOURCES, TODAY, [TODAY_ID])).toBeNull();
    expect(pickReview([entry('prov-unknown', d)], SOURCES, TODAY, [TODAY_ID])).toBeNull();
  });

  it('chooses the proverb reflected on longest ago when several are due', () => {
    const entries = [entry('prov-15-1', addDays(TODAY, -3)), entry('prov-12-1', addDays(TODAY, -14)), entry('prov-16-18', addDays(TODAY, -7))];
    expect(pickReview(entries, SOURCES, TODAY, [TODAY_ID])?.proverbId).toBe('prov-12-1');
  });

  it('offers three different endings from three different proverbs, exactly one correct, never today’s', () => {
    for (let i = 0; i < 60; i++) {
      const today = addDays(TODAY, i);
      const e = entry('prov-15-1', addDays(today, -7));
      const review = pickReview([e], SOURCES, today, ['prov-14-29']);
      expect(review).not.toBeNull();
      const choices = review?.choices ?? [];
      expect(choices).toHaveLength(3);
      expect(choices.filter((c) => c.correct)).toEqual([
        { proverbId: 'prov-15-1', reference: 'Proverbs 15:1', ending: 'but a harsh word stirs up anger.', correct: true },
      ]);
      expect(new Set(choices.map((c) => c.proverbId)).size).toBe(3);
      expect(new Set(choices.map((c) => c.ending)).size).toBe(3);
      expect(choices.some((c) => c.proverbId === 'prov-14-29')).toBe(false);
      expect(review?.opening).toBe('A gentle answer turns away wrath,');
    }
  });

  it('is stable for a day and moves the correct answer around across days', () => {
    const at = (today: string) => {
      const r = pickReview([entry('prov-15-1', addDays(today, -3))], SOURCES, today, [TODAY_ID]);
      return r?.choices.findIndex((c) => c.correct);
    };
    const first = pickReview([entry('prov-15-1', addDays(TODAY, -3), undefined, { id: 'same' })], SOURCES, TODAY, [TODAY_ID]);
    const again = pickReview([entry('prov-15-1', addDays(TODAY, -3), undefined, { id: 'same' })], SOURCES, TODAY, [TODAY_ID]);
    expect(again).toEqual(first);
    const positions = new Set(Array.from({ length: 30 }, (_, i) => at(addDays(TODAY, i))));
    expect(positions).toEqual(new Set([0, 1, 2]));
  });
});

describe('pickReview fairness', () => {
  const upper = (t: string) => /^\p{Lu}/u.test(t.replace(/^[^\p{L}]+/u, ''));

  it('offers endings that all start with the same case, so capitalisation never gives the answer away', () => {
    const reviewable = SOURCES.filter((s) => splitCouplet(s.verses));
    for (const s of reviewable) {
      for (let i = 0; i < 5; i++) {
        const today = addDays(TODAY, i);
        const review = pickReview([entry(s.proverbId, addDays(today, -7))], SOURCES, today, [TODAY_ID]);
        if (!review) continue;
        const cases = new Set(review.choices.map((c) => upper(c.ending)));
        expect(cases.size, s.reference).toBe(1);
      }
    }
  });

  it('never reviews or offers a proverb already on screen today', () => {
    const d = addDays(TODAY, -3);
    expect(pickReview([entry('prov-15-1', d)], SOURCES, TODAY, [TODAY_ID, 'prov-15-1'])).toBeNull();
    for (let i = 0; i < 30; i++) {
      const today = addDays(TODAY, i);
      const review = pickReview([entry('prov-15-1', addDays(today, -3))], SOURCES, today, [TODAY_ID, 'prov-14-29', 'prov-10-9']);
      expect(review?.choices.some((c) => ['prov-14-29', 'prov-10-9'].includes(c.proverbId))).toBe(false);
    }
  });

  it('skips a proverb whose ending closes a quotation opened elsewhere', () => {
    expect(splitCouplet(['Open your mouth for the mute.', 'Serve justice to the poor and needy.”'])).toBeNull();
  });
});

describe('reviewAgoLabel', () => {
  it('labels every interval naturally', () => {
    expect(REVIEW_INTERVALS.map(reviewAgoLabel)).toEqual([
      '3 days ago',
      '1 week ago',
      '2 weeks ago',
      '1 month ago',
      '2 months ago',
      '4 months ago',
      '8 months ago',
      '1 year ago',
    ]);
  });
});
