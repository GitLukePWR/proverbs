/**
 * Where each setting lives. Settings is a menu (`/settings`) of short pages
 * (`/settings/<page>`). Links to one setting keep the form they had when
 * Settings was a single page (`/settings#daily-goal`), so old links and
 * bookmarks still land in the right place. No React, no browser APIs.
 */

export const SETTINGS_PAGES = ['name', 'appearance', 'practice', 'reminders', 'level', 'premium', 'data', 'privacy', 'about'] as const;
export type SettingsPage = (typeof SETTINGS_PAGES)[number];

export const isSettingsPage = (value: unknown): value is SettingsPage => (SETTINGS_PAGES as readonly unknown[]).includes(value);

/** The settings inside a page that have their own link. */
export const DAILY_GOAL_ID = 'daily-goal';
export const FOCUS_AREAS_ID = 'focus-areas';

/**
 * The page a `/settings#…` link means, or null for the menu itself (no
 * fragment, or one that names nothing).
 */
export function settingsPathFor(hash: string): string | null {
  const id = hash.replace(/^#/, '');
  if (id === DAILY_GOAL_ID || id === FOCUS_AREAS_ID) return `/settings/practice#${id}`;
  return isSettingsPage(id) ? `/settings/${id}` : null;
}
