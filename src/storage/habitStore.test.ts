import { describe, expect, it } from 'vitest';
import { emptyHabitRecord, type XpSources } from '../domain/habit';
import { createHabitStore, habitSpec, sanitizeHabit } from './habitStore';
import { createMemoryStore } from './kv';
import { createPreferencesStore } from './preferencesStore';
import { NewerVersionError } from './repository';

const TODAY = '2026-12-07';

/** Sources giving exactly this exercise XP per day (2 per right answer, 1 for a miss). */
function xp(daily: Record<string, number>): XpSources {
  const attempts: { dateKey: string; correct: boolean }[] = [];
  for (const [dateKey, n] of Object.entries(daily)) {
    if (n % 2) attempts.push({ dateKey, correct: false });
    for (let i = 0; i < Math.floor(n / 2); i++) attempts.push({ dateKey, correct: true });
  }
  return { attempts, journal: [], scenarioProgress: [] };
}
const stored = (data: unknown, version = 1) => createMemoryStore({ 'wize.habit': JSON.stringify({ version, data }) });

describe('habit document: sanitising', () => {
  it('is stored under wize.habit at version 1, empty by default', () => {
    expect(habitSpec.key).toBe('wize.habit');
    expect(habitSpec.version).toBe(1);
    expect(createHabitStore(createMemoryStore()).repository.getSnapshot()).toEqual({ ...emptyHabitRecord(), headStart: null });
  });

  it('keeps valid values', () => {
    const data = { dailyXp: { '2026-12-01': 15, '2026-12-02': 4 }, reflectionXp: { '2026-12-01': 5 }, entryXp: { je_1: 5 }, frozenDays: ['2026-11-30'], settledThrough: '2026-12-06', welcomeBackSeenOn: '2026-12-05', headStart: 610 };
    expect(sanitizeHabit(data)).toEqual(data);
  });

  it('drops invalid days and XP one by one, and sorts and de-duplicates covered days', () => {
    const record = sanitizeHabit({
      dailyXp: { '2026-12-01': 15, 'not-a-day': 5, '2026-02-30': 5, '2026-12-02': -3, '2026-12-03': 2.5, '2026-12-04': '7', '2026-12-05': 0, '2026-12-06': 1e9 },
      frozenDays: ['2026-12-03', 'x', '2026-11-01', '2026-12-03', 4],
      settledThrough: 'yesterday',
      welcomeBackSeenOn: 7,
    });
    expect(record).toEqual({ dailyXp: { '2026-12-01': 15 }, reflectionXp: {}, entryXp: {}, frozenDays: ['2026-11-01', '2026-12-03'], settledThrough: null, welcomeBackSeenOn: null, headStart: null });
  });

  it.each([null, 'text', 42, []])('reads %j as an empty record', (data) => {
    expect(sanitizeHabit(data)).toEqual(emptyHabitRecord());
  });

  it('sets aside a corrupt document and carries on empty', () => {
    const kv = createMemoryStore({ 'wize.habit': '{not json' });
    const store = createHabitStore(kv);
    expect(store.repository.readStatus).toBe('recovered');
    expect(store.repository.getSnapshot()).toEqual({ ...emptyHabitRecord(), headStart: null });
    expect(kv.keys().some((k) => k.startsWith('wize.habit.unreadable-'))).toBe(true);
  });
});

