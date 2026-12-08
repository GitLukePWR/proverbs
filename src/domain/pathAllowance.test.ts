import { describe, expect, it } from 'vitest';
import type { Attempt } from './learning';
import {
  FREE_PATH_LESSONS_PER_DAY,
  PATH_LIMIT_MESSAGE,
  pathLessonAllowance,
  pathRoundsStartedOn,
  pinnedTodayProverbId,
} from './path';

const attempt = (lessonId: string, proverbId: string, answeredAt: string, dateKey: string): Attempt => ({
  id: `${lessonId}#${answeredAt}`,
  proverbId,
  kind: 'meaning',
  correct: true,
  answeredAt,
  dateKey,
  lessonId,
});
const path = (p: string, round: number) => `lesson:${p}:2:path:${p}:${round}`;

describe('pathRoundsStartedOn', () => {
  it('counts distinct path rounds by the day of their first answer, never daily lessons or reviews', () => {
    const attempts = [
      attempt(path('a', 1), 'a', '2026-12-08T09:00:00Z', '2026-12-08'),
      attempt(path('a', 1), 'a', '2026-12-08T09:01:00Z', '2026-12-08'),
      attempt(path('a', 2), 'a', '2026-12-08T10:00:00Z', '2026-12-08'),
      // Started yesterday, finished today: counts for yesterday.
      attempt(path('b', 1), 'b', '2026-12-07T21:00:00Z', '2026-12-07'),
      attempt(path('b', 1), 'b', '2026-12-08T08:00:00Z', '2026-12-08'),
      attempt('lesson:c:2:daily:2026-12-08', 'c', '2026-12-08T07:00:00Z', '2026-12-08'),
      attempt('review:2026-12-08:abc', 'c', '2026-12-08T07:30:00Z', '2026-12-08'),
    ];
    expect([...pathRoundsStartedOn(attempts, '2026-12-08')].sort()).toEqual([path('a', 1), path('a', 2)]);
    expect([...pathRoundsStartedOn(attempts, '2026-12-07')]).toEqual([path('b', 1)]);
    expect(pathRoundsStartedOn([], '2026-12-08').size).toBe(0);
  });
});

describe('pathLessonAllowance', () => {
  it('gives free users two new rounds a day', () => {
    expect(FREE_PATH_LESSONS_PER_DAY).toBe(2);
    expect(pathLessonAllowance(false, 0)).toEqual({ unlimited: false, limit: 2, used: 0, remaining: 2, canStartNew: true });
    expect(pathLessonAllowance(false, 1)).toMatchObject({ remaining: 1, canStartNew: true });
    expect(pathLessonAllowance(false, 2)).toMatchObject({ remaining: 0, canStartNew: false });
    expect(pathLessonAllowance(false, 5)).toMatchObject({ remaining: 0, canStartNew: false });
  });

  it('is unlimited for premium', () => {
    expect(pathLessonAllowance(true, 40)).toEqual({ unlimited: true, limit: null, used: 40, remaining: null, canStartNew: true });
  });

  it('says so calmly at the limit', () => {
    expect(PATH_LIMIT_MESSAGE).toBe('You’ve had today’s 2 extra lessons. More tomorrow, or unlimited with Wize Premium.');
  });
});

describe('pinnedTodayProverbId', () => {
  const base = { today: '2026-12-08', entries: [], attempts: [], pick: 'pick', isKnown: (id: string) => id !== 'gone' };

  it('is the day’s pick before anything is done today', () => {
    expect(pinnedTodayProverbId(base)).toBe('pick');
  });

  it('is pinned by an entry written for today', () => {
    expect(pinnedTodayProverbId({ ...base, entries: [{ dailyDate: '2026-12-08', proverbId: 'written' }] })).toBe('written');
    expect(pinnedTodayProverbId({ ...base, entries: [{ dailyDate: '2026-12-07', proverbId: 'yesterday' }] })).toBe('pick');
  });

  it('is pinned by today’s lesson (its first answer), so changing focus areas mid-day changes nothing', () => {
    const attempts = [
      attempt('lesson:later:2:daily:2026-12-08', 'later', '2026-12-08T10:00:00Z', '2026-12-08'),
      attempt('lesson:first:2:daily:2026-12-08', 'first', '2026-12-08T09:00:00Z', '2026-12-08'),
      attempt('lesson:old:2:daily:2026-12-07', 'old', '2026-12-07T09:00:00Z', '2026-12-07'),
      attempt(path('p', 1), 'p', '2026-12-08T08:00:00Z', '2026-12-08'),
    ];
    expect(pinnedTodayProverbId({ ...base, attempts })).toBe('first');
    expect(pinnedTodayProverbId({ ...base, attempts, pick: 'another' })).toBe('first');
  });

  it('ignores proverbs no longer in the library', () => {
    expect(pinnedTodayProverbId({ ...base, entries: [{ dailyDate: '2026-12-08', proverbId: 'gone' }] })).toBe('pick');
  });
});
