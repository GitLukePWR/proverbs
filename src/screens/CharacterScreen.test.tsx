import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import { addDays, toDateKey } from '../domain/dates';
import { emptyHabitRecord } from '../domain/habit';
import { emptyLearningRecord } from '../domain/learning';
import { useItemUnlocks } from '../hooks/useCharacter';
import { noteAchievementsQuietly } from '../hooks/useProgress';
import { DEFAULT_PREFERENCES } from '../storage/preferencesStore';
import { CharacterScreen } from './CharacterScreen';

/** Stored XP spread over past days (40 a day), so the level is what the test needs. */
function withXp(total: number) {
  const today = toDateKey(new Date());
  const dailyXp: Record<string, number> = {};
  for (let i = 1, left = total; left > 0; i++, left -= 40) dailyXp[addDays(today, -i)] = Math.min(40, left);
  act(() => services.habit.repository.commit({ ...emptyHabitRecord(), dailyXp }));
}

function reset() {
  act(() => {
    services.journal.clear();
    services.scenarioProgress.clear();
    services.learning.repository.commit(emptyLearningRecord());
    services.achievements.reset();
    services.habit.repository.commit(emptyHabitRecord());
    services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, focusTopics: [] });
  });
}

function setup() {
  const user = userEvent.setup();
  const router = createMemoryRouter(
    [
      { path: '/profile', element: <h1>Profile</h1> },
      { path: '/profile/character', element: <CharacterScreen /> },
    ],
    { initialEntries: ['/profile/character'] },
  );
  render(<RouterProvider router={router} />);
  return { user };
}

const tile = (name: RegExp) => screen.getByRole('button', { name });

describe('CharacterScreen', () => {
  beforeEach(reset);

  it('starts a new user in the linen tunic, with every other outfit locked and its level shown', () => {
    setup();
    expect(tile(/^Linen tunic, wearing$/)).toHaveAttribute('aria-pressed', 'true');
    expect(tile(/^Morning scarf, locked, unlocks at Level 2 · Listener$/)).toBeInTheDocument();
    expect(screen.getByText('1 of 20 unlocked')).toBeInTheDocument();
    expect(screen.getByText('Wearing now')).toBeInTheDocument();
  });

  it('previews a locked outfit with what unlocks it, and offers no way to wear it', async () => {
    const { user } = setup();
    await user.click(tile(/^Traveller’s cloak/));
    expect(tile(/^Traveller’s cloak/)).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'Traveller’s cloak' })).toBeInTheDocument();
    expect(screen.getByText(/Unlocks at Level 3 · Seeker\. 80 XP to go/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Wear this' })).toBeNull();
    expect(services.preferences.repository.getSnapshot().outfit).toBe('linen');
  });

  it('wears an unlocked outfit at once, says so, and keeps it', async () => {
    withXp(100);
    const { user } = setup();
    await user.click(tile(/^Traveller’s cloak, unlocked/));
    await user.click(screen.getByRole('button', { name: 'Wear this' }));
    expect(services.preferences.repository.getSnapshot().outfit).toBe('cloak');
    expect(screen.getByTestId('character-announcement')).toHaveTextContent('Now wearing the Traveller’s cloak.');
    expect(tile(/^Traveller’s cloak, wearing$/)).toBeInTheDocument();
    expect(document.querySelector('[data-character-preview] svg')).toHaveAttribute('data-character', 'cloak');
  });

  it('marks new outfits for this visit, and notes them as seen', () => {
    withXp(100);
    setup();
    expect(tile(/^Morning scarf, unlocked, new$/)).toBeInTheDocument();
    expect(services.preferences.repository.getSnapshot().itemsSeen).toEqual(['scarf', 'cloak']);
  });

  it('says how each kind of locked item unlocks, by level or by achievement', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('tab', { name: 'Accessories' }));
    expect(screen.getByText('0 of 14 unlocked')).toBeInTheDocument();
    await user.click(tile(/^Round spectacles, locked, unlocks at Level 6 · Wayfarer$/));
    expect(screen.getByText('Everyday accessory')).toBeInTheDocument();
    expect(screen.getByText(/Unlocks at Level 6 · Wayfarer\. 500 XP to go/)).toBeInTheDocument();
    await user.click(tile(/^Ember pin, locked, unlocks with the achievement “Thirty days running”$/));
    expect(document.querySelector('[data-character-status="locked"]')).toHaveTextContent('Unlocks with the achievement “Thirty days running”. Practise on thirty days in a row. A streak freeze keeps a run going.');
    expect(screen.queryByRole('button', { name: 'Wear this' })).toBeNull();
  });

  it('puts on an accessory and a background with the outfit, and takes each off again', async () => {
    withXp(1300);
    act(() => services.preferences.update({ outfit: 'cloak' }));
    const { user } = setup();
    await user.click(screen.getByRole('tab', { name: /^Accessories/ }));
    await user.click(tile(/^Round spectacles, unlocked, new$/));
    await user.click(screen.getByRole('button', { name: 'Wear this' }));
    await user.click(screen.getByRole('tab', { name: /^Backgrounds/ }));
    await user.click(tile(/^Olive grove/));
    await user.click(screen.getByRole('button', { name: 'Use this' }));
    const stored = () => services.preferences.repository.getSnapshot();
    expect(stored()).toMatchObject({ outfit: 'cloak', accessory: 'spectacles', backdrop: 'olive-grove' });
    expect(document.querySelector('[data-character-preview] svg')).toHaveAttribute('data-accessory', 'spectacles');
    await user.click(screen.getByRole('button', { name: 'Use a plain background' }));
    expect(stored()).toMatchObject({ outfit: 'cloak', accessory: 'spectacles', backdrop: null });
    await user.click(screen.getByRole('tab', { name: 'Accessories' }));
    await user.click(tile(/^Round spectacles, wearing$/));
    await user.click(screen.getByRole('button', { name: 'Take it off' }));
    expect(screen.getByRole('heading', { name: 'Round spectacles' })).toHaveFocus();
    expect(stored()).toMatchObject({ outfit: 'cloak', accessory: null });
    expect(screen.getByRole('button', { name: 'Wear this' })).toBeInTheDocument();
  });

  it('leaves out how far a run got once it is over', async () => {
    const today = toDateKey(new Date());
    const run = (from: number, n: number) => act(() => services.habit.repository.commit({ ...emptyHabitRecord(), dailyXp: Object.fromEntries(Array.from({ length: n }, (_, i) => [addDays(today, -from - i), 5])) }));
    run(0, 20);
    const { user } = setup();
    await user.click(screen.getByRole('tab', { name: /^Accessories/ }));
    await user.click(tile(/^Ember pin/));
    const status = () => document.querySelector('[data-character-status="locked"]');
    expect(status()).toHaveTextContent('20 of 30 so far.');
    run(10, 20);
    expect(status()).not.toHaveTextContent('so far');
  });

  it('opens on the one new item, in its own list, and counts what is new on the others', () => {
    withXp(200);
    act(() => services.preferences.update({ itemsSeen: ['scarf', 'cloak'] }));
    setup();
    expect(screen.getByRole('tab', { name: 'Backgrounds', selected: true })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Dawn hills' })).toBeInTheDocument();
    expect(tile(/^Dawn hills, unlocked, new$/)).toHaveAttribute('aria-pressed', 'true');
    expect(services.preferences.repository.getSnapshot().itemsSeen).toEqual(['scarf', 'cloak', 'dawn-hills']);
  });

  it('draws the default if a locked outfit was stored by hand', () => {
    act(() => services.preferences.update({ outfit: 'lamplight' }));
    setup();
    expect(tile(/^Linen tunic, wearing$/)).toBeInTheDocument();
  });

  it('changes the figure itself as soon as a choice is made, without touching the outfit or other settings', async () => {
    withXp(100);
    act(() => services.preferences.update({ outfit: 'scarf', theme: 'dark' }));
    const { user } = setup();
    await user.click(screen.getByRole('radio', { name: 'Deep' }));
    await user.click(screen.getByRole('radio', { name: 'Curly' }));
    await user.click(screen.getByRole('radio', { name: 'Grey' }));
    expect(services.preferences.repository.getSnapshot()).toMatchObject({ skinTone: 'tone-5', hairStyle: 'curly', hairColour: 'grey', outfit: 'scarf', theme: 'dark' });
  });
});

