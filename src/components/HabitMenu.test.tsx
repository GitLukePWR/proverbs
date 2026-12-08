import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { services } from '../app/services';
import { getProverb } from '../content/library';
import { addDays, toDateKey } from '../domain/dates';
import { emptyHabitRecord } from '../domain/habit';
import { createEntry } from '../domain/journal';
import { emptyLearningRecord } from '../domain/learning';
import { DEFAULT_PREFERENCES } from '../storage/preferencesStore';
import { GoalRing } from './GoalRing';
import { HabitMenu, habitLabel } from './HabitMenu';

const proverb = getProverb('prov-15-1')!;
const today = () => toDateKey(new Date());

function reset() {
  act(() => {
    services.journal.clear();
    services.scenarioProgress.clear();
    services.learning.repository.commit(emptyLearningRecord());
    services.habit.repository.commit(emptyHabitRecord());
    services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, focusTopics: [] });
  });
}

function reflect(answers: Partial<Record<'understand' | 'reflect' | 'act', string>>) {
  const day = today();
  act(() => services.journal.save(createEntry({ proverb, dailyDate: day, writtenOn: day, now: new Date(), answers })));
}

function setup() {
  const user = userEvent.setup();
  const router = createMemoryRouter(
    [
      { path: '/', element: <HabitMenu /> },
      { path: '/settings', element: <p>Settings page</p> },
    ],
    { initialEntries: ['/'] },
  );
  render(<RouterProvider router={router} />);
  return { user, router };
}

const ringButton = () => screen.getByRole('button', { name: /XP/ });

describe('habitLabel', () => {
  it('reads as plain sentences', () => {
    expect(habitLabel(0, 20, false, 0)).toBe('Today: 0 of 20 XP.');
    expect(habitLabel(12, 20, false, 1)).toBe('Today: 12 of 20 XP. 1 day in a row.');
    expect(habitLabel(25, 20, true, 6)).toBe('Daily goal reached, 25 XP today. 6 days in a row.');
  });
});

