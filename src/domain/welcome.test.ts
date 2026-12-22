import { describe, expect, it } from 'vitest';
import { shouldStartOnboarding } from './welcome';

describe('shouldStartOnboarding', () => {
  const fresh = { dismissed: false, hasUsedWize: false, hasSetUp: false };
  it('starts setup for someone new', () => {
    expect(shouldStartOnboarding(fresh)).toBe(true);
  });
  it.each(['dismissed', 'hasUsedWize', 'hasSetUp'] as const)('never when %s', (reason) => {
    expect(shouldStartOnboarding({ ...fresh, [reason]: true })).toBe(false);
  });
});
