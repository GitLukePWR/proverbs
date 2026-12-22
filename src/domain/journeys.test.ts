import { describe, expect, it } from 'vitest';
import { JOURNEYS, getJourney } from '../content/journeys';
import { THEME_UNITS } from '../content/path';
import { STUDY_IDS, getProverb } from '../content/library';
import { TOPICS } from '../content/topics';
import { createEntry } from './journal';
import { type Journey, journeyInProgress, journeyNudge, journeyProgress, reflectedProverbIds, stepPosition } from './journeys';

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
    const shipped = [
      'jr-words',
      'jr-anger',
      'jr-work',
      'jr-money',
      'jr-teachable',
      // S8
      'jr-friendship',
      'jr-integrity',
      'jr-decisions',
      'jr-trust',
      'jr-justice',
      'jr-heart',
      'jr-peace',
    ];
    expect(JOURNEYS.slice(0, shipped.length).map((j) => j.id)).toEqual(shipped);
  });

  it('keeps shipped theme unit IDs (append-only)', () => {
    const shipped = ['th-wisdom', 'th-humility', 'th-work', 'th-money', 'th-character', 'th-discipline'];
    expect(THEME_UNITS.slice(0, shipped.length).map((t) => t.id)).toEqual(shipped);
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

describe('journey nudge on the Done panel', () => {
  const other: Journey = {
    id: 'jr-other',
    title: 'Other',
    topic: 'money',
    summary: 's',
    outcome: 'o',
    steps: [
      { proverbId: 'prov-22-7', title: 'a' },
      { proverbId: 'prov-30-8-9', title: 'b' },
    ],
  };
  const journeys = [journey, other];
  const at = (proverbId: string, iso: string) => ({
    ...createEntry({ proverb: getProverb(proverbId)!, dailyDate: null, writtenOn: iso.slice(0, 10), now: new Date(iso), answers: { reflect: 'x' } }),
    updatedAt: iso,
  });

  it('places today in its journey and points to the first open step', () => {
    const n = journeyNudge(journeys, [at('prov-18-13', '2026-11-02T09:00:00Z')], 'prov-18-13', []);
    expect(n?.kind).toBe('here');
    expect(n?.journey.id).toBe('jr-test');
    expect(n?.kind === 'here' && n.step).toBe(2);
    expect(n?.progress.nextIndex).toBe(0);
  });

  it('reports a journey finished by today', () => {
    const entries = journey.steps.map((s) => at(s.proverbId, '2026-11-02T09:00:00Z'));
    const n = journeyNudge(journeys, entries, 'prov-15-1', []);
    expect(n?.kind).toBe('here');
    expect(n?.progress.complete).toBe(true);
  });

  it('otherwise continues the open journey reflected in most recently', () => {
    const entries = [at('prov-18-21', '2026-11-03T09:00:00Z'), at('prov-22-7', '2026-11-01T09:00:00Z')];
    expect(journeyNudge(journeys, entries, 'prov-1-7', ['money'])?.journey.id).toBe('jr-test');
    const later = [...entries, at('prov-22-7', '2026-11-04T09:00:00Z')];
    expect(journeyNudge(journeys, later, 'prov-1-7', [])?.journey.id).toBe('jr-other');
  });

  it('finds the journey in progress, and none when nothing is begun or all is done', () => {
    expect(journeyInProgress(journeys, [])).toBeNull();
    const begun = journeyInProgress(journeys, [at('prov-18-21', '2026-11-03T09:00:00Z')]);
    expect(begun).toMatchObject({ journey: { id: 'jr-test' }, progress: { doneCount: 1, nextIndex: 1 } });
    const done = journey.steps.map((s) => at(s.proverbId, '2026-11-02T09:00:00Z'));
    expect(journeyInProgress(journeys, done)).toBeNull();
  });

  it('skips finished journeys when continuing', () => {
    const entries = [...other.steps.map((s) => at(s.proverbId, '2026-11-05T09:00:00Z')), at('prov-18-21', '2026-11-01T09:00:00Z')];
    const n = journeyNudge(journeys, entries, 'prov-1-7', []);
    expect(n).toMatchObject({ kind: 'continue', journey: { id: 'jr-test' } });
  });

  // Two days of reflection on studies outside both test journeys.
  const twoDays = [at('prov-1-7', '2026-11-01T09:00:00Z'), at('prov-3-5-6', '2026-11-02T09:00:00Z')];

  it('suggests a journey on a focus area, in the order chosen, when none is started', () => {
    expect(journeyNudge(journeys, twoDays, 'prov-1-7', ['emotions', 'money'])).toMatchObject({ kind: 'suggest', journey: { id: 'jr-other' } });
    expect(journeyNudge(journeys, twoDays, 'prov-1-7', [])).toMatchObject({ kind: 'suggest', journey: { id: 'jr-test' } });
  });

  it('suggests nothing on the first day of reflecting', () => {
    expect(journeyNudge(journeys, [], 'prov-1-7', ['money'])).toBeNull();
    expect(journeyNudge(journeys, twoDays.slice(0, 1), 'prov-1-7', ['money'])).toBeNull();
  });

  it('ignores empty entries and returns nothing once every journey is complete', () => {
    const empty = createEntry({ proverb: getProverb('prov-18-21')!, dailyDate: null, writtenOn: '2026-11-01', now });
    expect(journeyNudge(journeys, [empty, ...twoDays], 'prov-1-7', [])?.kind).toBe('suggest');
    const all = [...journey.steps, ...other.steps].map((s) => at(s.proverbId, '2026-11-02T09:00:00Z'));
    expect(journeyNudge(journeys, all, 'prov-1-7', [])).toBeNull();
  });

  it('works with the shipped journeys for every study', () => {
    for (const id of STUDY_IDS) expect(journeyNudge(JOURNEYS, twoDays, id, [])).not.toBeNull();
  });
});