describe('GoalRing', () => {
  it('is hidden from assistive technology unless labelled', () => {
    const { container } = render(<GoalRing fraction={0.5} met={false} />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('is a labelled progress bar when given a label', () => {
    render(<GoalRing fraction={0.5} met={false} label="Today’s goal" value={10} max={20} valueText="10 of 20 XP" />);
    const bar = screen.getByRole('progressbar', { name: 'Today’s goal' });
    expect(bar).toHaveAttribute('aria-valuenow', '10');
    expect(bar).toHaveAttribute('aria-valuemax', '20');
    expect(bar).toHaveAttribute('aria-valuetext', '10 of 20 XP');
  });

  it('fills in proportion, clamped between empty and full', () => {
    const offset = (fraction: number) => {
      const { getByTestId, unmount } = render(<GoalRing fraction={fraction} met={false} size={28} stroke={3} />);
      const value = Number(getByTestId('goal-ring-fill').getAttribute('stroke-dashoffset'));
      unmount();
      return value;
    };
    const c = 2 * Math.PI * 12.5;
    expect(offset(0)).toBeCloseTo(c);
    expect(offset(0.5)).toBeCloseTo(c / 2);
    expect(offset(1)).toBeCloseTo(0);
    expect(offset(3)).toBeCloseTo(0);
    expect(offset(-1)).toBeCloseTo(c);
    expect(offset(Number.NaN)).toBeCloseTo(c);
  });

  it('shows a tick once the goal is met', () => {
    const { container } = render(<GoalRing fraction={1} met />);
    expect(container.querySelectorAll('svg')).toHaveLength(2);
  });
});

describe('HabitMenu', () => {
  beforeEach(reset);

  it('starts empty, with no streak shown', () => {
    setup();
    expect(ringButton()).toHaveAccessibleName('Today: 0 of 20 XP.');
    expect(ringButton()).toHaveAttribute('aria-expanded', 'false');
  });

  it('fills as the user practises, and shows the streak', () => {
    setup();
    reflect({ understand: 'a', reflect: 'b' });
    expect(ringButton()).toHaveAccessibleName('Today: 10 of 20 XP. 1 day in a row.');
    act(() => void services.learning.record({ proverbId: 'prov-15-1', kind: 'meaning', correct: true }));
    expect(ringButton()).toHaveAccessibleName('Today: 12 of 20 XP. 1 day in a row.');
  });

  it('follows the chosen goal', () => {
    setup();
    reflect({ reflect: 'b' });
    act(() => services.preferences.update({ dailyGoal: 'gentle' }));
    expect(ringButton()).toHaveAccessibleName('Today: 5 of 10 XP. 1 day in a row.');
  });

  it('opens a panel with today’s progress, streak, freezes and level; Escape closes it and returns focus', async () => {
    reflect({ understand: 'a', reflect: 'b', act: 'c' });
    const { user } = setup();
    await user.click(ringButton());
    expect(ringButton()).toHaveAttribute('aria-expanded', 'true');
    const panel = screen.getByRole('region', { name: 'Your practice' });
    expect(screen.getByRole('heading', { name: 'Your practice' })).toHaveFocus();
    const bar = screen.getByRole('progressbar', { name: 'Today’s goal' });
    expect(bar).toHaveAttribute('aria-valuenow', '15');
    expect(bar).toHaveAttribute('aria-valuetext', '15 of 20 XP');
    expect(panel).toHaveTextContent('5 XP to your daily goal.');
    expect(panel).toHaveTextContent('1 day in a row');
    expect(panel).toHaveTextContent('No streak freeze yet');
    expect(panel).toHaveTextContent('6 days to go');
    expect(panel).toHaveTextContent('Level 1 · Newcomer');
    expect(panel).toHaveTextContent('15 XP in all · 15 XP to Listener');
    expect(panel).not.toHaveTextContent(/lost|lose/i);
    expect(panel).toHaveTextContent('2 for each exercise (1 if missed)');

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: 'Your practice' })).not.toBeInTheDocument();
    expect(ringButton()).toHaveFocus();
  });

  it('closes on a click elsewhere and on navigation', async () => {
    const { user, router } = setup();
    await user.click(ringButton());
    await user.click(document.body);
    expect(screen.queryByRole('region', { name: 'Your practice' })).not.toBeInTheDocument();

    await user.click(ringButton());
    await user.click(screen.getByRole('link', { name: 'Change daily goal' }));
    expect(router.state.location.pathname).toBe('/settings');
    expect(router.state.location.hash).toBe('#daily-goal');
  });

  it('shows a held freeze and a longer streak from stored history', async () => {
    const day = today();
    const dailyXp = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [addDays(day, -1 - i), 5]));
    act(() => services.habit.repository.commit({ ...emptyHabitRecord(), dailyXp }));
    const { user } = setup();
    expect(ringButton()).toHaveAccessibleName('Today: 0 of 20 XP. 7 days in a row.');
    await user.click(ringButton());
    const panel = screen.getByRole('region', { name: 'Your practice' });
    expect(panel).toHaveTextContent('1 streak freeze ready');
    expect(panel).toHaveTextContent('You can hold 1 at a time.');
    expect(panel).toHaveTextContent('Any practice today adds a day.');
    // At the free limit: one quiet way to Premium's three.
    expect(screen.getByRole('link', { name: 'Hold up to 3 with Premium' })).toHaveAttribute('href', '/premium?from=extraFreezes');
  });

  it('announces the goal once when it is reached during a visit', () => {
    setup();
    expect(screen.getByTestId('habit-announcement')).toHaveTextContent('');
    reflect({ understand: 'a', reflect: 'b', act: 'c' });
    act(() => {
      for (let i = 0; i < 3; i++) services.learning.record({ proverbId: 'prov-15-1', kind: 'meaning', correct: true });
    });
    expect(ringButton()).toHaveAccessibleName('Daily goal reached, 21 XP today. 1 day in a row.');
    expect(screen.getByTestId('habit-announcement')).toHaveTextContent('Daily goal reached.');
  });

  it('does not announce a goal already reached when the page opens', () => {
    reflect({ understand: 'a', reflect: 'b', act: 'c' });
    act(() => services.preferences.update({ dailyGoal: 'gentle' }));
    setup();
    expect(screen.getByTestId('habit-announcement')).toHaveTextContent('');
  });
});
