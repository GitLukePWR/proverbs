import { describe, expect, it, vi } from 'vitest';
import { getProverb } from '../content/library';
import { createEntry } from '../domain/journal';
import { creditReflections } from '../domain/habit';
import { createBookmarkStore } from './bookmarkStore';
import { readDocument } from './document';
import { createJournalStore, journalSpec } from './journalStore';
import { createMemoryStore, createWebStorageStore } from './kv';
import { createPreferencesStore } from './preferencesStore';

const proverb = getProverb('prov-3-5-6')!;
const entry = () =>
  createEntry({ proverb, dailyDate: '2026-11-01', writtenOn: '2026-11-01', now: new Date('2026-11-01T08:00:00Z'), answers: { reflect: 'Work decision' } });

describe('journal persistence', () => {
  it('saves, reloads, updates and deletes entries', () => {
    const kv = createMemoryStore();
    const store = createJournalStore(kv);
    const e = entry();
    store.save(e);

    const reopened = createJournalStore(kv); // simulates a page refresh
    expect(reopened.get(e.id)).toEqual(e);

    reopened.save({ ...e, answers: { ...e.answers, act: 'Ask for advice' }, updatedAt: '2026-11-01T09:00:00.000Z' });
    expect(createJournalStore(kv).get(e.id)?.answers.act).toBe('Ask for advice');

    reopened.remove(e.id);
    expect(createJournalStore(kv).list()).toEqual([]);
  });

  it('puts a deleted entry back exactly as it was, and never over one that is there', () => {
    const kv = createMemoryStore();
    const store = createJournalStore(kv);
    const e = { ...entry(), notes: 'Line one\n\nLine two', followThrough: { outcome: 'partly' as const, on: '2026-11-02' } };
    e.answers.act = 'Ask for advice';
    store.save(e);
    const removed = store.remove(e.id)!;
    expect(removed).toEqual(e);
    expect(store.remove(e.id)).toBeUndefined();

    expect(store.restore(removed)).toBe(true);
    expect(createJournalStore(kv).get(e.id)).toEqual(e);

    const newer = { ...e, notes: 'Written since' };
    store.save(newer);
    expect(store.restore(removed)).toBe(false);
    expect(createJournalStore(kv).get(e.id)).toEqual(newer);
  });

  it('deletes and restores without losing what another tab wrote meanwhile', () => {
    const kv = createMemoryStore();
    const store = createJournalStore(kv);
    const [a, b, c] = [entry(), entry(), entry()];
    store.save(a);
    const otherTab = createJournalStore(kv);
    otherTab.save(b);
    const removed = store.remove(a.id)!;
    expect(createJournalStore(kv).list()).toEqual([b]);
    otherTab.repository.reload();
    otherTab.save(c);
    store.restore(removed);
    expect(createJournalStore(kv).list().map((e) => e.id).sort()).toEqual([a.id, b.id, c.id].sort());
  });

  it('earns nothing extra from a delete and an Undo', () => {
    const e = entry();
    const credit = creditReflections({ reflectionXp: {}, entryXp: {} }, [e]);
    expect(credit.entryXp[e.id]).toBeGreaterThan(0);
    expect(creditReflections(credit, [])).toBe(credit);
    expect(creditReflections(credit, [e])).toBe(credit);
  });

  it('notifies subscribers on change', () => {
    const store = createJournalStore(createMemoryStore());
    let calls = 0;
    const unsubscribe = store.repository.subscribe(() => calls++);
    store.save(entry());
    unsubscribe();
    store.clear();
    expect(calls).toBe(1);
  });

  it('starts empty when nothing is stored', () => {
    const store = createJournalStore(createMemoryStore());
    expect(store.list()).toEqual([]);
    expect(store.repository.readStatus).toBe('empty');
  });

  it('recovers from unparseable data without crashing and keeps a backup', () => {
    const kv = createMemoryStore({ [journalSpec.key]: '{not json' });
    const store = createJournalStore(kv);
    expect(store.list()).toEqual([]);
    expect(store.repository.readStatus).toBe('recovered');
    const backup = kv.keys().find((k) => k.startsWith(`${journalSpec.key}.unreadable-`));
    expect(backup && kv.get(backup)).toBe('{not json');
  });

  it('keeps valid entries and drops malformed ones individually', () => {
    const good = entry();
    const kv = createMemoryStore({
      [journalSpec.key]: JSON.stringify({ version: 1, data: { [good.id]: good, junk: { id: 'x' }, other: 42 } }),
    });
    expect(createJournalStore(kv).list()).toEqual([good]);
  });

  it('fills in missing optional fields on otherwise-valid entries', () => {
    const kv = createMemoryStore({
      [journalSpec.key]: JSON.stringify({
        version: 1,
        data: [{ id: 'a', proverbId: 'prov-3-5-6', writtenOn: '2026-11-01', createdAt: '2026-11-01T08:00:00Z', answers: { act: 'hi' } }],
      }),
    });
    const [e] = createJournalStore(kv).list();
    expect(e?.answers).toEqual({ understand: '', reflect: '', act: 'hi' });
    expect(e?.notes).toBe('');
    expect(e?.updatedAt).toBe('2026-11-01T08:00:00Z');
    expect(e?.dailyDate).toBeNull();
  });

  it('refuses data from a newer schema version rather than misreading it', () => {
    const kv = createMemoryStore({ [journalSpec.key]: JSON.stringify({ version: 99, data: {} }) });
    expect(readDocument(kv, journalSpec).status).toBe('newer');
    // A copy is set aside, once however often it is read.
    readDocument(kv, journalSpec);
    expect(kv.keys().filter((k) => k.startsWith(`${journalSpec.key}.unreadable-`))).toHaveLength(1);
  });

  it('runs migrations from older versions', () => {
    const kv = createMemoryStore({ k: JSON.stringify({ version: 1, data: ['a'] }) });
    const spec = {
      key: 'k',
      version: 2,
      defaultValue: () => [] as string[],
      sanitize: (d: unknown) => (Array.isArray(d) ? d.map(String) : []),
      migrations: { 1: (d: unknown) => [...(d as string[]), 'migrated'] },
    };
    expect(readDocument(kv, spec).value).toEqual(['a', 'migrated']);
  });

  it('does not change in-memory state when a write fails', () => {
    const kv = createMemoryStore();
    const store = createJournalStore(kv);
    kv.set = () => {
      throw new Error('QuotaExceededError');
    };
    expect(() => store.save(entry())).toThrow();
    expect(store.list()).toEqual([]);
  });
});

