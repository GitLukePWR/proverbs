import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { services } from '../../app/services';
import { placementLesson } from '../../content/lessons';
import { toDateKey } from '../../domain/dates';
import type { ExerciseItem } from '../../domain/exercises';
import { LevelCheckScreen, WelcomeScreen } from '../../screens/WelcomeScreen';
import { SettingsPageScreen, SettingsScreen } from '../../screens/SettingsScreen';
import { DEFAULT_PREFERENCES } from '../../storage/preferencesStore';
import { ToastProvider } from '../Toast';

function renderAt(path: string) {
  const user = userEvent.setup();
  const router = createMemoryRouter(
    [
      { path: '/', element: <h1>Today</h1> },
      { path: '/welcome', element: <WelcomeScreen /> },
      { path: '/level', element: <LevelCheckScreen /> },
      { path: '/settings', element: <SettingsScreen /> },
      { path: '/settings/:page', element: <SettingsPageScreen /> },
    ],
    { initialEntries: [path] },
  );
  render(
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>,
  );
  return { user, router };
}

const prefs = () => services.preferences.repository.getSnapshot();
// Each step's title is the page's h1.
const heading = () => screen.getByRole('heading', { level: 1 });
const next = () => screen.getByRole('button', { name: /^Next/ });

/** The 1-based option number that answers an item right (or wrong). */
function optionNumber(item: ExerciseItem, right: boolean): string {
  if (item.type === 'complete') {
    const index = item.bank.findIndex((w) => (w === item.answer) === right);
    return String(index + 1);
  }
  if (item.type === 'meaning') {
    const index = item.options.findIndex((o) => (o.id === item.answerId) === right);
    return String(index + 1);
  }
  throw new Error('unexpected placement item');
}

/** Answer the three placement questions by keyboard: a number key picks, Enter checks, Enter continues. */
async function answerPlacement(user: ReturnType<typeof userEvent.setup>, rights: readonly boolean[]) {
  const items = placementLesson().items;
  for (const [i, item] of items.entries()) {
    expect(screen.getByRole('progressbar', { name: 'Level check progress' })).toHaveAttribute('aria-valuenow', String(i));
    await user.keyboard(optionNumber(item, rights[i] ?? false));
    await user.keyboard('{Enter}');
    expect((await screen.findAllByText(rights[i] ? /^That’s it/ : /^Not quite/)).length).toBeGreaterThan(0);
    await user.keyboard('{Enter}');
  }
}

beforeEach(() => {
  act(() => services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, focusTopics: [] }));
  services.learning.clear();
});

