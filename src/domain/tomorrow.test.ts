import { describe, expect, it } from 'vitest';
import { getDailyProverbId, getProverb } from '../content/library';
import { createEntry } from './journal';
import { previewTopic, tomorrowPreview } from './tomorrow';
import type { DateKey } from './types';

const proverb = getProverb('prov-15-1')!;
const today: DateKey = '2026-11-12';

function entry(day: DateKey, act: string, writtenOn: DateKey = day) {
  return createEntry({ proverb, dailyDate: day, writtenOn, now: new Date('2026-11-12T09:00:00Z'), answers: { act } });
}

describe('previewTopic', () => {
  it('names the first of the user’s focus areas the study covers, in their order', () => {
    expect(previewTopic({ topics: ['speech', 'relationships', 'emotions'] }, ['work', 'emotions', 'relationships'])).toEqual({ topic: 'emotions', fromFocus: true });
  });

  it('falls back to the study’s first topic when none of the focus areas match, or there are none', () => {
    expect(previewTopic({ topics: ['money', 'work'] }, ['speech'])).toEqual({ topic: 'money', fromFocus: false });
    expect(previewTopic({ topics: ['money', 'work'] }, [])).toEqual({ topic: 'money', fromFocus: false });
  });

  it('returns null for a study with no topics', () => {
    expect(previewTopic({ topics: [] }, ['speech'])).toBeNull();
  });
});

describe('tomorrowPreview', () => {
  const study = { topics: ['speech' as const] };

  it('promises a check-in when today’s entry has an Act answer', () => {
    const preview = tomorrowPreview({ today, tomorrowStudy: study, focusTopics: [], entries: [entry(today, 'Wait before replying to Sam.')] });
    expect(preview).toEqual({ topic: 'speech', fromFocus: false, planCheckIn: true });
  });

  it('promises no check-in when today has no Act answer, even if an earlier day does', () => {
    const entries = [entry(today, '   '), entry('2026-11-11', 'Yesterday’s plan')];
    expect(tomorrowPreview({ today, tomorrowStudy: study, focusTopics: [], entries })?.planCheckIn).toBe(false);
  });

  it('ignores an Act answer written today for an earlier day’s proverb', () => {
    // Catching up on yesterday's proverb today is not "today's plan".
    const entries = [entry('2026-11-11', 'Catch-up plan', today)];
    expect(tomorrowPreview({ today, tomorrowStudy: study, focusTopics: [], entries })?.planCheckIn).toBe(false);
  });

  it('returns null when there is no theme to name', () => {
    expect(tomorrowPreview({ today, tomorrowStudy: { topics: [] }, focusTopics: [], entries: [] })).toBeNull();
  });

  it('works with the real rotation: every day’s proverb in the next two months has a theme', () => {
    for (let i = 0; i < 60; i++) {
      const day = new Date(Date.UTC(2026, 11, 7 + i)).toISOString().slice(0, 10);
      const study = getProverb(getDailyProverbId(day, ['work']))!;
      expect(previewTopic(study, ['work'])).not.toBeNull();
    }
  });
});
