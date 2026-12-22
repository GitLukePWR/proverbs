import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import { getProverb } from '../content/library';
import { DEFAULT_PREFERENCES } from '../storage/preferencesStore';
import { SettingsPageScreen, SettingsScreen } from '../screens/SettingsScreen';
import { ToastProvider } from './Toast';
import { WelcomeBackPanel, coveredPhrase } from './WelcomeBackPanel';

function renderSettings(path = '/settings/practice') {
  const user = userEvent.setup();
  const router = createMemoryRouter(
    [
      { path: '/settings', element: <SettingsScreen /> },
      { path: '/settings/:page', element: <SettingsPageScreen /> },
    ],
    { initialEntries: [path] });
  render(
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>,
  );
  return { user };
}

describe('Settings: daily goal', () => {
  beforeEach(() => act(() => services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, focusTopics: [] })));

  it('shows the current goal and saves a new one', async () => {
    const { user } = renderSettings();
    const group = screen.getByRole('group', { name: 'Daily goal' });
    expect(within(group).getByRole('radio', { name: /Steady/ })).toBeChecked();
    expect(within(group).getByRole('radio', { name: /Gentle/ })).toHaveAccessibleName(/10 XP a day/);

    await user.click(within(group).getByRole('radio', { name: /Full/ }));
    expect(services.preferences.repository.getSnapshot().dailyGoal).toBe('full');
    expect(within(group).getByRole('radio', { name: /Full/ })).toBeChecked();
  });

  it('can be changed with the keyboard', async () => {
    const { user } = renderSettings();
    const steady = within(screen.getByRole('group', { name: 'Daily goal' })).getByRole('radio', { name: /Steady/ });
    steady.focus();
    await user.keyboard('{ArrowLeft}');
    expect(services.preferences.repository.getSnapshot().dailyGoal).toBe('gentle');
  });

  it('explains streaks and freezes without pressure', () => {
    renderSettings();
    expect(screen.getByText(/Any practice keeps your streak going, goal or not/)).toHaveTextContent('Every 7 days of practice earn a streak freeze');
  });

  it('opening #daily-goal brings the goal into view and focuses it', async () => {
    const spy = vi.spyOn(Element.prototype, 'scrollIntoView');
    renderSettings('/settings#daily-goal');
    const group = await screen.findByRole('group', { name: 'Daily goal' });
    await waitFor(() => expect(group).toHaveFocus());
    expect(spy).toHaveBeenCalled();
  });
});

describe('WelcomeBackPanel', () => {
  const proverb = getProverb('prov-15-1')!;
  const review = getProverb('prov-3-5-6')!;
  const TODAY = '2026-12-07'; // a Monday

  function renderPanel(info: Parameters<typeof WelcomeBackPanel>[0]['info'], reviews = [review]) {
    const onStart = vi.fn();
    const onClose = vi.fn();
    const onReview = vi.fn();
    const user = userEvent.setup();
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: <WelcomeBackPanel info={info} today={TODAY} todayProverb={proverb} reviews={reviews} levelName="level 3, Seeker" practiceDays={12} onStart={onStart} review={{ label: 'Start review', onStart: onReview }} onClose={onClose} />,
        },
        { path: '/proverb/:id', element: <p>Proverb page</p> },
      ],
      { initialEntries: ['/'] },
    );
    render(<RouterProvider router={router} />);
    return { user, onStart, onClose, onReview, router };
  }

  it('says a freeze covered the missed day and the streak carries on', () => {
    renderPanel({ daysAway: 1, coveredDays: ['2026-12-06'], streakKept: true, streak: 9 });
    const panel = screen.getByRole('region', { name: 'Your streak carried on' });
    expect(panel).toHaveTextContent('A streak freeze covered yesterday, so your 9-day streak carries on.');
  });

  it('after a longer break, welcomes without mentioning a lost streak', () => {
    renderPanel({ daysAway: 4, coveredDays: [], streakKept: false, streak: 0 });
    const panel = screen.getByRole('region', { name: 'Good to see you again' });
    expect(panel).toHaveTextContent('Everything you’ve done is still here: 12 days of practice, and you’re at level 3, Seeker.');
    expect(panel).not.toHaveTextContent(/lost|broke|missed|lose/i);
  });

  it('leaves the level out while it is still level 1', () => {
    const onStart = vi.fn();
    const router = createMemoryRouter(
      [{ path: '/', element: <WelcomeBackPanel info={{ daysAway: 3, coveredDays: [], streakKept: false, streak: 0 }} today={TODAY} todayProverb={proverb} reviews={[]} levelName={null} practiceDays={2} onStart={onStart} onClose={vi.fn()} /> }],
      { initialEntries: ['/'] },
    );
    render(<RouterProvider router={router} />);
    expect(screen.getByRole('region', { name: 'Good to see you again' })).toHaveTextContent('Everything you’ve done is still here: 2 days of practice. Here’s a short way back in.');
  });

  it('offers a short catch-up: today’s proverb, then what the review session takes, with a button that opens it', async () => {
    const { user, onStart, onReview } = renderPanel({ daysAway: 2, coveredDays: [], streakKept: false, streak: 0 });
    const list = screen.getByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(list).toHaveTextContent(`Today’s proverb · ${proverb.reference}`);
    expect(list).toHaveTextContent(`${review.reference}Due for review`);
    expect(within(list).queryByRole('link')).toBeNull();
    await user.click(screen.getByRole('button', { name: /Start with today’s proverb/ }));
    expect(onStart).toHaveBeenCalledOnce();
    await user.click(screen.getByRole('button', { name: 'Start review' }));
    expect(onReview).toHaveBeenCalledOnce();
  });

  it('shows only today’s proverb when nothing is due, and closes', async () => {
    const { user, onClose } = renderPanel({ daysAway: 2, coveredDays: [], streakKept: false, streak: 0 }, []);
    expect(within(screen.getByRole('list')).getAllByRole('listitem')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Start review' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Close welcome back' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('names the covered days plainly', () => {
    expect(coveredPhrase(['2026-12-06'], TODAY)).toBe('yesterday');
    expect(coveredPhrase(['2026-12-04'], TODAY)).toBe('Friday');
    expect(coveredPhrase(['2026-11-20'], TODAY)).toBe('20 November');
    expect(coveredPhrase(['2026-12-05', '2026-12-06'], TODAY)).toBe('the 2 days you were away');
  });
});
