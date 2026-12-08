import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import { addDays, toDateKey } from '../domain/dates';
import { emptyHabitRecord } from '../domain/habit';
import { emptyLearningRecord } from '../domain/learning';
import { useOutfitUnlocks } from '../hooks/useCharacter';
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
    expect(screen.getByText('1 of 8 unlocked')).toBeInTheDocument();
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
    expect(services.preferences.repository.getSnapshot().outfitsSeenLevel).toBe(3);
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

describe('useOutfitUnlocks', () => {
  beforeEach(reset);

  it('says nothing about outfits already unlocked when the app opens', () => {
    const show = vi.fn();
    renderHook(() => useOutfitUnlocks(6, false, show));
    expect(show).not.toHaveBeenCalled();
  });

  it('announces an outfit a level-up unlocks, once, and holds it while quiet', () => {
    const show = vi.fn();
    const { rerender } = renderHook(({ level, quiet }) => useOutfitUnlocks(level, quiet, show), { initialProps: { level: 2, quiet: true } });
    rerender({ level: 3, quiet: true });
    expect(show).not.toHaveBeenCalled();
    rerender({ level: 3, quiet: false });
    expect(show).toHaveBeenCalledExactlyOnceWith('New outfit unlocked: Traveller’s cloak');
    rerender({ level: 4, quiet: false });
    expect(show).toHaveBeenCalledTimes(1);
  });

  it('does not announce what was already looked at', () => {
    const show = vi.fn();
    const { rerender } = renderHook(({ level }) => useOutfitUnlocks(level, false, show), { initialProps: { level: 2 } });
    act(() => services.preferences.update({ outfitsSeenLevel: 3 }));
    rerender({ level: 3 });
    expect(show).not.toHaveBeenCalled();
  });
});
