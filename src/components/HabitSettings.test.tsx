import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import { DEFAULT_PREFERENCES } from '../storage/preferencesStore';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ToastProvider } from './Toast';
import { WelcomeBackPanel } from './WelcomeBackPanel';

function renderSettings(path = '/settings') {
  const user = userEvent.setup();
  const router = createMemoryRouter([{ path: '/settings', element: <SettingsScreen /> }], { initialEntries: [path] });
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

  it('opening #daily-goal brings the goal into view and focuses it', () => {
    const spy = vi.spyOn(Element.prototype, 'scrollIntoView');
    renderSettings('/settings#daily-goal');
    const group = screen.getByRole('group', { name: 'Daily goal' });
    expect(group).toHaveFocus();
    expect(spy).toHaveBeenCalled();
  });
});

describe('WelcomeBackPanel', () => {
  it('says the greeting in one short card with nothing to do but close it', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<WelcomeBackPanel greeting={{ kind: 'back', opening: 'Welcome back', detail: 'Your 14 reflections are right where you left them.' }} onClose={onClose} />);
    const panel = screen.getByRole('region', { name: 'Welcome back' });
    expect(panel).toHaveTextContent(/^Welcome back\.Your 14 reflections are right where you left them\.$/);
    expect(within(panel).getAllByRole('button')).toHaveLength(1);
    await user.click(within(panel).getByRole('button', { name: 'Close welcome back' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