describe('useItemUnlocks', () => {
  beforeEach(reset);
  const watch = (quiet = false) => {
    const show = vi.fn();
    return { show, ...renderHook(({ quiet }) => useItemUnlocks(quiet, show), { initialProps: { quiet } }) };
  };

  it('says nothing about items already unlocked when the app opens', () => {
    withXp(1300);
    expect(watch().show).not.toHaveBeenCalled();
  });

  it('announces what a level-up unlocks, once, and holds it while quiet', () => {
    withXp(40);
    const { show, rerender } = watch(true);
    withXp(100);
    expect(show).not.toHaveBeenCalled();
    rerender({ quiet: false });
    expect(show).toHaveBeenCalledExactlyOnceWith('New outfit unlocked: Traveller’s cloak');
    withXp(120);
    expect(show).toHaveBeenCalledTimes(1);
    withXp(170);
    expect(show).toHaveBeenLastCalledWith('New background unlocked: Dawn hills');
  });

  it('announces what an achievement unlocks, once, though it is noted afterwards', () => {
    const { show } = watch();
    const today = toDateKey(new Date());
    act(() => services.achievements.claim(['run-30'], today));
    expect(show).toHaveBeenCalledExactlyOnceWith('New accessory unlocked: Ember pin');
    act(() => services.achievements.claim(['run-30', 'days-10'], today));
    expect(show).toHaveBeenCalledTimes(1);
  });

  it('does not announce what was already looked at', () => {
    withXp(40);
    const { show } = watch();
    act(() => services.preferences.update({ itemsSeen: ['scarf', 'cloak'] }));
    withXp(100);
    expect(show).not.toHaveBeenCalled();
  });

  it('leaves what a restored backup brings to the restore’s own message', () => {
    const { show } = watch();
    act(() => {
      noteAchievementsQuietly();
      withXp(1300);
    });
    expect(show).not.toHaveBeenCalled();
    withXp(1900);
    expect(show).toHaveBeenCalledExactlyOnceWith('New outfit unlocked: Evergreen hood');
  });
});
