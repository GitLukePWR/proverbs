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
import { ProfileScreen } from './ProfileScreen';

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

function setup(initialEntries: string[] = ['/profile']) {
  const user = userEvent.setup();
  const router = createMemoryRouter(
    [
      { path: '/', element: <h1>Today</h1> },
      { path: '/learn', element: <h1>Learn</h1> },
      { path: '/profile', element: <ProfileScreen /> },
      { path: '/settings', element: <h1>Settings</h1> },
      { path: '/progress', element: <h1>Progress</h1> },
      { path: '/premium', element: <h1>Premium</h1> },
    ],
    { initialEntries, initialIndex: initialEntries.length - 1 },
  );
  render(<RouterProvider router={router} />);
  return { user, router };
}

const progressRow = () => document.querySelector('[data-profile-row="progress"]') as HTMLElement;
const figure = (name: string) => document.querySelector(`[data-profile-figure="${name}"]`);

describe('Profile', () => {
  beforeEach(reset);

  it('is a full page with its heading focused, Back and a labelled Settings button', () => {
    setup();
    const heading = screen.getByRole('heading', { level: 1, name: 'Your profile' });
    expect(heading).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/settings');
  });

  it('welcomes a new user with nothing lost and a clear start', () => {
    setup();
    expect(document.querySelector('[data-profile-new]')).toHaveTextContent('Your practice shows here as you go');
    const bar = screen.getByRole('progressbar', { name: 'Today’s goal' });
    expect(bar).toHaveAttribute('aria-valuetext', '0 of 20 XP');
    expect(screen.getByText('20 XP to your daily goal.')).toBeInTheDocument();
    expect(screen.getByText(/Your goal: Steady, 20 XP a day/)).toBeInTheDocument();
    // Nothing counted as zero: a level, and how a streak starts.
    expect(figure('streak')).toBeNull();
    expect(figure('freezes')).toBeNull();
    expect(figure('level')).toHaveTextContent('Level 1 Newcomer');
    expect(progressRow()).toHaveTextContent('Any practice starts a streak.');
    expect(document.body).not.toHaveTextContent(/lost|lose/i);
  });

  it('leads with the person: since when they have reflected, and what they chose to focus on', () => {
    const day = today();
    act(() => {
      services.preferences.update({ focusTopics: ['speech', 'faith'] });
      for (const back of [2, 40]) {
        const on = addDays(day, -back);
        services.journal.save(createEntry({ proverb, dailyDate: on, writtenOn: on, now: new Date(), answers: { reflect: 'x' } }));
      }
    });
    setup();
    const since = document.querySelector('[data-profile-since]')!;
    expect(since).toHaveTextContent(/^Reflecting since /);
    expect(since.querySelector('time')).toHaveAttribute('datetime', addDays(day, -40));
    const focus = document.querySelector('[data-profile-focus]')!;
    expect([...focus.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['Speech', 'Trust in God']);
    expect(screen.getByRole('link', { name: 'Change focus areas' })).toHaveAttribute('href', '/settings#focus-areas');
  });

  it('claims no start date before anything is written, and offers focus areas', () => {
    setup();
    expect(document.body).not.toHaveTextContent(/since|joined/i);
    expect(screen.getByRole('link', { name: 'Choose focus areas' })).toHaveAttribute('href', '/settings#focus-areas');
  });

  it('shows today’s goal, with the streak and level in one row that opens Progress', () => {
    const day = today();
    act(() => services.journal.save(createEntry({ proverb, dailyDate: day, writtenOn: day, now: new Date(), answers: { understand: 'a', reflect: 'b', act: 'c' } })));
    setup();
    expect(document.querySelector('[data-profile-new]')).toBeNull();
    expect(screen.getByRole('progressbar', { name: 'Today’s goal' })).toHaveAttribute('aria-valuenow', '15');
    expect(screen.getByText('15 of 20 XP today')).toBeInTheDocument();
    expect(screen.getByText('5 XP to your daily goal.')).toBeInTheDocument();
    expect(progressRow()).toHaveAttribute('href', '/progress');
    expect(figure('streak')).toHaveTextContent('1 day in a row');
    expect(progressRow()).toHaveTextContent('Today counts already.');
    // XP in all and what the next level needs are on Progress only.
    expect(document.body).not.toHaveTextContent(/XP in all|to Listener/);
    expect(document.body.textContent!.match(/Level 1/g)).toHaveLength(1);
  });

  it('shows a streak freeze only when one is held', () => {
    const day = today();
    const dailyXp = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [addDays(day, -1 - i), 5]));
    act(() => services.habit.repository.commit({ ...emptyHabitRecord(), dailyXp }));
    setup();
    expect(figure('streak')).toHaveTextContent('7 days in a row');
    expect(figure('freezes')).toHaveTextContent('1 streak freeze');
    expect(progressRow()).toHaveTextContent('Any practice today adds a day.');
  });

  it('folds how XP is earned behind “How XP works”', async () => {
    const { user } = setup();
    const rules = screen.getByText(/2 for each exercise \(1 if missed\)/);
    expect(rules).not.toBeVisible();
    await user.click(screen.getByText('How XP works'));
    expect(rules).toBeVisible();
  });

  it('links to progress, the daily goal and Premium, with the privacy note', () => {
    setup();
    expect(screen.getByRole('link', { name: /Your progress/ })).toHaveAttribute('href', '/progress');
    expect(screen.getByRole('link', { name: 'Change daily goal' })).toHaveAttribute('href', '/settings#daily-goal');
    const premium = document.querySelector('[data-profile-row="premium"]') as HTMLElement;
    expect(premium).toHaveTextContent('Free plan');
    expect(premium).toHaveAttribute('href', '/premium');
    expect(screen.getByText(/no account, no server and no analytics/)).toBeInTheDocument();
  });

  it('Back returns to where the user came from', async () => {
    const { user, router } = setup(['/learn', '/profile']);
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(router.state.location.pathname).toBe('/learn');
  });

  it('Back from a direct link goes to Today', async () => {
    const { user, router } = setup();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(router.state.location.pathname).toBe('/');
  });
});
