import { describe, expect, it } from 'vitest';
import { isSessionComplete, isSessionStep, nextStep, previousStep, resumeStep, SESSION_STEPS, weekRhythm } from './session';

describe('daily session steps', () => {
  it('runs read → practise → reflect → done and stops at the ends', () => {
    expect(SESSION_STEPS).toEqual(['read', 'practise', 'reflect', 'done']);
    expect(nextStep('read')).toBe('practise');
    expect(nextStep('reflect')).toBe('done');
    expect(nextStep('done')).toBe('done');
    expect(previousStep('practise')).toBe('read');
    expect(previousStep('read')).toBe('read');
  });

  it('recognises valid steps only', () => {
    expect(isSessionStep('reflect')).toBe(true);
    expect(isSessionStep('finish')).toBe(false);
    expect(isSessionStep(null)).toBe(false);
  });

  it('counts a day as done once a reflection is written, with or without practice', () => {
    expect(isSessionComplete({ reflected: true, practised: false })).toBe(true);
    expect(isSessionComplete({ reflected: false, practised: true })).toBe(false);
  });

  it('resumes at the first unfinished step', () => {
    expect(resumeStep({ reflected: false, practised: false })).toBe('read');
    expect(resumeStep({ reflected: false, practised: true })).toBe('reflect');
    expect(resumeStep({ reflected: true, practised: false })).toBe('done');
  });
});

describe('weekly rhythm', () => {
  it('shows Monday to Sunday of the week, marking reflected and upcoming days', () => {
    // 2026-12-02 is a Wednesday.
    const week = weekRhythm(['2026-11-30', '2026-12-02', '2026-11-29'], '2026-12-02', '2026-12-02');
    expect(week.map((d) => d.date)).toEqual(['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
    expect(week.map((d) => d.reflected)).toEqual([true, false, true, false, false, false, false]);
    expect(week.map((d) => d.upcoming)).toEqual([false, false, false, true, true, true, true]);
  });

  it('treats Sunday as the end of the week', () => {
    const week = weekRhythm([], '2026-12-06', '2026-12-06');
    expect(week[0]?.date).toBe('2026-11-30');
    expect(week[6]?.date).toBe('2026-12-06');
  });

  it('marks nothing as upcoming when looking back at an earlier week', () => {
    expect(weekRhythm([], '2026-11-04', '2026-12-05').some((d) => d.upcoming)).toBe(false);
  });
});
