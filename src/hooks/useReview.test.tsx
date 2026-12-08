import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import { buildReview } from '../content/lessons';
import { reviewRequest } from '../domain/review';
import { DEFAULT_PREFERENCES } from '../storage/preferencesStore';
import { useReview } from './useReview';

const TODAY = '2026-12-08';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 11, 8, 9, 0, 0));
  services.learning.clear();
  services.review.clear();
  const record = services.learning.repository.getSnapshot();
  services.learning.repository.commit({
    ...record,
    mastery: {
      'prov-15-1': { proverbId: 'prov-15-1', box: 2, due: TODAY, lastPractisedOn: '2026-12-05', correctCount: 2, missedCount: 0, updatedAt: '2026-12-05T09:00:00.000Z' },
    },
  });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('useReview: a new session takes the adaptive level', () => {
  for (const level of [1, 3] as const) {
    it(`starts at ${level} when the learner's level is ${level}`, () => {
      act(() => services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, focusTopics: [], startingDifficulty: level, startingDifficultySetAt: '2026-12-01T09:00:00.000Z' }));
      const { result } = renderHook(() => useReview());
      let started: ReturnType<typeof result.current.start> | undefined;
      act(() => {
        started = result.current.start();
      });
      expect(started?.session?.difficulty).toBe(level);
      expect(services.review.repository.getSnapshot().session?.difficulty).toBe(level);
      expect(buildReview(reviewRequest(started!.session!)).difficulty).toBe(level);
    });
  }

  it('starts at Standard for someone who has told Wize nothing', () => {
    act(() => services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, focusTopics: [] }));
    const { result } = renderHook(() => useReview());
    let started: ReturnType<typeof result.current.start> | undefined;
    act(() => {
      started = result.current.start();
    });
    expect(started?.session?.difficulty).toBe(2);
  });
});
