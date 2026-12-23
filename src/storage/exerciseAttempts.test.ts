import { describe, expect, it } from 'vitest';
import { buildLesson } from '../content/lessons';
import { ATTEMPT_KIND, attemptFor, attemptInput, grade } from '../domain/exercises';
import { rightAnswer } from '../test/answers';
import { createMemoryStore } from './kv';
import { createLearningStore, sanitizeLearning } from './learningStore';

// prov-15-1 has every kind of item: a misreading and a scenario.
const lesson = buildLesson({ proverbId: 'prov-15-1', seed: 1, difficulty: 3, reviewProverbIds: ['prov-1-7'] });

describe('exercise attempts in the learning record', () => {
  it('lesson covers every item type', () => {
    expect(new Set(lesson.items.map((i) => i.type)).size).toBe(6);
  });

  it('attemptFor results pass the learning store validator unchanged', () => {
    const attempts = lesson.items.map((item, i) =>
      attemptFor(item, grade(item, rightAnswer(item)), {
        id: `at_${i}`,
        answeredAt: `2026-12-07T09:00:0${i}.000Z`,
        dateKey: '2026-12-07',
        lessonId: lesson.id,
      }),
    );
    const record = sanitizeLearning({ attempts, mastery: {}, seed: null });
    expect(record.attempts).toEqual(attempts);
    expect(record.attempts.find((a) => a.kind === 'apply')!.correct).toBeNull();
  });

  it('attemptInput is accepted by learningStore.record, which updates mastery', () => {
    const store = createLearningStore(createMemoryStore());
    const now = new Date('2026-12-07T10:00:00.000Z');
    for (const item of lesson.items) store.record(attemptInput(item, grade(item, rightAnswer(item)), lesson.id), now);
    const saved = store.repository.sync();
    expect(saved.attempts).toHaveLength(lesson.items.length);
    expect(saved.attempts.every((a) => a.lessonId === lesson.id)).toBe(true);
    expect(saved.attempts.map((a) => a.kind).sort()).toEqual(lesson.items.map((i) => i.type).sort());
    expect(Object.keys(saved.mastery).sort()).toEqual(['prov-1-7', 'prov-15-1']);
    // What was stored reads back identically through the validator.
    expect(sanitizeLearning(JSON.parse(JSON.stringify(saved))).attempts).toEqual(saved.attempts);
  });

  it('stores the lesson that asks why under kinds the record has always known, so older copies of Wize keep every answer', () => {
    for (const proverbId of ['prov-15-1', 'prov-1-7']) {
      const { id, items } = buildLesson({ proverbId, seed: 'deeper:origin:x', difficulty: 3 });
      const store = createLearningStore(createMemoryStore());
      for (const item of items) store.record(attemptInput(item, grade(item, rightAnswer(item)), id), new Date('2026-12-07T10:00:00.000Z'));
      const saved = store.repository.sync();
      expect(saved.attempts).toHaveLength(items.length);
      expect(saved.attempts.map((a) => a.kind).sort()).toEqual(items.map((i) => ATTEMPT_KIND[i.type]).sort());
      expect(sanitizeLearning(JSON.parse(JSON.stringify(saved))).attempts).toEqual(saved.attempts);
      for (const a of saved.attempts) expect(['meaning', 'match', 'complete', 'origin', 'misreading', 'apply', 'recall']).toContain(a.kind);
    }
  });
});
