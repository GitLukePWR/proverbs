import { describe, expect, it } from 'vitest';
import { JOURNEYS, getJourney } from '../content/journeys';
import { STUDY_IDS, getProverb } from '../content/library';
import { TOPICS } from '../content/topics';
import { createEntry } from './journal';
import { type Journey, journeyProgress, reflectedProverbIds, stepPosition } from './journeys';

const now = new Date('2026-11-01T09:00:00Z');
const entry = (proverbId: string, answers: { reflect?: string } = {}, notes = '') =>
  createEntry({ proverb: getProverb(proverbId)!, dailyDate: null, writtenOn: '2026-11-01', now, answers, notes });

const journey: Journey = {
  id: 'jr-test',
  title: 'Test',
  topic: 'speech',
  summary: 's',
  outcome: 'o',
  steps: [
    { proverbId: 'prov-18-21', title: 'one' },
    { proverbId: 'prov-18-13', title: 'two' },
    { proverbId: 'prov-15-1', title: 'three' },
  ],
};

describe('journey content', () => {
  it('has unique, stable IDs and a known topic', () => {
    const ids = JOURNEYS.map((j) => j.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const j of JOURNEYS) {
      expect(j.id).toMatch(/^jr-[a-z-]+$/);
      expect(TOPICS.some((t) => t.id === j.topic)).toBe(true);
      expect(getJourney(j.id)).toBe(j);
    }
  });

  it('keeps shipped journey IDs (append-only)', () => {
    const shipped = ['jr-words', 'jr-anger', 'jr-work', 'jr-money', 'jr-teachable'];
    expect(JOURNEYS.slice(0, shipped.length).map((j) => j.id)).toEqual(shipped);
  });

  it('only uses existing studies, each once per journey, with a title for every step', () => {
    for (const j of JOURNEYS) {
      expect(j.steps.length).toBeGreaterThanOrEqual(5); // vision §5.1: 5–10 proverbs
      expect(j.steps.length).toBeLessThanOrEqual(7);
      const ids = j.steps.map((s) => s.proverbId);
      expect(new Set(ids).size, `${j.id} repeats a study`).toBe(ids.length);
      for (const s of j.steps) {
        expect(STUDY_IDS, `${j.id} → ${s.proverbId}`).toContain(s.proverbId);
        expect(s.title.trim().length).toBeGreaterThan(0);
        expect(s.title.length).toBeLessThanOrEqual(48);
      }
      expect(j.summary.trim()).not.toBe('');
      expect(j.outcome.trim()).not.toBe('');
    }
  });

  it('every journey step is about its journey topic', () => {
    // Keeps journeys coherent: a step must be tagged with the theme it serves,
    // or be part of a deliberately mixed theme listed here.
    const mixed: Record<string, string[]> = {
      'jr-teachable': ['prov-27-17'], // friends who sharpen you: tagged relationships + wisdom
    };
    for (const j of JOURNEYS) {
      for (const s of j.steps) {
        const topics = getProverb(s.proverbId)!.topics;
        if (!topics.includes(j.topic)) expect(mixed[j.id] ?? [], `${j.id} → ${s.proverbId}`).toContain(s.proverbId);
      }
    }
  });
});

describe('journey progress', () => {
  it('counts a step once the user has written anything about that study, from any screen or day', () => {
    const reflected = reflectedProverbIds([entry('prov-18-13', { reflect: 'At dinner I interrupted.' })]);
    const p = journeyProgress(journey, reflected);
    expect(p.done).toEqual([false, true, false]);
    expect(p.doneCount).toBe(1);
    expect(p.nextIndex).toBe(0);
    expect(p.complete).toBe(false);
  });

  it('ignores empty entries, so opening a study is not counted as reflecting', () => {
    const reflected = reflectedProverbIds([entry('prov-18-21'), entry('prov-18-13', {}, '   ')]);
    expect(reflected.size).toBe(0);
    expect(journeyProgress(journey, reflected).nextIndex).toBe(0);
  });

  it('counts notes-only entries and points to the first unfinished step in order', () => {
    const reflected = reflectedProverbIds([entry('prov-18-21', {}, 'Try it tomorrow.')]);
    expect(journeyProgress(journey, reflected).nextIndex).toBe(1);
  });

  it('is complete when every step has a reflection', () => {
    const reflected = reflectedProverbIds(journey.steps.map((s) => entry(s.proverbId, { reflect: 'x' })));
    const p = journeyProgress(journey, reflected);
    expect(p).toEqual({ done: [true, true, true], doneCount: 3, nextIndex: null, complete: true });
  });

  it('finds a study’s position in a journey', () => {
    expect(stepPosition(journey, 'prov-15-1')).toEqual({ step: 3, total: 3 });
    expect(stepPosition(journey, 'prov-1-7')).toBeNull();
  });
});
