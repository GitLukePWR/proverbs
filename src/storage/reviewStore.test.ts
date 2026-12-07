import { describe, expect, it } from 'vitest';
import { createReviewSession, type ReviewSession } from '../domain/review';
import { createMemoryStore } from './kv';
import { NewerVersionError } from './repository';
import { createReviewStore, reviewSpec } from './reviewStore';

const TODAY = '2026-12-07';
const AT = '2026-12-07T09:00:00.000Z';
const session = (date = TODAY, ids = ['prov-15-1', 'prov-1-7']): ReviewSession =>
  createReviewSession(date, ids.map((proverbId) => ({ proverbId, box: 2 })), AT);
const stored = (data: unknown, version = 1) => JSON.stringify({ version, data });

describe('review document', () => {
  it('starts empty and is its own key, so no other document changes', () => {
    const store = createReviewStore(createMemoryStore());
    expect(reviewSpec.key).toBe('wize.review');
    expect(store.repository.getSnapshot()).toEqual({ session: null });
  });

  it('keeps a valid session and drops what is not', () => {
    const s = session();
    const kv = createMemoryStore({ 'wize.review': stored({ session: { ...s, proverbs: [...s.proverbs, { proverbId: 'prov-15-1', box: 3 }, { proverbId: '', box: 1 }, { proverbId: 'x', box: 9 }] } }) });
    expect(createReviewStore(kv).repository.getSnapshot().session).toEqual(s);
  });

  it('reads anything unusable as no session', () => {
    for (const bad of [
      { session: { ...session(), id: 'lesson:1' } },
      { session: { ...session(), date: 'yesterday' } },
      { session: { ...session(), startedAt: 'never' } },
      { session: { ...session(), proverbs: [] } },
      { session: 'nope' },
      'nope',
    ]) {
      expect(createReviewStore(createMemoryStore({ 'wize.review': stored(bad) })).repository.getSnapshot().session).toBeNull();
    }
  });

  it('caps a stored session at 100 proverbs', () => {
    const many = Array.from({ length: 150 }, (_, i) => ({ proverbId: `p${i}`, box: 1 }));
    const kv = createMemoryStore({ 'wize.review': stored({ session: { ...session(), proverbs: many } }) });
    expect(createReviewStore(kv).repository.getSnapshot().session?.proverbs).toHaveLength(100);
  });
});

describe('start', () => {
  it('stores a new session', () => {
    const kv = createMemoryStore();
    const store = createReviewStore(kv);
    const s = session();
    expect(store.start(TODAY, () => true, () => s)).toBe(s);
    expect(JSON.parse(kv.get('wize.review')!)).toEqual({ version: 1, data: { session: s } });
  });

  it('joins today’s unfinished session, even one started in another tab', () => {
    const kv = createMemoryStore();
    const tabA = createReviewStore(kv);
    const tabB = createReviewStore(kv);
    const first = tabA.start(TODAY, () => true, () => session());
    const joined = tabB.start(TODAY, () => true, () => session(TODAY, ['prov-4-23']));
    expect(joined).toEqual(first);
  });

  it('replaces a finished session, or one from another day', () => {
    const store = createReviewStore(createMemoryStore());
    store.start(TODAY, () => true, () => session());
    const next = session(TODAY, ['prov-4-23']);
    expect(store.start(TODAY, () => false, () => next)).toBe(next);
    const tomorrow = session('2026-12-08');
    expect(store.start('2026-12-08', () => true, () => tomorrow)).toBe(tomorrow);
  });

  it('never writes over a session saved by a newer version', () => {
    const kv = createMemoryStore({ 'wize.review': stored({ session: session() }, 2) });
    const store = createReviewStore(kv);
    expect(store.repository.readStatus).toBe('newer');
    expect(() => store.start(TODAY, () => true, () => session())).toThrow(NewerVersionError);
    expect(JSON.parse(kv.get('wize.review')!).version).toBe(2);
  });

  it('clear forgets the session', () => {
    const kv = createMemoryStore();
    const store = createReviewStore(kv);
    store.clear();
    expect(kv.get('wize.review')).toBeNull();
    store.start(TODAY, () => true, () => session());
    store.clear();
    expect(store.repository.getSnapshot().session).toBeNull();
  });
});
