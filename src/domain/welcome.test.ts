import { describe, expect, it } from 'vitest';
import { shouldShowWelcome } from './welcome';

describe('shouldShowWelcome', () => {
  it('greets a new user on today’s page', () => {
    expect(shouldShowWelcome({ dismissed: false, hasUsedWize: false, isToday: true })).toBe(true);
  });

  it('stays closed once dismissed', () => {
    expect(shouldShowWelcome({ dismissed: true, hasUsedWize: false, isToday: true })).toBe(false);
  });

  it('is not shown to anyone who has already used Wize', () => {
    expect(shouldShowWelcome({ dismissed: false, hasUsedWize: true, isToday: true })).toBe(false);
  });

  it('is not shown when looking back at an earlier day', () => {
    expect(shouldShowWelcome({ dismissed: false, hasUsedWize: false, isToday: false })).toBe(false);
  });
});
