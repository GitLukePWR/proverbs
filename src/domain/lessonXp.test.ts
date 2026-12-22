import { describe, expect, it } from 'vitest';
import { lessonXp, xpForLesson } from './habit';
import { EXERCISE_XP_PER_DAY } from './progression';

describe('lessonXp: what a lesson added within the daily cap', () => {
  const at = (minute: number) => new Date(Date.UTC(2026, 11, 8, 9, minute)).toISOString();
  const attempt = (lessonId: string, minute: number, correct: boolean | null = true) => ({
    id: `${lessonId}#${minute}`,
    lessonId,
    correct,
    dateKey: '2026-12-08',
    answeredAt: at(minute),
  });

  it('is the full XP while the day is under the cap', () => {
    const attempts = [attempt('a', 0), attempt('a', 1, false), attempt('b', 2)];
    expect(lessonXp('a', attempts)).toEqual({ earned: 3, credited: 3 });
    expect(xpForLesson('a', attempts)).toBe(3);
  });

  it('counts only the room left under the cap when the lesson started', () => {
    // 19 earlier answers at 2 XP = 38, so only 2 of a later lesson's 6 XP count.
    const earlier = Array.from({ length: 19 }, (_, i) => attempt('earlier', i));
    const later = [attempt('later', 30), attempt('later', 31), attempt('later', 32)];
    expect(lessonXp('later', [...later, ...earlier])).toEqual({ earned: 6, credited: 2 });
  });

  it('credits nothing once the day is full, though the answers are still worth XP', () => {
    const earlier = Array.from({ length: 20 }, (_, i) => attempt('earlier', i));
    expect(EXERCISE_XP_PER_DAY).toBe(40);
    expect(lessonXp('later', [...earlier, attempt('later', 40)])).toEqual({ earned: 2, credited: 0 });
    expect(lessonXp('none', earlier)).toEqual({ earned: 0, credited: 0 });
  });

  it('counts each day against its own cap', () => {
    const full = Array.from({ length: 20 }, (_, i) => attempt('earlier', i));
    const nextDay = { ...attempt('later', 50), dateKey: '2026-12-09', answeredAt: new Date(Date.UTC(2026, 11, 9, 9)).toISOString() };
    expect(lessonXp('later', [...full, nextDay])).toEqual({ earned: 2, credited: 2 });
  });
});
