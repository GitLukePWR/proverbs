import { describe, expect, it } from 'vitest';
import { isFullPage, screenMotion } from './navigation';
import { SETTINGS_PAGES, isSettingsPage, settingsPathFor } from './settings';

describe('settingsPathFor', () => {
  it('keeps every link from when Settings was one page', () => {
    expect(settingsPathFor('#daily-goal')).toBe('/settings/practice#daily-goal');
    expect(settingsPathFor('#focus-areas')).toBe('/settings/practice#focus-areas');
    expect(settingsPathFor('#reminders')).toBe('/settings/reminders');
    expect(settingsPathFor('#premium')).toBe('/settings/premium');
    expect(settingsPathFor('#level')).toBe('/settings/level');
    expect(settingsPathFor('#appearance')).toBe('/settings/appearance');
  });

  it('opens the menu for no fragment, or one that names nothing', () => {
    expect(settingsPathFor('')).toBeNull();
    expect(settingsPathFor('#')).toBeNull();
    expect(settingsPathFor('#no-such-setting')).toBeNull();
    expect(settingsPathFor('#constructor')).toBeNull();
  });
});

describe('the settings pages', () => {
  it('are full pages that slide in from the menu and back to it', () => {
    for (const page of SETTINGS_PAGES) {
      expect(isSettingsPage(page)).toBe(true);
      expect(isFullPage(`/settings/${page}`)).toBe(true);
      expect(screenMotion({ from: '/settings', to: `/settings/${page}`, action: 'PUSH' })).toBe('forward');
      expect(screenMotion({ from: `/settings/${page}`, to: '/settings', action: 'POP', steps: -1 })).toBe('back');
    }
    expect(isSettingsPage('daily-goal')).toBe(false);
  });
});
