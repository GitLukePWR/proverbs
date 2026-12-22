import { describe, expect, it } from 'vitest';
import type { ItemId } from '../domain/progression';
import { createAchievementStore } from './achievementStore';
import { getProverb } from '../content/library';
import { createEntry } from '../domain/journal';
import type { JournalEntry, ScenarioProgress } from '../domain/types';
import { applyRestore, BACKUP_VERSION, createBackup, isEmptyPlan, parseBackup, planRestore, type ParsedBackup } from './backup';
import { bookmarksSpec, createBookmarkStore } from './bookmarkStore';
import { isObject } from './document';
import { createJournalStore, journalSpec } from './journalStore';
import { createLearningStore } from './learningStore';
import { createHabitStore } from './habitStore';
import { emptyHabitRecord, type HabitRecord, headStartFor } from '../domain/habit';
import { type Attempt, emptyLearningRecord, type LearningRecord, type MasteryState } from '../domain/learning';
import { createMemoryStore, type KeyValueStore } from './kv';
import { createPreferencesStore, DEFAULT_PREFERENCES, preferencesSpec } from './preferencesStore';
import { createScenarioProgressStore, scenarioProgressSpec } from './scenarioProgressStore';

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
  learning: createLearningStore(kv),
});

const TODAY = '2026-11-10';
const AT_ISO = '2026-11-01T09:00:00.000Z';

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
        learning: null,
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
    const result = parseBackup(JSON.stringify({ app: 'wize', kind: 'wize-backup', version: BACKUP_VERSION + 1, journal: [] }));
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
        learning: emptyLearningRecord(),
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
        learning: null,
      },
      TODAY,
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
      // A backup without a learning record: what it brings in is seeded (all three records are on prov-15-1).
      learningAdded: 1,
      learningUpdated: 0,
      attemptsAdded: 0,
      practiceDaysAdded: 0,
      levelRaised: false,
      achievementsAdded: 0,
      preferencesChanged: false,
      skippedEntries: 0,
    });
    expect(isEmptyPlan(plan)).toBe(false);
  });

  it('only counts settings that differ from this device', () => {
    const current = { journal: {}, bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: {}, learning: emptyLearningRecord() };
    const base = { kind: 'wize-backup' as const, exportedAt: null, skippedEntries: 0, journal: [], bookmarks: [], scenarioProgress: [], learning: null };
    const same = planRestore(current, { ...base, preferences: { ...DEFAULT_PREFERENCES } }, TODAY);
    expect(same.preferences).toBeNull();
    expect(isEmptyPlan(same)).toBe(true);
    const different = planRestore(current, { ...base, preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' } }, TODAY);
    expect(different.preferences?.theme).toBe('dark');
    expect(different.summary.preferencesChanged).toBe(true);
    // Focus topics compare by value, not by identity.
    const withFocus = { ...current, preferences: { ...DEFAULT_PREFERENCES, focusTopics: ['money' as const, 'work' as const] } };
    expect(planRestore(withFocus, { ...base, preferences: { ...DEFAULT_PREFERENCES, focusTopics: ['money', 'work'] } }, TODAY).preferences).toBeNull();
    expect(planRestore(withFocus, { ...base, preferences: { ...DEFAULT_PREFERENCES, focusTopics: ['work', 'money'] } }, TODAY).preferences).toBeNull();
    expect(planRestore(withFocus, { ...base, preferences: { ...DEFAULT_PREFERENCES, focusTopics: ['work'] } }, TODAY).summary.preferencesChanged).toBe(true);
  });

  it('never reopens a closed welcome, and does not count the welcome flag as a settings change', () => {
    const base = { kind: 'wize-backup' as const, exportedAt: null, skippedEntries: 0, journal: [], bookmarks: [], scenarioProgress: [], learning: null };
    const dismissed = { journal: {}, bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, welcomeDismissed: true }, scenarioProgress: {}, learning: emptyLearningRecord() };
    // An older backup has no flag, so it parses as not dismissed.
    const older = planRestore(dismissed, { ...base, preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' } }, TODAY);
    expect(older.preferences).toMatchObject({ theme: 'dark', welcomeDismissed: true });
    const onlyFlag = planRestore(dismissed, { ...base, preferences: { ...DEFAULT_PREFERENCES } }, TODAY);
    expect(onlyFlag.summary.preferencesChanged).toBe(false);
    expect(isEmptyPlan(onlyFlag)).toBe(true);
    const fresh = { journal: {}, bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: {}, learning: emptyLearningRecord() };
    const fromDismissed = planRestore(fresh, { ...base, preferences: { ...DEFAULT_PREFERENCES, theme: 'light', welcomeDismissed: true } }, TODAY);
    expect(fromDismissed.preferences?.welcomeDismissed).toBe(true);
  });

  it('recognises a backup that changes nothing', () => {
    const e = entry({ act: 'same' });
    const plan = planRestore(
      { journal: { [e.id]: e }, bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: {}, learning: emptyLearningRecord() },
      { kind: 'journal-export', exportedAt: null, skippedEntries: 0, journal: [e], bookmarks: [], preferences: null, scenarioProgress: [], learning: null },
      TODAY,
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
      learning: source.learning.repository.getSnapshot(),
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
        learning: target.learning.repository.getSnapshot(),
      },
      parsed(file),
      TODAY,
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
      { journal: stores.journal.repository.getSnapshot(), bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: {}, learning: emptyLearningRecord() },
      {
        kind: 'wize-backup',
        exportedAt: null,
        skippedEntries: 0,
        journal: [incoming],
        bookmarks: [{ proverbId: 'prov-1-7', createdAt: '2026-11-01T00:00:00.000Z' }],
        preferences: null,
        scenarioProgress: [],
        learning: null,
      },
      TODAY,
    );

    failOn = stores.bookmarks.repository.key;
    expect(() => applyRestore(stores, plan)).toThrow('QuotaExceededError');
    expect(Object.keys(storesFor(base).journal.repository.getSnapshot())).toEqual([before.id]);
    expect(stores.journal.get(incoming.id)).toBeUndefined();
  });
});

