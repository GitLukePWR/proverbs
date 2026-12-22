import { describe, expect, it } from 'vitest';
import { ACHIEVEMENT_CATALOGUE } from '../domain/progression';
import { createAchievementStore, achievementSpec } from './achievementStore';
import { createRepository, NewerVersionError } from './repository';
import { createMemoryStore } from './kv';

describe('achievement log', () => {
  it('starts empty and not started', () => {
    const store = createAchievementStore(createMemoryStore());
    expect(store.repository.getSnapshot()).toEqual({ seen: {}, started: false, dayDoneOn: null, catalogue: ACHIEVEMENT_CATALOGUE, undated: [] });
  });

  it('the first look notes what is already reached, quietly, once', () => {
    const store = createAchievementStore(createMemoryStore());
    store.start(['first-reflection'], '2026-12-08');
    expect(store.repository.getSnapshot()).toEqual({ seen: { 'first-reflection': '2026-12-08' }, started: true, dayDoneOn: null, catalogue: ACHIEVEMENT_CATALOGUE, undated: [] });
    store.start(['first-lesson'], '2026-12-09');
    expect(store.repository.getSnapshot().seen['first-lesson']).toBeUndefined();
  });

  it('a first look with nothing reached still counts as started', () => {
    const store = createAchievementStore(createMemoryStore());
    store.start([], '2026-12-08');
    expect(store.repository.getSnapshot()).toEqual({ seen: {}, started: true, dayDoneOn: null, catalogue: ACHIEVEMENT_CATALOGUE, undated: [] });
  });

  it('claims each achievement once, keeping the first day', () => {
    const store = createAchievementStore(createMemoryStore());
    expect(store.claim(['first-lesson'], '2026-12-08')).toEqual(['first-lesson']);
    expect(store.claim(['first-lesson', 'first-review'], '2026-12-09')).toEqual(['first-review']);
    expect(store.repository.getSnapshot().seen).toEqual({ 'first-lesson': '2026-12-08', 'first-review': '2026-12-09' });
    expect(store.claim(['first-lesson'], '2026-12-10')).toEqual([]);
  });

  it('only one tab celebrates, even with a stale cache', () => {
    const kv = createMemoryStore();
    const tabA = createAchievementStore(kv);
    const tabB = createAchievementStore(kv);
    expect(tabA.claim(['full-week'], '2026-12-08')).toEqual(['full-week']);
    expect(tabB.claim(['full-week'], '2026-12-08')).toEqual([]);
  });

  it('celebrates nothing when the claim can’t be saved', () => {
    const kv = createMemoryStore();
    kv.set = () => {
      throw new Error('quota');
    };
    expect(createAchievementStore(kv).claim(['first-lesson'], '2026-12-08')).toEqual([]);
  });

  it('reset forgets everything, so the next look starts quietly again', () => {
    const store = createAchievementStore(createMemoryStore());
    store.claim(['first-lesson'], '2026-12-08');
    store.reset();
    expect(store.repository.getSnapshot()).toEqual({ seen: {}, started: false, dayDoneOn: null, catalogue: ACHIEVEMENT_CATALOGUE, undated: [] });
  });

  it('notes the last day finished, and keeps it through a claim and a reset', () => {
    const kv = createMemoryStore();
    const store = createAchievementStore(kv);
    store.markDayDone('2026-12-08');
    store.claim(['first-reflection'], '2026-12-08');
    expect(createAchievementStore(kv).repository.getSnapshot().dayDoneOn).toBe('2026-12-08');
    store.reset();
    expect(store.repository.getSnapshot()).toEqual({ seen: {}, started: false, dayDoneOn: '2026-12-08', catalogue: ACHIEVEMENT_CATALOGUE, undated: [] });
    kv.set('wize.achievements', JSON.stringify({ version: 1, data: { seen: {}, started: true, dayDoneOn: 'today' } }));
    expect(createAchievementStore(kv).repository.getSnapshot().dayDoneOn).toBeNull();
  });

  it('drops unknown ids and unreadable days, and recovers from junk', () => {
    const kv = createMemoryStore({
      'wize.achievements': JSON.stringify({ version: 1, data: { seen: { 'first-lesson': '2026-12-08', 'gold-medal': '2026-12-08', 'first-review': 'yesterday' }, started: 'yes' } }),
    });
    expect(createAchievementStore(kv).repository.getSnapshot()).toEqual({ seen: { 'first-lesson': '2026-12-08' }, started: false, dayDoneOn: null, catalogue: 1, undated: [] });
    const junk = createMemoryStore({ 'wize.achievements': '{not json' });
    const store = createAchievementStore(junk);
    expect(store.repository.getSnapshot()).toEqual({ seen: {}, started: false, dayDoneOn: null, catalogue: ACHIEVEMENT_CATALOGUE, undated: [] });
    expect(store.repository.readStatus).toBe('recovered');
  });

  it('a log written by a newer version of Wize reads as empty, celebrates nothing and is never overwritten', () => {
    const newer = JSON.stringify({ version: 99, data: { seen: { 'first-lesson': '2030-01-01' }, started: true, future: 'field' } });
    const kv = createMemoryStore({ 'wize.achievements': newer });
    const store = createAchievementStore(kv);
    expect(store.repository.readStatus).toBe('newer');
    expect(store.repository.getSnapshot()).toEqual({ seen: {}, started: false, dayDoneOn: null, catalogue: ACHIEVEMENT_CATALOGUE, undated: [] });
    store.start(['first-reflection'], '2026-12-08');
    expect(store.claim(['first-reflection'], '2026-12-08')).toEqual([]);
    store.reset();
    expect(kv.get('wize.achievements')).toBe(newer);
  });

  it('takes in achievements Wize has gained once, whatever a claim did first', () => {
    const kv = createMemoryStore({ 'wize.achievements': JSON.stringify({ version: 1, data: { seen: { 'first-lesson': '2026-11-01' }, started: true, dayDoneOn: null } }) });
    const store = createAchievementStore(kv);
    expect(store.repository.getSnapshot().catalogue).toBe(1);
    expect(store.claim(['first-review'], '2026-12-08')).toEqual(['first-review']);
    expect(store.repository.getSnapshot().catalogue).toBe(1);
    expect(store.catchUp(['first-lesson', 'first-review', 'days-10', 'days-50'], '2026-12-08')).toEqual(['days-10', 'days-50']);
    expect(store.repository.getSnapshot()).toMatchObject({ catalogue: ACHIEVEMENT_CATALOGUE, seen: { 'first-lesson': '2026-11-01', 'days-10': '2026-12-08' } });
    // Another tab, or the next visit, has nothing left to grant.
    expect(createAchievementStore(kv).catchUp(['first-lesson', 'days-10', 'days-50'], '2026-12-09')).toEqual([]);
  });

  it('is safe from a tab still on the version before, which drops what it doesn’t know when it writes', () => {
    const kv = createMemoryStore();
    const store = createAchievementStore(kv);
    store.start(['first-lesson', 'journeys-12', 'plans-50'], '2026-12-08');
    const stored = kv.get('wize.achievements')!;
    // That version reads version 1 documents and refuses to write over a newer one (`protectNewer`).
    const before = createRepository(kv, { ...achievementSpec, version: 1, migrations: undefined }, { protectNewer: true });
    expect(() => before.commit({ ...before.getSnapshot(), dayDoneOn: '2026-12-08' })).toThrow(NewerVersionError);
    expect(kv.get('wize.achievements')).toBe(stored);
    // One it wrote before the update is read, and taken in once.
    const older = createMemoryStore({ 'wize.achievements': JSON.stringify({ version: 1, data: { seen: { 'first-lesson': '2026-11-01' }, started: true, dayDoneOn: null } }) });
    const now = createAchievementStore(older);
    expect(now.catchUp(['first-lesson', 'days-10'], '2026-12-08')).toEqual(['days-10']);
    expect(now.repository.getSnapshot().undated).toEqual(['days-10']);
    expect(JSON.parse(older.get('wize.achievements')!).version).toBe(2);
  });

  it('notes that it has looked even when nothing new was reached', () => {
    const kv = createMemoryStore({ 'wize.achievements': JSON.stringify({ version: 1, data: { seen: {}, started: true, dayDoneOn: null } }) });
    expect(createAchievementStore(kv).catchUp([], '2026-12-08')).toEqual([]);
    expect(createAchievementStore(kv).repository.getSnapshot().catalogue).toBe(ACHIEVEMENT_CATALOGUE);
  });

  it('holds no journal text', () => {
    const kv = createMemoryStore();
    createAchievementStore(kv).claim(['first-reflection'], '2026-12-08');
    expect(kv.get('wize.achievements')).toBe(JSON.stringify({ version: 2, data: { seen: { 'first-reflection': '2026-12-08' }, started: true, dayDoneOn: null, catalogue: ACHIEVEMENT_CATALOGUE, undated: [] } }));
  });
});
