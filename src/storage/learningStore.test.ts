import { describe, expect, it } from 'vitest';
import { getProverb } from '../content/library';
import { createEntry } from '../domain/journal';
import type { SeedSources } from '../domain/learning';
import type { ScenarioProgress } from '../domain/types';
import { createJournalStore } from './journalStore';
import { createMemoryStore, type KeyValueStore } from './kv';
import { createLearningStore, learningSpec, sanitizeLearning } from './learningStore';
import { NewerVersionError } from './repository';

const NOW = new Date(2026, 10, 10, 9, 30); // 10 November 2026, local time
const proverb = getProverb('prov-15-1')!;
const noSources = (): SeedSources => ({ journal: [], scenarioProgress: [] });

const validAttempt = { id: 'at_1', proverbId: 'prov-15-1', kind: 'meaning', correct: true, answeredAt: '2026-11-01T09:00:00.000Z', dateKey: '2026-11-01' };
const validState = {
  proverbId: 'prov-15-1',
  box: 2,
  due: '2026-11-04',
  lastPractisedOn: '2026-11-01',
  correctCount: 2,
  missedCount: 0,
  updatedAt: '2026-11-01T09:00:00.000Z',
};


describe('learning document: sanitising', () => {
  it('keeps valid attempts and states, including proverbs no longer in the library', () => {
    const record = sanitizeLearning({
      attempts: [validAttempt, { ...validAttempt, id: 'at_2', proverbId: 'prov-gone', correct: null, lessonId: 'lesson-1' }],
      mastery: { 'prov-15-1': validState, 'prov-gone': { ...validState, proverbId: 'prov-gone' } },
      seed: { at: '2026-11-01T00:00:00.000Z', proverbs: 3 },
    });
    expect(record.attempts).toHaveLength(2);
    expect(record.attempts[1]).toMatchObject({ correct: null, lessonId: 'lesson-1' });
    expect(Object.keys(record.mastery)).toEqual(['prov-15-1', 'prov-gone']);
    expect(record.seed).toEqual({ at: '2026-11-01T00:00:00.000Z', proverbs: 3 });
  });

  it.each([
    ['no id', { ...validAttempt, id: '' }],
    ['no proverb', { ...validAttempt, proverbId: undefined }],
    ['an unknown kind', { ...validAttempt, kind: 'quiz' }],
    ['a non-boolean result', { ...validAttempt, correct: 'yes' }],
    ['a missing result', { ...validAttempt, correct: undefined }],
    ['a bad timestamp', { ...validAttempt, answeredAt: 'yesterday' }],
    ['a bad day', { ...validAttempt, dateKey: '2026-02-30' }],
    ['not an object', 'at_1'],
  ])('drops an attempt with %s', (_label, bad) => {
    expect(sanitizeLearning({ attempts: [validAttempt, bad] }).attempts).toHaveLength(1);
  });

  it.each([
    ['a box out of range', { ...validState, box: 7 }],
    ['a fractional box', { ...validState, box: 1.5 }],
    ['a bad due date', { ...validState, due: 'soon' }],
    ['a bad update time', { ...validState, updatedAt: '' }],
    ['not an object', 4],
  ])('drops a mastery state with %s', (_label, bad) => {
    expect(sanitizeLearning({ mastery: { 'prov-15-1': validState, 'prov-3-5-6': bad } }).mastery).toEqual({ 'prov-15-1': validState });
  });

  it('repairs fields it can: counts, last-practised day, the ID from the key', () => {
    const { mastery } = sanitizeLearning({ mastery: { 'prov-1-7': { ...validState, proverbId: undefined, correctCount: -2, missedCount: 'x', lastPractisedOn: 'never' } } });
    expect(mastery['prov-1-7']).toMatchObject({ proverbId: 'prov-1-7', correctCount: 0, missedCount: 0, lastPractisedOn: null });
    expect(mastery['prov-1-7']?.seeded).toBeUndefined();
  });

  it('falls back to an empty record for anything that is not one', () => {
    for (const bad of [null, [], 'x', 3, { attempts: 'x', mastery: [] }]) {
      expect(sanitizeLearning(bad)).toEqual({ attempts: [], mastery: {}, seed: null });
    }
  });

  it('sets unreadable data aside and starts empty', () => {
    const kv = createMemoryStore({ [learningSpec.key]: '{not json' });
    const store = createLearningStore(kv);
    expect(store.repository.readStatus).toBe('recovered');
    expect(kv.keys().some((k) => k.startsWith(`${learningSpec.key}.unreadable-`))).toBe(true);
  });

  it('never writes over a record saved by a newer version: no seed, no answers, no clear', () => {
    const raw = JSON.stringify({ version: 2, data: { future: true } });
    const kv = createMemoryStore({ [learningSpec.key]: raw });
    const store = createLearningStore(kv);
    expect(store.repository.readStatus).toBe('newer');
    expect(store.seedIfNeeded(() => ({ journal: [], scenarioProgress: [] }), NOW)).toBe(false);
    expect(() => store.record({ proverbId: 'prov-15-1', kind: 'meaning', correct: true }, NOW)).toThrow(NewerVersionError);
    expect(() => store.clear()).toThrow(NewerVersionError);
    expect(kv.get(learningSpec.key)).toBe(raw);
    // Loading again (a stale tab reopened) still leaves it alone, and sets it aside only once.
    createLearningStore(kv).seedIfNeeded(noSources, NOW);
    expect(kv.get(learningSpec.key)).toBe(raw);
    expect(kv.keys().filter((k) => k.includes('.unreadable-'))).toHaveLength(1);
  });
});