describe('Onboarding', () => {
  it('opens on "About you" with clear progress, and focus moves to each step’s heading', async () => {
    const { user } = renderAt('/welcome');
    expect(heading()).toHaveTextContent('A little about you');
    expect(screen.getByRole('progressbar', { name: 'Setting up Wize' })).toHaveAttribute('aria-valuetext', 'Step 1 of 4: About you');
    expect(screen.getByRole('group', { name: 'What brings you here?' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'How well do you know Proverbs?' })).toBeInTheDocument();
    // Nothing is chosen for you.
    expect(screen.queryByRole('radio', { checked: true })).toBeNull();

    await user.click(next());
    expect(heading()).toHaveTextContent('What would you like wisdom for?');
    expect(heading()).toHaveFocus();
    expect(screen.getByRole('progressbar', { name: 'Setting up Wize' })).toHaveAttribute('aria-valuenow', '2');
  });

  it('suggests focus areas from the goal, which stay editable', async () => {
    const { user } = renderAt('/welcome');
    await user.click(screen.getByRole('radio', { name: /Better words and relationships/ }));
    await user.click(next());
    expect(screen.getByRole('button', { name: 'Speech' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Relationships' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/We’ve suggested a few from your answer/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Speech' }));
    // Going back and changing the goal no longer overrides a choice the learner made.
    await user.click(screen.getByRole('button', { name: /Back/ }));
    await user.click(screen.getByRole('radio', { name: /Growing in character/ }));
    await user.click(next());
    expect(screen.getByRole('button', { name: 'Speech' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Integrity' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('merges daily time and goal on one step, the goal following the time until chosen', async () => {
    const { user } = renderAt('/welcome');
    await user.click(next());
    await user.click(next());
    expect(heading()).toHaveTextContent('Your daily rhythm');
    await user.click(screen.getByRole('radio', { name: /Quick/ }));
    expect(screen.getByRole('radio', { name: /Gentle/ })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: /Full/ }));
    await user.click(screen.getByRole('radio', { name: /Deep/ }));
    expect(screen.getByRole('radio', { name: /Full/ })).toBeChecked();
  });

  it('skipping the placement saves the answers, starts from familiarity and closes the welcome', async () => {
    const { user, router } = renderAt('/welcome');
    await user.click(screen.getByRole('radio', { name: /Wiser everyday decisions/ }));
    await user.click(screen.getByRole('radio', { name: /New to it/ }));
    await user.click(next());
    await user.click(next());
    await user.click(next());

    expect(heading()).toHaveTextContent('Find your level');
    expect(heading()).toHaveFocus();
    expect(screen.getByText(/Skip it and you’ll start on Gentle/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Skip and begin' }));

    expect(prefs()).toMatchObject({
      goal: 'decisions',
      familiarity: 'new',
      focusTopics: ['decisions', 'work', 'money'],
      dailyTime: 'standard',
      dailyGoal: 'steady',
      startingDifficulty: null,
      welcomeDismissed: true,
    });
    expect(router.state.location.pathname).toBe('/');
  });

  it('the placement sets the starting level, and records nothing as practice', async () => {
    const { user, router } = renderAt('/welcome');
    await user.click(screen.getByRole('radio', { name: /I know some/ }));
    await user.click(next());
    await user.click(next());
    await user.click(next());
    await user.click(screen.getByRole('button', { name: /Try three questions/ }));
    // The flow's own close button gives way to the check's.
    expect(screen.queryByRole('button', { name: /Close and start/ })).toBeNull();

    await answerPlacement(user, [true, true, true]);
    expect(screen.getByRole('heading', { name: 'You’ll start on Stretching' })).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Lesson levels' })).getByText('Stretching').closest('li')).toHaveAttribute('aria-current', 'step');
    // No figures: the check is not a test result.
    expect(screen.queryByText('Answered well')).toBeNull();

    await user.click(screen.getByRole('button', { name: /Begin with today’s proverb/ }));
    expect(prefs()).toMatchObject({ familiarity: 'some', startingDifficulty: 3, welcomeDismissed: true });
    expect(prefs().startingDifficultySetAt).not.toBeNull();
    expect(services.learning.repository.getSnapshot().attempts).toEqual([]);
    expect(router.state.location.pathname).toBe('/');
  });

  it('places someone new to Proverbs no higher than Standard, even with three right', async () => {
    const { user } = renderAt('/welcome');
    await user.click(screen.getByRole('radio', { name: /New to it/ }));
    for (let i = 0; i < 3; i++) await user.click(next());
    await user.click(screen.getByRole('button', { name: /Try three questions/ }));
    // The page keeps an h1 while the questions are on screen.
    expect(screen.getByRole('heading', { level: 1, name: 'Find your level' })).toBeInTheDocument();
    await answerPlacement(user, [true, true, true]);
    expect(screen.getByRole('heading', { name: 'You’ll start on Standard' })).toBeInTheDocument();
  });

  it('has the step title as its only h1, focused when the page opens', () => {
    renderAt('/welcome');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(heading()).toHaveTextContent('A little about you');
    expect(heading()).toHaveFocus();
  });

  it('running it again with a new familiarity and no check starts again from that answer', async () => {
    act(() => services.preferences.update({ familiarity: 'well', startingDifficulty: 3, startingDifficultySetAt: '2026-12-01T09:00:00.000Z', levelCheckpoint: { level: 3, at: '2026-12-02T09:00:00.000Z' }, welcomeDismissed: true }));
    const { user } = renderAt('/welcome');
    await user.click(screen.getByRole('radio', { name: /New to it/ }));
    for (let i = 0; i < 3; i++) await user.click(next());
    await user.click(screen.getByRole('button', { name: 'Skip and begin' }));
    expect(prefs()).toMatchObject({ familiarity: 'new', startingDifficulty: null, levelCheckpoint: null });
    expect(prefs().startingDifficultySetAt).not.toBe('2026-12-01T09:00:00.000Z');
  });

  it('running it again without changing familiarity keeps the level', async () => {
    act(() => services.preferences.update({ familiarity: 'well', startingDifficulty: 1, startingDifficultySetAt: '2026-12-01T09:00:00.000Z', welcomeDismissed: true }));
    const { user } = renderAt('/welcome');
    for (let i = 0; i < 3; i++) await user.click(next());
    await user.click(screen.getByRole('button', { name: 'Skip and begin' }));
    expect(prefs()).toMatchObject({ familiarity: 'well', startingDifficulty: 1, startingDifficultySetAt: '2026-12-01T09:00:00.000Z' });
  });

  it('scores a mixed check as standard or gentle', async () => {
    const { user } = renderAt('/welcome');
    for (let i = 0; i < 3; i++) await user.click(next());
    await user.click(screen.getByRole('button', { name: /Try three questions/ }));
    await answerPlacement(user, [true, false, false]);
    expect(screen.getByRole('heading', { name: 'You’ll start on Gentle' })).toBeInTheDocument();
  });

  it('leaving the check part-way returns to the offer, and trying again starts at question 1', async () => {
    const { user } = renderAt('/welcome');
    for (let i = 0; i < 3; i++) await user.click(next());
    await user.click(screen.getByRole('button', { name: /Try three questions/ }));
    await user.keyboard('1');
    await user.keyboard('{Enter}');
    await user.keyboard('{Enter}');
    await user.click(screen.getByRole('button', { name: 'Leave the level check' }));
    expect(heading()).toHaveTextContent('Find your level');
    expect(heading()).toHaveFocus();
    await user.click(screen.getByRole('button', { name: /Try three questions/ }));
    expect(screen.getByRole('progressbar', { name: 'Level check progress' })).toHaveAttribute('aria-valuenow', '0');
  });

  it('closing part-way keeps what was chosen and closes the welcome', async () => {
    const { user } = renderAt('/welcome');
    await user.click(screen.getByRole('radio', { name: /I know it well/ }));
    await user.click(screen.getByRole('button', { name: 'Close and start with today’s proverb' }));
    expect(prefs()).toMatchObject({ familiarity: 'well', welcomeDismissed: true, startingDifficulty: null });
  });

  it('starts from what is already saved', () => {
    act(() => services.preferences.update({ goal: 'scripture', familiarity: 'some' }));
    renderAt('/welcome');
    expect(screen.getByRole('radio', { name: /Getting to know Proverbs/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: /I know some/ })).toBeChecked();
  });
});

describe('Settings › Your level', () => {
  it('shows the current level and lets the learner adjust it', async () => {
    act(() => services.preferences.update({ familiarity: 'new' }));
    const { user } = renderAt('/settings/level');
    const section = document.querySelector<HTMLElement>('[data-settings-page="level"]')!;
    expect(within(section).getByText(/They started from “New to it”/)).toBeInTheDocument();
    const group = within(section).getByRole('group', { name: 'Adjust your level' });
    expect(within(group).getByRole('radio', { name: /Gentle/ })).toBeChecked();

    await user.click(within(group).getByRole('radio', { name: /Stretching/ }));
    expect(prefs()).toMatchObject({ startingDifficulty: 3 });
    expect(prefs().startingDifficultySetAt).not.toBeNull();
    expect(within(group).getByRole('radio', { name: /Stretching/ })).toBeChecked();
    expect(within(section).getByRole('link', { name: /Take the three-question check/ })).toHaveAttribute('href', '/level');
  });

  it('the level check on its own saves its result, and keeping the level changes nothing', async () => {
    const { user, router } = renderAt('/level');
    expect(screen.getByText(/Lessons are on Standard now/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Keep my level' }));
    expect(prefs().startingDifficulty).toBeNull();
    await waitFor(() => expect(router.state.location.pathname).toBe('/settings/level'));

    await act(() => router.navigate('/level'));
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Try three questions/ }));
    // One way out during the check: its own close, back to the offer, where Settings is.
    expect(screen.queryByRole('button', { name: 'Settings' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Level check' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Leave the level check' }));
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Find your level' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: /Try three questions/ }));
    await answerPlacement(user, [true, true, false]);
    await user.click(screen.getByRole('button', { name: /Save this level/ }));
    expect(prefs().startingDifficulty).toBe(2);
    await waitFor(() => expect(router.state.location.pathname).toBe('/settings/level'));
    expect(await screen.findByText('Lessons now start on Standard')).toBeInTheDocument();
  });
});

describe('the optional name', () => {
  const field = () => screen.getByRole('textbox', { name: 'What should we call you?' });

  it('is saved tidied, kept while moving between steps, and arrives with today’s date', async () => {
    const { user, router } = renderAt('/welcome');
    await user.type(field(), '  Mary   Ann ');
    await user.click(next());
    await user.click(screen.getByRole('button', { name: /Back/ }));
    expect(field()).toHaveValue('Mary Ann');
    await user.click(screen.getByRole('button', { name: /^Close and start/ }));
    expect(prefs().name).toBe('Mary Ann');
    expect(router.state.location.state).toEqual({ fromWelcome: toDateKey(new Date()) });
  });

  it('can be left out', async () => {
    const { user } = renderAt('/welcome');
    await user.click(screen.getByRole('button', { name: /^Close and start/ }));
    expect(prefs().name).toBeNull();
  });

  it('is changed and cleared in Settings, where the menu shows it', async () => {
    services.preferences.update({ name: 'Ruth' });
    const { user, router } = renderAt('/settings');
    expect(await screen.findByRole('link', { name: /Your name.*Ruth/ })).toHaveAttribute('href', '/settings/name');
    await act(() => router.navigate('/settings/name'));
    await user.clear(await screen.findByRole('textbox', { name: 'What should we call you?' }));
    expect(prefs().name).toBeNull();
    await user.type(field(), 'Naomi');
    expect(prefs().name).toBe('Naomi');
  });
});
