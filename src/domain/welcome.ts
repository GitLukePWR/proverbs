/**
 * Whether opening Today should start onboarding instead: only for someone
 * new, until they finish or skip it. Anyone who has already used Wize here
 * (a reflection, a saved proverb, a lesson, an explored scenario, restored
 * ones included) or set it up in Settings is never sent through it.
 */
export function shouldStartOnboarding({ dismissed, hasUsedWize, hasSetUp }: { dismissed: boolean; hasUsedWize: boolean; hasSetUp: boolean }): boolean {
  return !dismissed && !hasUsedWize && !hasSetUp;
}
