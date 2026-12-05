import { describe, expect, it } from 'vitest';
import { getProverb } from '../content/library';
import { createEntry } from '../domain/journal';
import type { JournalEntry, ScenarioProgress } from '../domain/types';
import { applyRestore, createBackup, isEmptyPlan, parseBackup, planRestore, type ParsedBackup } from './backup';
import { createBookmarkStore } from './bookmarkStore';
import { createJournalStore } from './journalStore';
import { createMemoryStore, type KeyValueStore } from './kv';
import { createPreferencesStore, DEFAULT_PREFERENCES } from './preferencesStore';
import { createScenarioProgressStore } from './scenarioProgressStore';

const proverb = getProverb('prov-15-1')!;
const at = (iso: string) => new Date(iso);
const entry = (answers: Partial<JournalEntry['answers']>, now = '2026-11-01T08:00:00Z'): JournalEntry =>
  createEntry({ proverb, dailyDate: '2026-11-01', writtenOn: '2026-11-01', now: at(now), answers });

const progress = (scenarioId: string, updatedAt = '2026-11-01T08:00:00.000Z'): ScenarioProgress => ({
  scenarioId,
  proverbId: 'prov-15-1',
  selectedOptionId: 'a',
  viewedOptionIds: ['a'],
  completed: true,
  completedOn: '2026-11-01',
  completedAt: '2026-11-01T08:00:00.000Z',
  updatedAt,
  journalPrompted: false,
});

const storesFor = (kv: KeyValueStore) => ({
  journal: createJournalStore(kv),
  bookmarks: createBookmarkStore(kv),
  preferences: createPreferencesStore(kv),
  scenarioProgress: createScenarioProgressStore(kv),
});

const parsed = (text: string): ParsedBackup => {
  const result = parseBackup(text);
  if (!result.ok) throw new Error(result.error);
  return result.backup;
};

describe('backup format', () => {
  it('round-trips everything Wize stores, leaving out empty drafts', () => {
    const written = entry({ reflect: 'A calm reply ended the argument.' });
    const empty = entry({});
    const json = createBackup(
      {
        journal: [written, empty],
        bookmarks: [{ proverbId: 'prov-3-5-6', createdAt: '2026-10-01T00:00:00.000Z' }],
        preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' },
        scenarioProgress: [progress('sc-one')],
      },
      at('2026-11-02T00:00:00Z'),
    );
    const backup = parsed(json);
    expect(backup.kind).toBe('wize-backup');
    expect(backup.exportedAt).toBe('2026-11-02T00:00:00.000Z');
    expect(backup.journal).toEqual([written]);
    expect(backup.bookmarks).toEqual([{ proverbId: 'prov-3-5-6', createdAt: '2026-10-01T00:00:00.000Z' }]);
    expect(backup.preferences?.theme).toBe('dark');
    expect(backup.scenarioProgress).toEqual([progress('sc-one')]);
    expect(backup.skippedEntries).toBe(0);
  });

  it('accepts journal-only exports from earlier versions of Wize', () => {
    const e = entry({ act: 'Lower my voice' });
    const legacy = JSON.stringify({ app: 'wize', kind: 'journal-export', version: 1, exportedAt: '2026-10-01T00:00:00.000Z', entries: [e] });
    const backup = parsed(legacy);
    expect(backup.kind).toBe('journal-export');
    expect(backup.journal).toEqual([e]);
    expect(backup.preferences).toBeNull();
    expect(backup.bookmarks).toEqual([]);
  });

  it('skips unreadable entries and counts them', () => {
    const e = entry({ act: 'x' });
    const backup = parsed(JSON.stringify({ app: 'wize', kind: 'wize-backup', version: 1, journal: [e, { id: 'broken' }, 42] }));
    expect(backup.journal).toEqual([e]);
    expect(backup.skippedEntries).toBe(2);
    expect(backup.preferences).toBeNull();
  });

  it.each([
    ['not JSON', 'hello'],
    ['another app', JSON.stringify({ app: 'other', kind: 'wize-backup', version: 1 })],
    ['an unknown kind', JSON.stringify({ app: 'wize', kind: 'mystery', version: 1 })],
    ['a JSON array', '[]'],
    ['a legacy export without entries', JSON.stringify({ app: 'wize', kind: 'journal-export', version: 1 })],
  ])('rejects %s', (_label, text) => {
    const result = parseBackup(text);
    expect(result.ok).toBe(false);
  });

  it('rejects backups from a newer version with an explanation', () => {
    const result = parseBackup(JSON.stringify({ app: 'wize', kind: 'wize-backup', version: 2, journal: [] }));
    expect(result).toEqual({ ok: false, error: expect.stringContaining('newer version') });
  });
});

