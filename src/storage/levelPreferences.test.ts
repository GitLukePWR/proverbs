import { describe, expect, it } from 'vitest';
import { createMemoryStore } from './kv';
import { createPreferencesStore } from './preferencesStore';
import { createReviewStore } from './reviewStore';

/** S10: onboarding answers and the starting level in preferences; the difficulty kept with a review session. */
describe('level preferences', () => {
  const load = (data: unknown) => createPreferencesStore(createMemoryStore({ 'wize.preferences': JSON.stringify({ version: 1, data }) })).repository.getSnapshot();

  it('loads older preferences with no answers and no starting level, without a version bump', () => {
    expect(load({ theme: 'dark', welcomeDismissed: true })).toMatchObject({ theme: 'dark', welcomeDismissed: true, goal: null, familiarity: null, startingDifficulty: null, startingDifficultySetAt: null });
  });

  it('keeps valid answers and levels', () => {
    const data = { goal: 'relationships', familiarity: 'well', startingDifficulty: 1, startingDifficultySetAt: '2026-12-08T10:00:00.000Z' };
    expect(load(data)).toMatchObject(data);
  });

  it('drops anything invalid back to the defaults', () => {
    expect(load({ goal: 'fame', familiarity: 'expert', startingDifficulty: 4, startingDifficultySetAt: 'yesterday' })).toMatchObject({
      goal: null,
      familiarity: null,
      startingDifficulty: null,
      startingDifficultySetAt: null,
    });
    expect(load({ startingDifficulty: '2', startingDifficultySetAt: 12 })).toMatchObject({ startingDifficulty: null, startingDifficultySetAt: null });
  });

  it('keeps a valid level checkpoint and drops a broken one', () => {
    expect(load({ levelCheckpoint: { level: 3, at: '2026-12-08T10:00:00.000Z' } }).levelCheckpoint).toEqual({ level: 3, at: '2026-12-08T10:00:00.000Z' });
    expect(load({ levelCheckpoint: { level: 9, at: '2026-12-08T10:00:00.000Z' } }).levelCheckpoint).toBeNull();
    expect(load({}).levelCheckpoint).toBeNull();
  });

  it('saves and reads back what onboarding chose', () => {
    const kv = createMemoryStore();
    createPreferencesStore(kv).update({ goal: 'decisions', familiarity: 'new', startingDifficulty: 2, startingDifficultySetAt: '2026-12-08T10:00:00.000Z' });
    expect(createPreferencesStore(kv).repository.getSnapshot()).toMatchObject({ goal: 'decisions', familiarity: 'new', startingDifficulty: 2 });
  });
});

describe('review session difficulty', () => {
  const session = { id: 'review:2026-12-08:abc', date: '2026-12-08', startedAt: '2026-12-08T10:00:00.000Z', proverbs: [{ proverbId: 'prov-15-1', box: 2 }] };
  const load = (stored: unknown) => createReviewStore(createMemoryStore({ 'wize.review': JSON.stringify({ version: 1, data: { session: stored } }) })).repository.getSnapshot().session;

  it('keeps a stored difficulty', () => {
    expect(load({ ...session, difficulty: 3 })?.difficulty).toBe(3);
  });

  it('loads a session from before S10 (or with a bad value) with none, so it stays standard', () => {
    expect(load(session)).toEqual(session);
    expect(load({ ...session, difficulty: 5 })).toEqual(session);
  });
});
