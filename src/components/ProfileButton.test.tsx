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
import { ProfileButton } from './ProfileButton';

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
      { path: '/', element: <ProfileButton /> },
      { path: '/profile', element: <p>Profile page</p> },
    ],
    { initialEntries: ['/'] },
  );
  render(<RouterProvider router={router} />);
  return { user, router };
}

const profileButton = () => screen.getByRole('link', { name: /^Profile:/ });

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

  it('shows what it is given in the middle instead of the tick', () => {
    const { container } = render(
      <GoalRing fraction={1} met>
        <span data-testid="avatar" />
      </GoalRing>,
    );
    expect(container.querySelectorAll('svg')).toHaveLength(1);
    expect(screen.getByTestId('avatar')).toBeInTheDocument();
  });
});

describe('ProfileButton', () => {
  beforeEach(reset);

  it('starts empty, with no streak shown', () => {
    setup();
    expect(profileButton()).toHaveAccessibleName('Profile: 0 of 20 XP today');
    expect(document.querySelector('[data-profile-streak]')).toBeNull();
  });

  it('fills as the user practises, and shows the streak beside it', () => {
    setup();
    reflect({ understand: 'a', reflect: 'b' });
    expect(profileButton()).toHaveAccessibleName('Profile: 10 of 20 XP today, 1-day streak');
    expect(document.querySelector('[data-profile-streak]')).toHaveTextContent('1');
    act(() => void services.learning.record({ proverbId: 'prov-15-1', kind: 'meaning', correct: true }));
    expect(profileButton()).toHaveAccessibleName('Profile: 12 of 20 XP today, 1-day streak');
  });

  it('follows the chosen goal', () => {
    setup();
    reflect({ reflect: 'b' });
    act(() => services.preferences.update({ dailyGoal: 'gentle' }));
    expect(profileButton()).toHaveAccessibleName('Profile: 5 of 10 XP today, 1-day streak');
  });

  it('shows a longer streak from stored history', () => {
    const day = today();
    const dailyXp = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [addDays(day, -1 - i), 5]));
    act(() => services.habit.repository.commit({ ...emptyHabitRecord(), dailyXp }));
    setup();
    expect(profileButton()).toHaveAccessibleName('Profile: 0 of 20 XP today, 7-day streak, a new outfit to try');
    // 35 XP reaches level 2, which unlocks the Morning scarf: a quiet dot until it is looked at.
    expect(document.querySelector('[data-profile-new-outfit]')).not.toBeNull();
  });

  it('opens Profile', async () => {
    const { user, router } = setup();
    expect(profileButton()).toHaveAttribute('id', 'profile-button');
    await user.click(profileButton());
    expect(router.state.location.pathname).toBe('/profile');
  });

  it('announces the goal once when it is reached during a visit', () => {
    setup();
    expect(screen.getByTestId('habit-announcement')).toHaveTextContent('');
    reflect({ understand: 'a', reflect: 'b', act: 'c' });
    act(() => {
      for (let i = 0; i < 3; i++) services.learning.record({ proverbId: 'prov-15-1', kind: 'meaning', correct: true });
    });
    expect(profileButton()).toHaveAccessibleName('Profile: daily goal reached, 21 XP today, 1-day streak');
    expect(screen.getByTestId('habit-announcement')).toHaveTextContent('Daily goal reached.');
  });

  it('does not announce a goal already reached when the page opens', () => {
    reflect({ understand: 'a', reflect: 'b', act: 'c' });
    act(() => services.preferences.update({ dailyGoal: 'gentle' }));
    setup();
    expect(screen.getByTestId('habit-announcement')).toHaveTextContent('');
  });
});