describe('learning in backups', () => {
  const mastery = (proverbId: string, box: MasteryState['box'], updatedAt: string, seeded = false): MasteryState => ({
    proverbId,
    box,
    due: '2026-11-12',
    lastPractisedOn: '2026-11-01',
    correctCount: box,
    missedCount: 0,
    updatedAt,
    ...(seeded ? { seeded: true as const } : {}),
  });
  const attempt = (id: string, answeredAt: string): Attempt => ({ id, proverbId: 'prov-15-1', kind: 'meaning', correct: true, answeredAt, dateKey: answeredAt.slice(0, 10) });
  const current = (learning: LearningRecord, journal: JournalEntry[] = []) => ({
    journal: Object.fromEntries(journal.map((e) => [e.id, e])),
    bookmarks: [],
    preferences: DEFAULT_PREFERENCES,
    scenarioProgress: {},
    learning,
  });
  const v2 = (learning: unknown, journal: unknown[] = []) => JSON.stringify({ app: 'wize', kind: 'wize-backup', version: 1, journal, learning });

  it('adds the learning record as an optional field, leaving out the device-only seed marker', () => {
    const learning: LearningRecord = { attempts: [attempt('a1', '2026-11-01T09:00:00.000Z')], mastery: { 'prov-15-1': mastery('prov-15-1', 2, AT_ISO) }, seed: { at: AT_ISO, proverbs: 1 } };
    const raw = JSON.parse(createBackup({ journal: [], bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: [], learning }));
    expect(raw.version).toBe(1);
    expect(raw.learning).toEqual({ attempts: learning.attempts, mastery: learning.mastery });
    expect(parsed(JSON.stringify(raw)).learning).toEqual({ ...learning, seed: null });
  });

  it('reads a backup made before the learning record as having none', () => {
    const backup = parsed(JSON.stringify({ app: 'wize', kind: 'wize-backup', version: 1, journal: [] }));
    expect(backup.learning).toBeNull();
    expect(parsed(JSON.stringify({ app: 'wize', kind: 'wize-backup', version: 1, journal: [], learning: 'junk' })).learning).toBeNull();
  });

  it('a backup with learning still restores in an older install of Wize', () => {
    // The checks the backup parser made before the learning record existed (S1), unchanged.
    const olderParse = (text: string) => {
      const raw: unknown = JSON.parse(text);
      if (!isObject(raw) || raw.app !== 'wize' || raw.kind !== 'wize-backup') return null;
      const version = typeof raw.version === 'number' ? raw.version : NaN;
      if (!(version >= 1) || version > 1) return null;
      return {
        journal: Object.values(journalSpec.sanitize(Array.isArray(raw.journal) ? raw.journal : [])),
        bookmarks: bookmarksSpec.sanitize(raw.bookmarks),
        preferences: isObject(raw.preferences) ? preferencesSpec.sanitize(raw.preferences) : null,
        scenarioProgress: Object.values(scenarioProgressSpec.sanitize(raw.scenarioProgress)),
      };
    };
    const e = entry({ reflect: 'made on the new version' });
    const learning: LearningRecord = { attempts: [attempt('a1', AT_ISO)], mastery: { 'prov-15-1': mastery('prov-15-1', 2, AT_ISO) }, seed: null };
    const file = createBackup({
      journal: [e],
      bookmarks: [{ proverbId: 'prov-3-5-6', createdAt: AT_ISO }],
      preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' },
      scenarioProgress: [progress('sc-one')],
      learning,
    });
    const old = olderParse(file);
    expect(old).not.toBeNull();
    expect(old?.journal).toEqual([e]);
    expect(old?.bookmarks).toHaveLength(1);
    expect(old?.preferences?.theme).toBe('dark');
    expect(old?.scenarioProgress).toHaveLength(1);
  });

  it('sanitises the learning record in the file', () => {
    const backup = parsed(v2({ attempts: [attempt('ok', AT_ISO), { id: 'bad' }], mastery: { good: mastery('good', 2, AT_ISO), bad: { box: 9 } } }));
    expect(backup.learning?.attempts.map((a) => a.id)).toEqual(['ok']);
    expect(Object.keys(backup.learning?.mastery ?? {})).toEqual(['good']);
  });

  it('merges mastery (newer wins, real answers beat a seed) and attempts (union), and counts the changes', () => {
    const here: LearningRecord = {
      attempts: [attempt('a1', '2026-11-01T09:00:00.000Z')],
      mastery: {
        newerHere: mastery('newerHere', 4, '2026-11-05T00:00:00.000Z'),
        newerThere: mastery('newerThere', 1, '2026-11-01T00:00:00.000Z'),
        seededHere: mastery('seededHere', 1, '2026-11-09T00:00:00.000Z', true),
      },
      seed: { at: AT_ISO, proverbs: 1 },
    };
    const backup = parsed(
      v2({
        attempts: [attempt('a1', '2026-11-01T09:00:00.000Z'), attempt('a2', '2026-11-02T09:00:00.000Z'), attempt('a3', '2026-11-03T09:00:00.000Z')],
        mastery: {
          newerHere: mastery('newerHere', 2, '2026-11-02T00:00:00.000Z'),
          newerThere: mastery('newerThere', 5, '2026-11-04T00:00:00.000Z'),
          seededHere: mastery('seededHere', 3, '2026-11-02T00:00:00.000Z'),
          onlyThere: mastery('onlyThere', 2, '2026-11-02T00:00:00.000Z'),
        },
      }),
    );
    const plan = planRestore(current(here), backup, TODAY);
    expect(Object.fromEntries(Object.values(plan.learning.mastery).map((s) => [s.proverbId, s.box]))).toEqual({ newerHere: 4, newerThere: 5, seededHere: 3, onlyThere: 2 });
    expect(plan.learning.attempts.map((a) => a.id)).toEqual(['a1', 'a2', 'a3']);
    expect(plan.learning.seed).toEqual(here.seed);
    expect(plan.summary).toMatchObject({ learningAdded: 1, learningUpdated: 2, attemptsAdded: 2 });
    expect(isEmptyPlan(plan)).toBe(false);
  });

  it('a backup with learning that is already on this device changes nothing', () => {
    const learning: LearningRecord = { attempts: [attempt('a1', AT_ISO)], mastery: { 'prov-15-1': mastery('prov-15-1', 2, AT_ISO) }, seed: null };
    const e = entry({ reflect: 'here and there' });
    const file = createBackup({ journal: [e], bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: [], learning });
    const plan = planRestore(current(learning, [e]), parsed(file), TODAY);
    expect(isEmptyPlan(plan)).toBe(true);
  });

  it('seeds learning from what an older backup (no learning record) brings in, without touching existing progress', () => {
    const arriving = entry({ reflect: 'from the old phone' });
    const other = { ...entry({ reflect: 'another' }), proverbId: 'prov-3-5-6' };
    const v1 = JSON.stringify({ app: 'wize', kind: 'wize-backup', version: 1, journal: [arriving, other] });
    const here: LearningRecord = { attempts: [], mastery: { 'prov-3-5-6': mastery('prov-3-5-6', 4, AT_ISO) }, seed: { at: AT_ISO, proverbs: 0 } };
    const plan = planRestore(current(here), parsed(v1), TODAY);
    // Written on 1 November; on 10 November the old schedule's next return is the 14-day one.
    expect(plan.learning.mastery['prov-15-1']).toMatchObject({ box: 1, seeded: true, lastPractisedOn: '2026-11-01', due: '2026-11-15' });
    expect(plan.learning.mastery['prov-3-5-6']?.box).toBe(4);
    expect(plan.summary).toMatchObject({ learningAdded: 1, learningUpdated: 0, attemptsAdded: 0 });
  });

  it('seeds learning from an old journal-only export too, but not from entries already here', () => {
    const e = entry({ act: 'Lower my voice' });
    const legacy = JSON.stringify({ app: 'wize', kind: 'journal-export', version: 1, entries: [e] });
    const fresh = planRestore(current(emptyLearningRecord()), parsed(legacy), TODAY);
    expect(Object.keys(fresh.learning.mastery)).toEqual(['prov-15-1']);
    const already = planRestore(current(emptyLearningRecord(), [e]), parsed(legacy), TODAY);
    expect(already.learning.mastery).toEqual({});
    expect(isEmptyPlan(already)).toBe(true);
  });

  it('does not seed from the journal of a backup with its own learning record: it is taken as it is', () => {
    const e = entry({ reflect: 'cleared on the other device' });
    const plan = planRestore(current(emptyLearningRecord()), parsed(v2({ attempts: [], mastery: {} }, [e])), TODAY);
    expect(plan.learning.mastery).toEqual({});
    expect(plan.summary.learningAdded).toBe(0);
  });

  it('restores learning with everything else, and rolls it back if a later write fails', () => {
    const source = storesFor(createMemoryStore());
    source.learning.record({ proverbId: 'prov-15-1', kind: 'meaning', correct: true }, at('2026-11-01T09:00:00Z'));
    const file = createBackup({ journal: [], bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: [], learning: source.learning.repository.getSnapshot() });

    const kv = createMemoryStore();
    const target = storesFor(kv);
    const snapshot = () => ({
      journal: target.journal.repository.getSnapshot(),
      bookmarks: target.bookmarks.repository.getSnapshot(),
      preferences: target.preferences.repository.getSnapshot(),
      scenarioProgress: target.scenarioProgress.repository.getSnapshot(),
      learning: target.learning.repository.getSnapshot(),
    });
    applyRestore(target, planRestore(snapshot(), parsed(file), TODAY));
    expect(storesFor(kv).learning.repository.getSnapshot().mastery['prov-15-1']).toMatchObject({ box: 1, correctCount: 1 });
    expect(storesFor(kv).learning.repository.getSnapshot().attempts).toHaveLength(1);

    // A failing write after learning (preferences) undoes it.
    const base = createMemoryStore();
    const failing: KeyValueStore = {
      ...base,
      set(k, v) {
        if (k === 'wize.preferences') throw new Error('QuotaExceededError');
        base.set(k, v);
      },
    };
    const stores = storesFor(failing);
    const plan = planRestore(
      { journal: {}, bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: {}, learning: stores.learning.repository.getSnapshot() },
      { ...parsed(file), preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' } },
      TODAY,
    );
    expect(() => applyRestore(stores, plan)).toThrow('QuotaExceededError');
    expect(storesFor(base).learning.repository.getSnapshot().mastery).toEqual({});
  });
});

describe('backup: the habit record (XP and streak)', () => {
  const habit: HabitRecord = { dailyXp: { '2026-11-01': 15, '2026-11-02': 4 }, reflectionXp: { '2026-11-03': 5 }, entryXp: { je_b: 5 }, frozenDays: ['2026-10-30'], settledThrough: '2026-11-09', welcomeBackSeenOn: TODAY, headStart: 0 };
  const current = (h?: HabitRecord) => ({ journal: {}, bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: {}, learning: emptyLearningRecord(), habit: h });

  it('round-trips XP per day and covered days, but not the welcome-back day', () => {
    const raw = JSON.parse(createBackup({ journal: [], bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: [], learning: null, habit }));
    expect(raw.version).toBe(BACKUP_VERSION);
    expect(raw.habit).toEqual({ dailyXp: habit.dailyXp, reflectionXp: habit.reflectionXp, entryXp: habit.entryXp, frozenDays: habit.frozenDays, settledThrough: habit.settledThrough, headStart: 0 });
    expect(parsed(JSON.stringify(raw)).habit).toEqual({ ...habit, welcomeBackSeenOn: null });
  });

  it('leaves the field out when there is no habit record, and reads files without it', () => {
    const raw = JSON.parse(createBackup({ journal: [], bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: [], learning: null }));
    expect('habit' in raw).toBe(false);
    expect(parsed(JSON.stringify(raw)).habit).toBeNull();
  });

  it('sanitises the habit part of a file', () => {
    const raw = JSON.parse(createBackup({ journal: [], bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: [], learning: null }));
    raw.habit = { dailyXp: { '2026-11-01': 5, bad: 3, '2026-11-02': -1 }, frozenDays: ['nope'], settledThrough: 7 };
    expect(parsed(JSON.stringify(raw)).habit).toEqual({ dailyXp: { '2026-11-01': 5 }, reflectionXp: {}, entryXp: {}, frozenDays: [], settledThrough: null, welcomeBackSeenOn: null, headStart: null });
  });

  it('keeps the format at version 1, so older Wize restores everything else', () => {
    const raw = JSON.parse(createBackup({ journal: [entry({ reflect: 'x' })], bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: [], learning: null, habit }));
    expect(raw.version).toBe(1);
    delete raw.habit;
    expect(parsed(JSON.stringify(raw)).journal).toHaveLength(1);
  });

  it('merges by the higher XP per day and counts the days it adds', () => {
    const here: HabitRecord = { dailyXp: { '2026-11-01': 20 }, reflectionXp: {}, entryXp: {}, frozenDays: [], settledThrough: '2026-11-09', welcomeBackSeenOn: TODAY, headStart: 0 };
    const backup = parsed(createBackup({ journal: [], bookmarks: [], preferences: null, scenarioProgress: [], learning: null, habit }));
    const plan = planRestore(current(here), backup, TODAY);
    expect(plan.habit.dailyXp).toEqual({ '2026-11-01': 20, '2026-11-02': 4 });
    expect(plan.habit.frozenDays).toEqual(['2026-10-30']);
    expect(plan.habit.welcomeBackSeenOn).toBe(TODAY);
    expect(plan.summary.practiceDaysAdded).toBe(2); // 2 November's exercises and 3 November's reflection
    expect(isEmptyPlan(plan)).toBe(false);
  });

  it('keeps this device’s habit record for a file without one', () => {
    const base = parsed(createBackup({ journal: [], bookmarks: [], preferences: null, scenarioProgress: [], learning: null }));
    const plan = planRestore(current(habit), base, TODAY);
    expect(plan.habit).toBe(habit);
    expect(plan.summary.practiceDaysAdded).toBe(0);
    expect(planRestore(current(), base, TODAY).habit).toEqual(emptyHabitRecord());
  });

  it('applies the habit record with the rest, and rolls it back if a later write fails', () => {
    const kv = createMemoryStore();
    const stores = { ...storesFor(kv), habit: createHabitStore(kv) };
    const backup = parsed(createBackup({ journal: [entry({ reflect: 'x' })], bookmarks: [], preferences: null, scenarioProgress: [], learning: null, habit }));
    applyRestore(stores, planRestore(current(stores.habit.repository.getSnapshot()), backup, TODAY));
    expect(createHabitStore(kv).repository.getSnapshot().dailyXp).toEqual(habit.dailyXp);

    const failing = createMemoryStore();
    const failingStores = { ...storesFor(failing), habit: createHabitStore(failing) };
    const plan = planRestore(current(failingStores.habit.repository.getSnapshot()), { ...backup, preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' } }, TODAY);
    const set = failing.set;
    failing.set = (k, v) => {
      if (k === 'wize.preferences') throw new Error('quota');
      set(k, v);
    };
    expect(() => applyRestore(failingStores, plan)).toThrow('quota');
    expect(failingStores.habit.repository.getSnapshot()).toEqual({ ...emptyHabitRecord(), headStart: null });
  });

  it('keeps this device’s daily goal when the file was made before the daily goal existed', () => {
    const here = { ...current(), preferences: { ...DEFAULT_PREFERENCES, dailyGoal: 'full' as const } };
    const raw = JSON.parse(createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' }, scenarioProgress: [], learning: null }));
    delete raw.preferences.dailyGoal;
    const old = parsed(JSON.stringify(raw));
    expect(old.noDailyGoal).toBe(true);
    expect(planRestore(here, old, TODAY).preferences).toMatchObject({ theme: 'dark', dailyGoal: 'full' });

    const withGoal = parsed(createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, dailyGoal: 'gentle' }, scenarioProgress: [], learning: null }));
    expect(withGoal.noDailyGoal).toBeUndefined();
    expect(planRestore(here, withGoal, TODAY).preferences?.dailyGoal).toBe('gentle');
  });
  it('carries reminder settings, and keeps this device’s when the file was made before reminders existed', () => {
    const here = { ...current(), preferences: { ...DEFAULT_PREFERENCES, reminders: { enabled: true, time: '07:15' } } };
    const raw = JSON.parse(createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' }, scenarioProgress: [], learning: null }));
    delete raw.preferences.reminders;
    delete raw.preferences.reminderOfferClosed;
    const old = parsed(JSON.stringify(raw));
    expect(old.noReminders).toBe(true);
    expect(planRestore(here, old, TODAY).preferences).toMatchObject({ theme: 'dark', reminders: { enabled: true, time: '07:15' } });

    const withReminders = parsed(
      createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, reminders: { enabled: true, time: '21:00' } }, scenarioProgress: [], learning: null }),
    );
    expect(withReminders.noReminders).toBeUndefined();
    expect(withReminders.preferences?.reminders).toEqual({ enabled: true, time: '21:00' });
    const plan = planRestore(current(), withReminders, TODAY);
    expect(plan.summary.preferencesChanged).toBe(true);
    expect(plan.preferences?.reminders).toEqual({ enabled: true, time: '21:00' });
  });

  it('carries onboarding answers and the starting level, and keeps this device’s when the file was made before them (S10)', () => {
    const level = {
      goal: 'character',
      familiarity: 'some',
      startingDifficulty: 3,
      startingDifficultySetAt: '2026-12-01T09:00:00.000Z',
      levelCheckpoint: { level: 2, at: '2026-12-03T09:00:00.000Z' },
    } as const;
    const here = { ...current(), preferences: { ...DEFAULT_PREFERENCES, ...level } };
    const raw = JSON.parse(createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' }, scenarioProgress: [], learning: null }));
    for (const key of ['goal', 'familiarity', 'startingDifficulty', 'startingDifficultySetAt', 'levelCheckpoint']) delete raw.preferences[key];
    const old = parsed(JSON.stringify(raw));
    expect(old.noLevel).toBe(true);
    expect(planRestore(here, old, TODAY).preferences).toMatchObject({ theme: 'dark', ...level });

    const withLevel = parsed(createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, ...level }, scenarioProgress: [], learning: null }));
    expect(withLevel.noLevel).toBeUndefined();
    expect(withLevel.preferences).toMatchObject(level);
    const plan = planRestore(current(), withLevel, TODAY);
    expect(plan.summary.preferencesChanged).toBe(true);
    expect(plan.preferences).toMatchObject(level);
  });

  it('carries the character’s look, keeps this device’s when the file was made before it, and never forgets items already looked at', () => {
    const look = { outfit: 'cloak', skinTone: 'tone-4', hairStyle: 'curly', hairColour: 'grey' } as const;
    const here = { ...current(), preferences: { ...DEFAULT_PREFERENCES, ...look, itemsSeen: ['scarf', 'cloak'] as ItemId[] } };
    const raw = JSON.parse(createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' }, scenarioProgress: [], learning: null }));
    for (const key of ['outfit', 'skinTone', 'hairStyle', 'hairColour', 'itemsSeen']) delete raw.preferences[key];
    const old = parsed(JSON.stringify(raw));
    expect(old.noCharacter).toBe(true);
    expect(planRestore(here, old, TODAY).preferences).toMatchObject({ theme: 'dark', ...look, itemsSeen: ['scarf', 'cloak'] });

    const withLook = parsed(createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, outfit: 'shawl', itemsSeen: ['shawl'] }, scenarioProgress: [], learning: null }));
    expect(withLook.noCharacter).toBeUndefined();
    const plan = planRestore(here, withLook, TODAY);
    expect(plan.preferences).toMatchObject({ outfit: 'shawl', skinTone: 'tone-2', itemsSeen: ['scarf', 'cloak', 'shawl'] });

    // The "looked at" mark alone is not a change worth restoring.
    const onlySeen = parsed(createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, itemsSeen: ['scarf'] }, scenarioProgress: [], learning: null }));
    expect(planRestore(current(), onlySeen, TODAY).summary.preferencesChanged).toBe(false);
  });

  it('carries accessories and backgrounds, and keeps this device’s when the file was made before them', () => {
    const worn = { accessory: 'owl', backdrop: 'vineyard' } as const;
    const file = createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, ...worn, outfit: 'cloak' }, scenarioProgress: [], learning: null });
    expect(planRestore(current(), parsed(file), TODAY).preferences).toMatchObject(worn);
    const raw = JSON.parse(file);
    for (const key of ['accessory', 'backdrop', 'itemsSeen']) delete raw.preferences[key];
    const here = { ...current(), preferences: { ...DEFAULT_PREFERENCES, accessory: 'sparrow' as const } };
    expect(planRestore(here, parsed(JSON.stringify(raw)), TODAY).preferences).toMatchObject({ outfit: 'cloak', accessory: 'sparrow', backdrop: null });
  });

  it('carries the level: the head start in a new file, or worked out from the XP in an old one', () => {
    const old: HabitRecord = { ...emptyHabitRecord(), dailyXp: { '2026-11-01': 3100 }, headStart: null };
    const file = (h: HabitRecord) => createBackup({ journal: [], bookmarks: [], preferences: null, scenarioProgress: [], learning: null, habit: h });
    expect('headStart' in JSON.parse(file(old)).habit).toBe(false);
    const here = current(emptyHabitRecord());
    for (const h of [old, { ...old, headStart: 610 }]) {
      const plan = planRestore(here, parsed(file(h)), TODAY);
      expect(plan.habit).toMatchObject({ dailyXp: old.dailyXp, headStart: 610 });
      // And once restored, the same file has nothing more to bring.
      expect(isEmptyPlan(planRestore(current(plan.habit), parsed(file(h)), TODAY))).toBe(true);
    }
    // Someone who began on the new levels carries no head start.
    expect(planRestore(here, parsed(file({ ...old, headStart: 0 })), TODAY).habit.headStart).toBe(0);
    // A file from before the habit system: worked out from the reflections in it.
    const journal = Array.from({ length: 100 }, (_, i) => ({ ...entry({ understand: 'x', reflect: 'x', act: 'x' }), id: `je_old${i}`, proverbId: `prov-${i}`, writtenOn: '2026-11-01' }));
    const before = JSON.parse(createBackup({ journal, bookmarks: [], preferences: null, scenarioProgress: [], learning: null }));
    delete before.habit;
    expect(planRestore(here, parsed(JSON.stringify(before)), TODAY).habit.headStart).toBe(headStartFor(1500));
    // The same XP on both sides, but only the file remembers the level: worth restoring, and said.
    const plan = planRestore(current({ ...old, headStart: 0 }), parsed(file({ ...old, headStart: 610 })), TODAY);
    expect(plan.summary).toMatchObject({ practiceDaysAdded: 0, levelRaised: true });
    expect(isEmptyPlan(plan)).toBe(false);
  });

  it('carries the day each achievement was reached, keeps the earlier, and grants none twice', () => {
    const file = createBackup({ journal: [], bookmarks: [], preferences: null, scenarioProgress: [], learning: null, achievements: { 'run-30': '2026-11-01', 'first-lesson': '2026-11-02', 'full-week': '2026-12-01' } });
    const raw = JSON.parse(file);
    raw.achievements['gold-medal'] = '2026-11-01';
    raw.achievements['first-review'] = 'yesterday';
    const kv = createMemoryStore();
    const stores = { ...storesFor(kv), achievements: createAchievementStore(kv) };
    stores.achievements.start(['first-lesson', 'full-week'], '2026-11-20');
    const planNow = () => planRestore({ ...current(), achievements: stores.achievements.repository.sync() }, parsed(JSON.stringify(raw)), TODAY);
    const plan = planNow();
    expect(plan.summary.achievementsAdded).toBe(1);
    expect(isEmptyPlan(plan)).toBe(false);
    applyRestore(stores, plan);
    expect(createAchievementStore(kv).repository.getSnapshot()).toMatchObject({ seen: { 'run-30': '2026-11-01', 'first-lesson': '2026-11-02', 'full-week': '2026-11-20' }, started: true });
    expect(planNow().achievements).toBeNull();
    expect(stores.achievements.claim(['run-30'], TODAY)).toEqual([]);
    // A file from before this holds none, and takes none away.
    delete raw.achievements;
    expect(planNow().achievements).toBeNull();
  });

  it('carries the name, and keeps this device’s when the file has none', () => {
    const here = { ...current(), preferences: { ...DEFAULT_PREFERENCES, name: 'Ruth' } };
    const raw = JSON.parse(createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, theme: 'dark' }, scenarioProgress: [], learning: null }));
    delete raw.preferences.name;
    expect(planRestore(here, parsed(JSON.stringify(raw)), TODAY).preferences).toMatchObject({ theme: 'dark', name: 'Ruth' });

    const unnamed = parsed(createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, theme: 'dark', name: null }, scenarioProgress: [], learning: null }));
    expect(planRestore(here, unnamed, TODAY).preferences).toMatchObject({ theme: 'dark', name: 'Ruth' });

    const named = parsed(createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, name: 'Naomi' }, scenarioProgress: [], learning: null }));
    expect(planRestore(here, named, TODAY)).toMatchObject({ preferences: { name: 'Naomi' }, summary: { preferencesChanged: true } });
  });

  it('compares reminders by value, and never counts or reopens the reminder offer flag', () => {
    const here = { ...current(), preferences: { ...DEFAULT_PREFERENCES, reminders: { enabled: true, time: '08:00' }, reminderOfferClosed: true } };
    const same = parsed(
      createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, reminders: { enabled: true, time: '08:00' } }, scenarioProgress: [], learning: null }),
    );
    const plan = planRestore(here, same, TODAY);
    expect(plan.summary.preferencesChanged).toBe(false);
    expect(isEmptyPlan(plan)).toBe(true);
    const changed = parsed(
      createBackup({ journal: [], bookmarks: [], preferences: { ...DEFAULT_PREFERENCES, theme: 'dark', reminders: { enabled: true, time: '08:00' } }, scenarioProgress: [], learning: null }),
    );
    expect(planRestore(here, changed, TODAY).preferences?.reminderOfferClosed).toBe(true);
  });
});