describe('learning store', () => {
  it('records an attempt and its mastery in one write, and reloads it', () => {
    const kv = createMemoryStore();
    const store = createLearningStore(kv);
    const attempt = store.record({ proverbId: 'prov-15-1', kind: 'complete', correct: true, lessonId: 'l-1' }, NOW);
    expect(attempt).toMatchObject({ proverbId: 'prov-15-1', kind: 'complete', correct: true, dateKey: '2026-11-10', lessonId: 'l-1' });
    expect(attempt.id).toMatch(/^at_/);

    const reopened = createLearningStore(kv).repository.getSnapshot();
    expect(reopened.attempts).toEqual([attempt]);
    expect(reopened.mastery['prov-15-1']).toMatchObject({ box: 1, due: '2026-11-11', correctCount: 1 });
  });

  it('changes nothing when the write fails', () => {
    const base = createMemoryStore();
    let full = false;
    const kv: KeyValueStore = {
      ...base,
      set(k, v) {
        if (full) throw new Error('QuotaExceededError');
        base.set(k, v);
      },
    };
    const store = createLearningStore(kv);
    store.record({ proverbId: 'prov-15-1', kind: 'meaning', correct: true }, NOW);
    const before = store.repository.getSnapshot();
    full = true;
    expect(() => store.record({ proverbId: 'prov-15-1', kind: 'meaning', correct: false }, NOW)).toThrow();
    expect(store.repository.getSnapshot()).toBe(before);
  });

  it('two tabs never undo each other: each write starts from what is stored', () => {
    const kv = createMemoryStore();
    const tabA = createLearningStore(kv);
    const tabB = createLearningStore(kv);
    tabA.record({ proverbId: 'prov-15-1', kind: 'meaning', correct: true }, NOW);
    tabB.record({ proverbId: 'prov-3-5-6', kind: 'meaning', correct: true }, NOW);
    let stored = createLearningStore(kv).repository.getSnapshot();
    expect(stored.attempts).toHaveLength(2);
    expect(Object.keys(stored.mastery).sort()).toEqual(['prov-15-1', 'prov-3-5-6']);

    // A clear in one tab is not undone by an answer in the other.
    tabA.clear();
    tabB.record({ proverbId: 'prov-1-7', kind: 'recall', correct: false }, NOW);
    stored = createLearningStore(kv).repository.getSnapshot();
    expect(Object.keys(stored.mastery)).toEqual(['prov-1-7']);
    expect(stored.attempts).toHaveLength(1);
    expect(tabB.repository.getSnapshot()).toEqual(stored);
  });

  it('records an answer with a stable id once, even from another tab', () => {
    const kv = createMemoryStore();
    const store = createLearningStore(kv);
    const id = 'lesson:prov-15-1:2:daily:2026-11-10#meaning:prov-15-1';
    const first = store.record({ id, proverbId: 'prov-15-1', kind: 'meaning', correct: true, lessonId: 'l-1' }, NOW);
    expect(first.id).toBe(id);
    expect(store.record({ id, proverbId: 'prov-15-1', kind: 'meaning', correct: false }, NOW)).toEqual(first);
    expect(createLearningStore(kv).record({ id, proverbId: 'prov-15-1', kind: 'meaning', correct: false }, NOW)).toEqual(first);
    const stored = createLearningStore(kv).repository.getSnapshot();
    expect(stored.attempts).toEqual([first]);
    expect(stored.mastery['prov-15-1']).toMatchObject({ box: 1, correctCount: 1, missedCount: 0 });
  });

  it('trims a given id, and refuses one that is empty, not text or too long, changing nothing', () => {
    const store = createLearningStore(createMemoryStore());
    const base = { proverbId: 'prov-15-1', kind: 'meaning' as const, correct: true };
    expect(store.record({ ...base, id: '  lesson#item  ' }, NOW).id).toBe('lesson#item');
    const before = store.repository.getSnapshot();
    expect(() => store.record({ ...base, id: '   ' }, NOW)).toThrow();
    expect(() => store.record({ ...base, id: 42 as unknown as string }, NOW)).toThrow();
    expect(() => store.record({ ...base, id: 'x'.repeat(201) }, NOW)).toThrow();
    expect(store.record({ ...base, id: 'x'.repeat(200) }, NOW).id).toHaveLength(200);
    expect(store.repository.getSnapshot().attempts).toHaveLength(before.attempts.length + 1);
  });

  it('notifies subscribers', () => {
    const store = createLearningStore(createMemoryStore());
    let calls = 0;
    store.repository.subscribe(() => calls++);
    store.record({ proverbId: 'prov-15-1', kind: 'recall', correct: false }, NOW);
    expect(calls).toBe(1);
  });
});

