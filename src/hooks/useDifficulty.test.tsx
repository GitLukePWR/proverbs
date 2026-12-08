import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { services } from '../app/services';
import type { Attempt } from '../domain/learning';
import { DEFAULT_PREFERENCES } from '../storage/preferencesStore';
import { useAdaptiveLevel, useLevelCheckpointSync } from './useDifficulty';

const strongRun = (): Attempt[] =>
  Array.from({ length: 10 }, (_, i) => ({
    id: `lesson:prov-15-1:2:daily:2026-12-01#item${i}`,
    proverbId: 'prov-15-1',
    kind: 'meaning',
    correct: true,
    answeredAt: `2026-12-01T09:00:${String(i).padStart(2, '0')}.000Z`,
    dateKey: '2026-12-01',
    lessonId: 'lesson:prov-15-1:2:daily:2026-12-01',
  }));

beforeEach(() => {
  services.learning.clear();
  act(() => services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, focusTopics: [] }));
});

describe('useLevelCheckpointSync', () => {
  it('saves a move of the level as the checkpoint, then stays put', () => {
    act(() => services.learning.repository.commit({ ...services.learning.repository.getSnapshot(), attempts: strongRun() }));
    const { result } = renderHook(() => {
      useLevelCheckpointSync();
      return useAdaptiveLevel();
    });
    expect(result.current).toBe(3);
    expect(services.preferences.repository.getSnapshot().levelCheckpoint).toEqual({ level: 3, at: '2026-12-01T09:00:09.000Z' });

    // The answers that moved it are trimmed away: the level is kept.
    act(() => services.learning.repository.commit({ ...services.learning.repository.getSnapshot(), attempts: [] }));
    expect(result.current).toBe(3);
  });

  it('writes nothing while the level has not moved', () => {
    renderHook(() => useLevelCheckpointSync());
    expect(services.preferences.repository.getSnapshot().levelCheckpoint).toBeNull();
  });
});