describe('bookmarks', () => {
  it('toggles and persists', () => {
    const kv = createMemoryStore();
    const store = createBookmarkStore(kv);
    expect(store.toggle('prov-15-1')).toBe(true);
    expect(createBookmarkStore(kv).has('prov-15-1')).toBe(true);
    expect(store.toggle('prov-15-1')).toBe(false);
    expect(createBookmarkStore(kv).has('prov-15-1')).toBe(false);
  });

  it('ignores malformed and duplicate records', () => {
    const kv = createMemoryStore({
      'wize.bookmarks': JSON.stringify({ version: 1, data: [{ proverbId: 'a' }, { proverbId: 'a' }, null, 'b', { nope: 1 }] }),
    });
    expect(createBookmarkStore(kv).repository.getSnapshot().map((b) => b.proverbId)).toEqual(['a']);
  });
});

describe('preferences', () => {
  it('falls back to defaults for invalid values', () => {
    const kv = createMemoryStore({ 'wize.preferences': JSON.stringify({ version: 1, data: { translationId: 'xyz', readingSize: 'huge' } }) });
    expect(createPreferencesStore(kv).repository.getSnapshot()).toEqual({ translationId: 'web', readingSize: 'standard', theme: 'system', welcomeDismissed: false, name: null, focusTopics: [], dailyTime: 'standard', sounds: false, dailyGoal: 'steady', reminders: { enabled: false, time: '08:00' }, reminderOfferClosed: false, goal: null, familiarity: null, startingDifficulty: null, startingDifficultySetAt: null, levelCheckpoint: null, outfit: 'linen', accessory: null, backdrop: null, skinTone: 'tone-2', hairStyle: 'short', hairColour: 'brown', itemsSeen: [] });
  });

  it('keeps a valid character look and falls back to the default for anything else', () => {
    const good = createMemoryStore({ 'wize.preferences': JSON.stringify({ version: 1, data: { outfit: 'mantle', skinTone: 'tone-5', hairStyle: 'bun', hairColour: 'auburn', outfitsSeenLevel: 7 } }) });
    expect(createPreferencesStore(good).repository.getSnapshot()).toMatchObject({ outfit: 'mantle', skinTone: 'tone-5', hairStyle: 'bun', hairColour: 'auburn', itemsSeen: ['scarf', 'cloak', 'shawl', 'robe'] });
    const bad = createMemoryStore({ 'wize.preferences': JSON.stringify({ version: 1, data: { outfit: 'crown', skinTone: 'blue', hairStyle: 7, hairColour: null, outfitsSeenLevel: -2 } }) });
    expect(createPreferencesStore(bad).repository.getSnapshot()).toMatchObject({ outfit: 'linen', accessory: null, backdrop: null, skinTone: 'tone-2', hairStyle: 'short', hairColour: 'brown', itemsSeen: [] });
  });

  it('keeps accessories, backgrounds and the items looked at, each only where it belongs', () => {
    const read = (data: object) => createPreferencesStore(createMemoryStore({ 'wize.preferences': JSON.stringify({ version: 1, data }) })).repository.getSnapshot();
    expect(read({ accessory: 'owl', backdrop: 'vineyard', itemsSeen: ['owl', 'crown', 'owl', 3] })).toMatchObject({ accessory: 'owl', backdrop: 'vineyard', itemsSeen: ['owl'] });
    expect(read({ outfit: 'owl', accessory: 'vineyard', backdrop: 'linen' })).toMatchObject({ outfit: 'linen', accessory: null, backdrop: null });
    // Looked at before accessories existed: only the outfits of that time count as seen.
    expect(read({ outfitsSeenLevel: 12 }).itemsSeen).toEqual(['scarf', 'cloak', 'shawl', 'robe', 'hood', 'mantle', 'lamplight']);
  });

  it('keeps what is worn when a tab still on the version before rewrites the preferences', () => {
    const kv = createMemoryStore();
    const prefs = createPreferencesStore(kv);
    const worn = { outfit: 'harvest-coat', accessory: 'owl', backdrop: 'vineyard', itemsSeen: ['owl', 'vineyard'] } as const;
    prefs.update({ ...worn, itemsSeen: [...worn.itemsSeen], theme: 'light' });
    // As that version writes it: outfits it doesn’t know become the tunic, and the rest is dropped.
    const { accessory: _a, backdrop: _b, itemsSeen: _i, ...rest } = JSON.parse(kv.get('wize.preferences')!).data;
    kv.set('wize.preferences', JSON.stringify({ version: 1, data: { ...rest, outfit: 'linen', outfitsSeenLevel: 1, theme: 'dark' } }));
    prefs.repository.reload();
    expect(prefs.repository.getSnapshot()).toMatchObject({ ...worn, theme: 'dark' });
    expect(createPreferencesStore(kv).repository.getSnapshot()).toMatchObject({ ...worn, theme: 'dark' });
    // Another tab of this version changes what is worn: heard, and the snapshot stays the same object between changes.
    createPreferencesStore(kv).update({ accessory: 'sparrow' });
    const heard = vi.fn();
    prefs.repository.subscribe(heard);
    prefs.worn.reload();
    expect(heard).toHaveBeenCalled();
    expect(prefs.repository.getSnapshot().accessory).toBe('sparrow');
    expect(prefs.repository.getSnapshot()).toBe(prefs.repository.getSnapshot());
  });

  it('changes nothing if what is worn can’t be saved', () => {
    const kv = createMemoryStore();
    const full = { ...kv, set: (k: string, v: string) => { if (k === 'wize.character') throw new Error('quota'); kv.set(k, v); } };
    const prefs = createPreferencesStore(full);
    expect(() => prefs.update({ outfit: 'cloak' })).toThrow('quota');
    expect(prefs.repository.getSnapshot().outfit).toBe('linen');
    prefs.update({ theme: 'dark' });
    expect(prefs.repository.getSnapshot().theme).toBe('dark');
  });

  it('defaults the theme to automatic for older saved preferences, and keeps explicit choices', () => {
    const old = createMemoryStore({ 'wize.preferences': JSON.stringify({ version: 1, data: { translationId: 'web', readingSize: 'large' } }) });
    expect(createPreferencesStore(old).repository.getSnapshot()).toEqual({ translationId: 'web', readingSize: 'large', theme: 'system', welcomeDismissed: false, name: null, focusTopics: [], dailyTime: 'standard', sounds: false, dailyGoal: 'steady', reminders: { enabled: false, time: '08:00' }, reminderOfferClosed: false, goal: null, familiarity: null, startingDifficulty: null, startingDifficultySetAt: null, levelCheckpoint: null, outfit: 'linen', accessory: null, backdrop: null, skinTone: 'tone-2', hairStyle: 'short', hairColour: 'brown', itemsSeen: [] });
    const kv = createMemoryStore();
    createPreferencesStore(kv).update({ theme: 'dark' });
    expect(createPreferencesStore(kv).repository.getSnapshot().theme).toBe('dark');
    const bad = createMemoryStore({ 'wize.preferences': JSON.stringify({ version: 1, data: { theme: 'neon' } }) });
    expect(createPreferencesStore(bad).repository.getSnapshot().theme).toBe('system');
  });

  it('treats the welcome as not yet dismissed unless explicitly saved as true', () => {
    const old = createMemoryStore({ 'wize.preferences': JSON.stringify({ version: 1, data: { theme: 'dark' } }) });
    expect(createPreferencesStore(old).repository.getSnapshot().welcomeDismissed).toBe(false);
    const odd = createMemoryStore({ 'wize.preferences': JSON.stringify({ version: 1, data: { welcomeDismissed: 'yes' } }) });
    expect(createPreferencesStore(odd).repository.getSnapshot().welcomeDismissed).toBe(false);
    const kv = createMemoryStore();
    createPreferencesStore(kv).update({ welcomeDismissed: true });
    expect(createPreferencesStore(kv).repository.getSnapshot()).toMatchObject({ welcomeDismissed: true, theme: 'system' });
  });

  it('loads older preferences without reminders as off at 08:00, and cleans up invalid reminder data', () => {
    const old = createMemoryStore({ 'wize.preferences': JSON.stringify({ version: 1, data: { theme: 'dark', dailyGoal: 'full' } }) });
    expect(createPreferencesStore(old).repository.getSnapshot()).toMatchObject({ theme: 'dark', dailyGoal: 'full', reminders: { enabled: false, time: '08:00' }, reminderOfferClosed: false, goal: null, familiarity: null, startingDifficulty: null, startingDifficultySetAt: null, levelCheckpoint: null, outfit: 'linen', accessory: null, backdrop: null, skinTone: 'tone-2', hairStyle: 'short', hairColour: 'brown', itemsSeen: [] });
    const odd = createMemoryStore({
      'wize.preferences': JSON.stringify({ version: 1, data: { reminders: { enabled: 'yes', time: '25:00' }, reminderOfferClosed: 1 } }),
    });
    expect(createPreferencesStore(odd).repository.getSnapshot()).toMatchObject({ reminders: { enabled: false, time: '08:00' }, reminderOfferClosed: false, goal: null, familiarity: null, startingDifficulty: null, startingDifficultySetAt: null, levelCheckpoint: null, outfit: 'linen', accessory: null, backdrop: null, skinTone: 'tone-2', hairStyle: 'short', hairColour: 'brown', itemsSeen: [] });
    const kv = createMemoryStore();
    createPreferencesStore(kv).update({ reminders: { enabled: true, time: '19:30' }, reminderOfferClosed: true });
    expect(createPreferencesStore(kv).repository.getSnapshot()).toMatchObject({ reminders: { enabled: true, time: '19:30' }, reminderOfferClosed: true });
  });

  it('keeps valid focus topics and daily time, and cleans up anything else', () => {
    const odd = createMemoryStore({
      'wize.preferences': JSON.stringify({ version: 1, data: { focusTopics: ['money', 'nope', 'money', 'work', 'speech', 'justice'], dailyTime: 'forever' } }),
    });
    expect(createPreferencesStore(odd).repository.getSnapshot()).toMatchObject({ focusTopics: ['money', 'work', 'speech'], dailyTime: 'standard' });
    const notList = createMemoryStore({ 'wize.preferences': JSON.stringify({ version: 1, data: { focusTopics: 'money' } }) });
    expect(createPreferencesStore(notList).repository.getSnapshot().focusTopics).toEqual([]);
    const kv = createMemoryStore();
    createPreferencesStore(kv).update({ focusTopics: ['emotions'], dailyTime: 'quick' });
    expect(createPreferencesStore(kv).repository.getSnapshot()).toMatchObject({ focusTopics: ['emotions'], dailyTime: 'quick' });
  });

  it('keeps lesson sounds off unless explicitly turned on, and remembers the choice', () => {
    const old = createMemoryStore({ 'wize.preferences': JSON.stringify({ version: 1, data: { theme: 'dark' } }) });
    expect(createPreferencesStore(old).repository.getSnapshot()).toMatchObject({ sounds: false, theme: 'dark' });
    const odd = createMemoryStore({ 'wize.preferences': JSON.stringify({ version: 1, data: { sounds: 'on' } }) });
    expect(createPreferencesStore(odd).repository.getSnapshot().sounds).toBe(false);
    const kv = createMemoryStore();
    createPreferencesStore(kv).update({ sounds: true });
    expect(createPreferencesStore(kv).repository.getSnapshot()).toMatchObject({ sounds: true, theme: 'system' });
  });
});

describe('web storage adapter', () => {
  it('falls back to memory when storage throws', () => {
    const kv = createWebStorageStore(() => {
      throw new Error('SecurityError');
    });
    expect(kv.persistent).toBe(false);
    kv.set('a', '1');
    expect(kv.get('a')).toBe('1');
  });
});