describe('backup: every part together (version 1)', () => {
  const learning: LearningRecord = {
    attempts: [{ id: 'lesson:2026-11-01#i1', proverbId: 'prov-15-1', kind: 'meaning', correct: true, answeredAt: AT_ISO, dateKey: '2026-11-01' }],
    mastery: {
      'prov-15-1': { proverbId: 'prov-15-1', box: 1, due: '2026-11-02', lastPractisedOn: '2026-11-01', correctCount: 1, missedCount: 0, updatedAt: AT_ISO },
    },
    seed: null,
  };
  const habit: HabitRecord = { ...emptyHabitRecord(), dailyXp: { '2026-11-01': 7 }, settledThrough: '2026-11-01' };
  const fullStores = (kv: KeyValueStore) => ({ ...storesFor(kv), habit: createHabitStore(kv) });
  const currentOf = (s: ReturnType<typeof fullStores>) => ({
    journal: s.journal.repository.getSnapshot(),
    bookmarks: s.bookmarks.repository.getSnapshot(),
    preferences: s.preferences.repository.getSnapshot(),
    scenarioProgress: s.scenarioProgress.repository.getSnapshot(),
    learning: s.learning.repository.getSnapshot(),
    habit: s.habit.repository.getSnapshot(),
  });

  it('carries learning, habit, sounds, the daily goal and reminders to a new device', () => {
    const preferences = { ...DEFAULT_PREFERENCES, sounds: true, dailyGoal: 'full' as const, reminders: { enabled: true, time: '07:30' } };
    const raw = JSON.parse(createBackup({ journal: [entry({ reflect: 'x' })], bookmarks: [], preferences, scenarioProgress: [], learning, habit }));
    expect(raw.version).toBe(1);
    expect(raw.preferences).toMatchObject({ sounds: true, dailyGoal: 'full', reminders: { enabled: true, time: '07:30' } });

    const kv = createMemoryStore();
    const target = fullStores(kv);
    applyRestore(target, planRestore(currentOf(target), parsed(JSON.stringify(raw)), TODAY));

    const reopened = fullStores(kv);
    expect(reopened.preferences.repository.getSnapshot()).toMatchObject({ sounds: true, dailyGoal: 'full', reminders: { enabled: true, time: '07:30' } });
    expect(reopened.learning.repository.getSnapshot().attempts.map((a) => a.id)).toEqual(['lesson:2026-11-01#i1']);
    expect(reopened.learning.repository.getSnapshot().mastery['prov-15-1']?.box).toBe(1);
    expect(reopened.habit.repository.getSnapshot().dailyXp['2026-11-01']).toBe(7);
  });

  it('restores an older backup (no learning, habit, sounds, goal or reminders) without losing this device’s choices', () => {
    const kv = createMemoryStore();
    const target = fullStores(kv);
    target.preferences.update({ sounds: true, dailyGoal: 'gentle', reminders: { enabled: true, time: '21:00' } });
    const old = JSON.stringify({
      app: 'wize',
      kind: 'wize-backup',
      version: 1,
      journal: [entry({ reflect: 'from an older Wize' })],
      bookmarks: [],
      preferences: { translationId: 'web', readingSize: 'large', theme: 'dark' },
      scenarioProgress: [],
    });
    const backup = parsed(old);
    expect(backup).toMatchObject({ learning: null, habit: null, noSounds: true, noDailyGoal: true, noReminders: true });
    applyRestore(target, planRestore(currentOf(target), backup, TODAY));

    const reopened = fullStores(kv);
    expect(reopened.preferences.repository.getSnapshot()).toMatchObject({
      theme: 'dark',
      readingSize: 'large',
      sounds: true,
      dailyGoal: 'gentle',
      reminders: { enabled: true, time: '21:00' },
    });
    expect(reopened.journal.list()).toHaveLength(1);
    // The entry it brought in is seeded into the learning record.
    expect(Object.keys(reopened.learning.repository.getSnapshot().mastery)).toContain('prov-15-1');
  });
});