describe('habit store', () => {
  it('writes only when something changed', () => {
    const kv = createMemoryStore();
    const store = createHabitStore(kv);
    expect(store.reconcile(xp({}), TODAY, 1)).toBe(false);
    expect(kv.get('wize.habit')).toBeNull(); // nothing stored for someone who hasn't practised

    expect(store.reconcile(xp({ [TODAY]: 5 }), TODAY, 1)).toBe(true);
    expect(store.repository.getSnapshot()).toMatchObject({ dailyXp: { [TODAY]: 5 }, settledThrough: '2026-12-06' });
    expect(store.reconcile(xp({ [TODAY]: 5 }), TODAY, 1)).toBe(false);
    expect(store.reconcile(xp({ [TODAY]: 3 }), TODAY, 1)).toBe(false); // lower XP never replaces higher
    expect(store.reconcile(xp({ [TODAY]: 9 }), TODAY, 1)).toBe(true);
    expect(createHabitStore(kv).repository.getSnapshot().dailyXp).toEqual({ [TODAY]: 9 });
  });

  it('stores a freeze used for a missed day', () => {
    const store = createHabitStore(createMemoryStore());
    const week = Object.fromEntries(['2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'].map((d) => [d, 5]));
    store.reconcile(xp(week), TODAY, 1);
    expect(store.repository.getSnapshot().frozenDays).toEqual(['2026-12-06']);
  });

  it('starts from what another tab stored', () => {
    const kv = createMemoryStore();
    const a = createHabitStore(kv);
    const b = createHabitStore(kv);
    a.reconcile(xp({ '2026-12-06': 10 }), TODAY, 1);
    b.reconcile(xp({ [TODAY]: 5 }), TODAY, 1);
    expect(createHabitStore(kv).repository.getSnapshot().dailyXp).toEqual({ '2026-12-06': 10, [TODAY]: 5 });
  });

  it('remembers the welcome-back day', () => {
    const kv = createMemoryStore();
    const store = createHabitStore(kv);
    store.markWelcomeBackSeen(TODAY);
    expect(createHabitStore(kv).repository.getSnapshot().welcomeBackSeenOn).toBe(TODAY);
  });

  it('clears everything', () => {
    const store = createHabitStore(createMemoryStore());
    store.reconcile(xp({ [TODAY]: 5 }), TODAY, 1);
    store.clear();
    expect(store.repository.getSnapshot()).toEqual(emptyHabitRecord());
  });

  it('never writes over a record saved by a newer version of Wize', () => {
    const kv = stored({ dailyXp: { [TODAY]: 50 } }, 2);
    const store = createHabitStore(kv);
    expect(store.repository.readStatus).toBe('newer');
    expect(store.reconcile(xp({ [TODAY]: 5 }), TODAY, 1)).toBe(false);
    expect(() => store.markWelcomeBackSeen(TODAY)).toThrow(NewerVersionError);
    expect(() => store.clear()).toThrow(NewerVersionError);
    expect(JSON.parse(kv.get('wize.habit')!).version).toBe(2);
  });

  it('throws when storage rejects the write, changing nothing', () => {
    const kv = createMemoryStore();
    const store = createHabitStore(kv);
    kv.set = () => {
      throw new Error('quota');
    };
    expect(() => store.reconcile(xp({ [TODAY]: 5 }), TODAY, 1)).toThrow('quota');
    expect(store.repository.getSnapshot()).toEqual({ ...emptyHabitRecord(), headStart: null });
  });
});

describe('daily goal preference', () => {
  it('follows the daily time until one is chosen, without a schema change', () => {
    const goalFor = (data: unknown) => createPreferencesStore(createMemoryStore({ 'wize.preferences': JSON.stringify({ version: 1, data }) })).repository.getSnapshot().dailyGoal;
    expect(goalFor({})).toBe('steady');
    expect(goalFor({ dailyTime: 'quick' })).toBe('gentle');
    expect(goalFor({ dailyTime: 'deep' })).toBe('full');
    expect(goalFor({ dailyTime: 'deep', dailyGoal: 'gentle' })).toBe('gentle');
    expect(goalFor({ dailyGoal: 'enormous' })).toBe('steady');
  });

  it('saves a chosen goal', () => {
    const kv = createMemoryStore();
    createPreferencesStore(kv).update({ dailyGoal: 'full' });
    expect(createPreferencesStore(kv).repository.getSnapshot().dailyGoal).toBe('full');
  });
});
