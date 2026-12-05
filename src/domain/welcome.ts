/**
 * Whether Today should open with the first-run welcome. Decided once when the
 * screen opens, so the panel never vanishes from above the journal while
 * someone is typing their first reflection.
 *
 * Shown on today's page only, until the user closes it. Anyone who has already
 * used Wize here (a reflection, a saved proverb or an explored scenario,
 * including restored ones) is not a new user.
 */
export function shouldShowWelcome({ dismissed, hasUsedWize, isToday }: { dismissed: boolean; hasUsedWize: boolean; isToday: boolean }): boolean {
  return isToday && !dismissed && !hasUsedWize;
}
