import { describe, expect, it } from 'vitest';
import { isSessionComplete, isSessionStep, nextStep, previousStep, resumeStep, returnStep, SESSION_STEPS } from './session';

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

describe('returning to the session', () => {
  it('goes back to the step the user was last on, even when progress would resume elsewhere', () => {
    // Half-way through writing: progress counts the day as reflected, but the writer was on Reflect.
    expect(returnStep('reflect', { reflected: true, practised: true })).toBe('reflect');
    expect(returnStep('practise', { reflected: false, practised: false })).toBe('practise');
  });

  it('resumes from progress when there is no step to go back to', () => {
    expect(returnStep(undefined, { reflected: true, practised: false })).toBe('done');
    expect(returnStep(undefined, { reflected: false, practised: false })).toBe('read');
  });
});