describe('restore planning', () => {
  it('adds new records, keeps the newer copy of shared ones, and never removes anything', () => {
    const onlyHere = entry({ reflect: 'device only' });
    const shared = entry({ reflect: 'old' }, '2026-11-01T08:00:00Z');
    const sharedNewer: JournalEntry = { ...shared, answers: { ...shared.answers, reflect: 'new' }, updatedAt: '2026-11-03T08:00:00.000Z' };
    const keptLocal = entry({ reflect: 'local is newer' }, '2026-11-05T08:00:00Z');
    const keptLocalOlder: JournalEntry = { ...keptLocal, answers: { ...keptLocal.answers, reflect: 'stale' }, updatedAt: '2026-11-04T08:00:00.000Z' };
    const onlyInBackup = entry({ act: 'from backup' });

    const plan = planRestore(
      {
        journal: { [onlyHere.id]: onlyHere, [shared.id]: shared, [keptLocal.id]: keptLocal },
        bookmarks: [{ proverbId: 'prov-1-7', createdAt: '2026-11-02T00:00:00.000Z' }],
        preferences: DEFAULT_PREFERENCES,
        scenarioProgress: { 'sc-a': progress('sc-a', '2026-11-05T00:00:00.000Z') },
      },
      {
        kind: 'wize-backup',
        exportedAt: null,
        skippedEntries: 0,
        journal: [sharedNewer, keptLocalOlder, onlyInBackup],
        bookmarks: [
          { proverbId: 'prov-1-7', createdAt: '2026-01-01T00:00:00.000Z' },
          { proverbId: 'prov-4-23', createdAt: '2026-11-03T00:00:00.000Z' },
        ],
        preferences: null,
        scenarioProgress: [progress('sc-a', '2026-11-01T00:00:00.000Z'), progress('sc-b')],
      },
    );

    expect(plan.journal[onlyHere.id]).toEqual(onlyHere);
    expect(plan.journal[shared.id]?.answers.reflect).toBe('new');
    expect(plan.journal[keptLocal.id]?.answers.reflect).toBe('local is newer');
    expect(plan.journal[onlyInBackup.id]).toEqual(onlyInBackup);
    expect(Object.keys(plan.journal)).toHaveLength(4);

    expect(plan.bookmarks.map((b) => b.proverbId)).toEqual(['prov-4-23', 'prov-1-7']);
    expect(plan.bookmarks[1]?.createdAt).toBe('2026-11-02T00:00:00.000Z'); // the device's own bookmark is kept
    expect(plan.scenarioProgress['sc-a']?.updatedAt).toBe('2026-11-05T00:00:00.000Z');
    expect(plan.scenarioProgress['sc-b']).toBeDefined();

    expect(plan.summary).toEqual({
      entriesAdded: 1,
      entriesUpdated: 1,
      entriesUnchanged: 1,
      bookmarksAdded: 1,
      scenariosAdded: 1,
      scenariosUpdated: 0,
      preferencesChanged: false,
      skippedEntries: 0,
    });
    expect(isEmptyPlan(plan)).toBe(false);
  });

  it('only counts settings that differ from this device', () => {
    const current = { journal: {}, bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: {} };
    const base = { kind: 'wize-backup' as const, exportedAt: null, skippedEntries: 0, journal: [], bookmarks: [], scenarioProgress: [] };
    const same = planRestore(current, { ...base, preferences: { ...DEFAULT_PREFERENCES } });
    expect(same.preferences).toBeNull();
    expect(isEmptyPlan(same)).toBe(true);
    const different = planRestore(current, { ...base, preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' } });
    expect(different.preferences?.theme).toBe('dark');
    expect(different.summary.preferencesChanged).toBe(true);
    // Focus topics compare by value, not by identity.
    const withFocus = { ...current, preferences: { ...DEFAULT_PREFERENCES, focusTopics: ['money' as const, 'work' as const] } };
    expect(planRestore(withFocus, { ...base, preferences: { ...DEFAULT_PREFERENCES, focusTopics: ['money', 'work'] } }).preferences).toBeNull();
    expect(planRestore(withFocus, { ...base, preferences: { ...DEFAULT_PREFERENCES, focusTopics: ['work', 'money'] } }).preferences).toBeNull();
    expect(planRestore(withFocus, { ...base, preferences: { ...DEFAULT_PREFERENCES, focusTopics: ['work'] } }).summary.preferencesChanged).toBe(true);
  });

  it('never reopens a closed welcome, and does not count the welcome flag as a settings change', () => {
    const base = { kind: 'wize-backup' as const, exportedAt: null, skippedEntries: 0, journal: [], bookmarks: [], scenarioProgress: [] };
    const dismissed = { journal: {}, bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, welcomeDismissed: true }, scenarioProgress: {} };
    // An older backup has no flag, so it parses as not dismissed.
    const older = planRestore(dismissed, { ...base, preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' } });
    expect(older.preferences).toMatchObject({ theme: 'dark', welcomeDismissed: true });
    const onlyFlag = planRestore(dismissed, { ...base, preferences: { ...DEFAULT_PREFERENCES } });
    expect(onlyFlag.summary.preferencesChanged).toBe(false);
    expect(isEmptyPlan(onlyFlag)).toBe(true);
    const fresh = { journal: {}, bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: {} };
    const fromDismissed = planRestore(fresh, { ...base, preferences: { ...DEFAULT_PREFERENCES, theme: 'light', welcomeDismissed: true } });
    expect(fromDismissed.preferences?.welcomeDismissed).toBe(true);
  });

  it('recognises a backup that changes nothing', () => {
    const e = entry({ act: 'same' });
    const plan = planRestore(
      { journal: { [e.id]: e }, bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: {} },
      { kind: 'journal-export', exportedAt: null, skippedEntries: 0, journal: [e], bookmarks: [], preferences: null, scenarioProgress: [] },
    );
    expect(isEmptyPlan(plan)).toBe(true);
    expect(plan.summary.entriesUnchanged).toBe(1);
  });
});

describe('applying a restore', () => {
  it('moves data from one device to another', () => {
    const source = storesFor(createMemoryStore());
    const e = entry({ reflect: 'carry me over' });
    source.journal.save(e);
    source.bookmarks.toggle('prov-3-5-6', at('2026-11-01T00:00:00Z'));
    source.preferences.update({ theme: 'dark', readingSize: 'large' });
    source.scenarioProgress.save(progress('sc-move'));

    const file = createBackup({
      journal: source.journal.list(),
      bookmarks: source.bookmarks.repository.getSnapshot(),
      preferences: source.preferences.repository.getSnapshot(),
      scenarioProgress: Object.values(source.scenarioProgress.repository.getSnapshot()),
    });

    const kv = createMemoryStore();
    const target = storesFor(kv);
    const existing = entry({ reflect: 'already here' });
    target.journal.save(existing);

    const plan = planRestore(
      {
        journal: target.journal.repository.getSnapshot(),
        bookmarks: target.bookmarks.repository.getSnapshot(),
        preferences: target.preferences.repository.getSnapshot(),
        scenarioProgress: target.scenarioProgress.repository.getSnapshot(),
      },
      parsed(file),
    );
    applyRestore(target, plan);

    const reopened = storesFor(kv); // simulates a reload
    expect(reopened.journal.get(e.id)).toEqual(e);
    expect(reopened.journal.get(existing.id)).toEqual(existing);
    expect(reopened.bookmarks.has('prov-3-5-6')).toBe(true);
    expect(reopened.preferences.repository.getSnapshot()).toMatchObject({ theme: 'dark', readingSize: 'large' });
    expect(reopened.scenarioProgress.get('sc-move')).toBeDefined();
  });

  it('rolls back every write if one fails, and rethrows', () => {
    const base = createMemoryStore();
    let failOn: string | null = null;
    const kv: KeyValueStore = {
      ...base,
      set(k, v) {
        if (k === failOn) throw new Error('QuotaExceededError');
        base.set(k, v);
      },
    };
    const stores = storesFor(kv);
    const before = entry({ reflect: 'keep me' });
    stores.journal.save(before);

    const incoming = entry({ act: 'new' });
    const plan = planRestore(
      { journal: stores.journal.repository.getSnapshot(), bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: {} },
      {
        kind: 'wize-backup',
        exportedAt: null,
        skippedEntries: 0,
        journal: [incoming],
        bookmarks: [{ proverbId: 'prov-1-7', createdAt: '2026-11-01T00:00:00.000Z' }],
        preferences: null,
        scenarioProgress: [],
      },
    );

    failOn = stores.bookmarks.repository.key;
    expect(() => applyRestore(stores, plan)).toThrow('QuotaExceededError');
    expect(Object.keys(storesFor(base).journal.repository.getSnapshot())).toEqual([before.id]);
    expect(stores.journal.get(incoming.id)).toBeUndefined();
  });
});