describe('how a plan went, in storage and backups', () => {
  const planned = entry({ act: 'Call Sam back.' });
  const answered: JournalEntry = { ...planned, followThrough: { outcome: 'tried', on: '2026-11-02' } };

  it('is kept when well formed, and dropped when malformed or the entry has no plan', () => {
    const clean = journalSpec.sanitize({ [answered.id]: answered });
    expect(clean[answered.id]?.followThrough).toEqual({ outcome: 'tried', on: '2026-11-02' });
    const odd = journalSpec.sanitize({
      a: { ...answered, id: 'a', followThrough: { outcome: 'done', on: '2026-11-02' } },
      b: { ...answered, id: 'b', followThrough: { outcome: 'tried', on: 'yesterday' } },
      c: { ...answered, id: 'c', answers: { ...answered.answers, act: '  ' } },
    });
    expect(Object.values(odd).map((e) => e.followThrough)).toEqual([undefined, undefined, undefined]);
    // An entry from before follow-through still loads as it was.
    expect(journalSpec.sanitize({ [planned.id]: planned })[planned.id]).toEqual(planned);
  });

  it('travels in a backup, and a restore adds an answer this device does not have without touching the writing', () => {
    const backup = parsed(createBackup({ journal: [answered], bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: [], learning: emptyLearningRecord() }));
    expect(backup.journal[0]?.followThrough).toEqual(answered.followThrough);

    const plan = planRestore(
      { journal: { [planned.id]: planned }, bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: {}, learning: emptyLearningRecord() },
      backup,
      TODAY,
    );
    expect(plan.journal[planned.id]).toEqual(answered);
    // An answer already here is never replaced by an older copy without one.
    const keep = planRestore(
      { journal: { [answered.id]: answered }, bookmarks: [], preferences: DEFAULT_PREFERENCES, scenarioProgress: {}, learning: emptyLearningRecord() },
      { ...backup, journal: [planned] },
      TODAY,
    );
    expect(keep.journal[answered.id]).toEqual(answered);
  });
});