describe('the one-time seed', () => {
  const entryOn = (day: string, reflect = 'Answer softly.') =>
    createEntry({ proverb, dailyDate: day, writtenOn: day, now: new Date(`${day}T20:00:00Z`), answers: { reflect } });
  const scenario: ScenarioProgress = {
    scenarioId: 'sc-unfair-criticism',
    proverbId: 'prov-3-5-6',
    selectedOptionId: 'a',
    viewedOptionIds: ['a'],
    completed: true,
    completedOn: '2026-11-09',
    completedAt: '2026-11-09T08:00:00.000Z',
    updatedAt: '2026-11-09T08:00:00.000Z',
    journalPrompted: false,
  };

  it('seeds from a v1-era journal and Wisdom in Action, and saves the marker', () => {
    const kv = createMemoryStore();
    const journal = createJournalStore(kv);
    journal.save(entryOn('2026-11-06'));
    const store = createLearningStore(kv);
    expect(store.repository.readStatus).toBe('empty');

    expect(store.seedIfNeeded(() => ({ journal: journal.list(), scenarioProgress: [scenario] }), NOW)).toBe(true);
    const record = createLearningStore(kv).repository.getSnapshot();
    expect(record.seed).toEqual({ at: NOW.toISOString(), proverbs: 2 });
    expect(record.attempts).toEqual([]);
    expect(record.mastery['prov-15-1']).toMatchObject({ box: 1, due: '2026-11-13', seeded: true });
    expect(record.mastery['prov-3-5-6']).toMatchObject({ box: 1, due: '2026-11-12' });
    // The journal itself is untouched.
    expect(journal.list()).toHaveLength(1);
  });

  it('marks a seed with no data, so it does not run again', () => {
    const kv = createMemoryStore();
    expect(createLearningStore(kv).seedIfNeeded(noSources, NOW)).toBe(true);
    const later = createLearningStore(kv);
    expect(later.repository.getSnapshot()).toEqual({ attempts: [], mastery: {}, seed: { at: NOW.toISOString(), proverbs: 0 } });
    expect(later.seedIfNeeded(() => ({ journal: [entryOn('2026-11-09')], scenarioProgress: [] }), NOW)).toBe(false);
    expect(later.repository.getSnapshot().mastery).toEqual({});
  });

  it('never runs again after clearing, so a clear stays cleared', () => {
    const kv = createMemoryStore();
    const sources = () => ({ journal: [entryOn('2026-11-09')], scenarioProgress: [] });
    const store = createLearningStore(kv);
    store.seedIfNeeded(sources, NOW);
    store.record({ proverbId: 'prov-15-1', kind: 'meaning', correct: true }, NOW);
    store.clear();
    const reopened = createLearningStore(kv);
    expect(reopened.seedIfNeeded(sources, NOW)).toBe(false);
    expect(reopened.repository.getSnapshot()).toEqual({ attempts: [], mastery: {}, seed: { at: NOW.toISOString(), proverbs: 1 } });
  });

  it('keeps anything already recorded if an earlier seed could not be saved', () => {
    const kv = createMemoryStore();
    const store = createLearningStore(kv);
    store.record({ proverbId: 'prov-15-1', kind: 'meaning', correct: true }, NOW);
    expect(createLearningStore(kv).seedIfNeeded(() => ({ journal: [entryOn('2026-11-01')], scenarioProgress: [scenario] }), NOW)).toBe(true);
    const record = createLearningStore(kv).repository.getSnapshot();
    expect(record.mastery['prov-15-1']).toMatchObject({ correctCount: 1 });
    expect(record.mastery['prov-15-1']?.seeded).toBeUndefined();
    expect(record.mastery['prov-3-5-6']?.seeded).toBe(true);
    expect(record.attempts).toHaveLength(1);
  });

  it('seeds again after an unreadable record was set aside, keeping the copy', () => {
    const kv = createMemoryStore({ [learningSpec.key]: 'garbage' });
    const store = createLearningStore(kv);
    expect(store.repository.readStatus).toBe('recovered');
    expect(store.seedIfNeeded(() => ({ journal: [entryOn('2026-11-09')], scenarioProgress: [] }), NOW)).toBe(true);
    expect(Object.keys(store.repository.getSnapshot().mastery)).toEqual(['prov-15-1']);
    const copies = kv.keys().filter((k) => k.startsWith(`${learningSpec.key}.unreadable-`));
    expect(copies.map((k) => kv.get(k))).toEqual(['garbage']);
  });

  it('a seed in another tab is not repeated', () => {
    const kv = createMemoryStore();
    const tabA = createLearningStore(kv);
    const tabB = createLearningStore(kv);
    expect(tabA.seedIfNeeded(() => ({ journal: [entryOn('2026-11-09')], scenarioProgress: [] }), NOW)).toBe(true);
    expect(tabB.seedIfNeeded(() => ({ journal: [entryOn('2026-11-09')], scenarioProgress: [] }), NOW)).toBe(false);
  });

  it('a seeded box 1 beats a recorded state still in box 0 (judgement answers only)', () => {
    const kv = createMemoryStore();
    const store = createLearningStore(kv);
    store.record({ proverbId: 'prov-15-1', kind: 'apply', correct: null }, NOW);
    createLearningStore(kv).seedIfNeeded(() => ({ journal: [entryOn('2026-11-09')], scenarioProgress: [] }), NOW);
    expect(createLearningStore(kv).repository.getSnapshot().mastery['prov-15-1']).toMatchObject({ box: 1, seeded: true });
  });

  it('leaves the seed for next time when storage is full', () => {
    const kv: KeyValueStore = {
      ...createMemoryStore(),
      set() {
        throw new Error('QuotaExceededError');
      },
    };
    const store = createLearningStore(kv);
    expect(store.seedIfNeeded(() => ({ journal: [entryOn('2026-11-09')], scenarioProgress: [] }), NOW)).toBe(false);
    expect(store.repository.getSnapshot().seed).toBeNull();
  });
});
