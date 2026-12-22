import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import { DEFAULT_PREFERENCES } from '../storage/preferencesStore';
import { SettingsPageScreen, SettingsScreen } from '../screens/SettingsScreen';
import { ReminderOffer } from './ReminderOffer';
import { ToastProvider } from './Toast';

const downloads = vi.hoisted(() => [] as { filename: string; content: string; mimeType: string }[]);
vi.mock('../platform/download', () => ({
  downloadFile: (filename: string, content: string, mimeType: string) => downloads.push({ filename, content, mimeType }),
}));

type Permission = 'default' | 'granted' | 'denied';

/** A stand-in for the browser's Notification API. `answer` is what the permission prompt will return. */
function mockNotifications(permission: Permission, answer: Permission = permission) {
  const request = vi.fn(async () => {
    FakeNotification.permission = answer;
    return answer;
  });
  class FakeNotification {
    static permission: Permission = permission;
    static requestPermission = request;
  }
  Object.defineProperty(window, 'Notification', { configurable: true, writable: true, value: FakeNotification });
  return request;
}

function removeNotifications() {
  Reflect.deleteProperty(window, 'Notification');
}

function renderIn(element: React.ReactNode, path = '/settings/reminders') {
  const user = userEvent.setup();
  const router = createMemoryRouter(
    [
      { path: '/settings', element: <SettingsScreen /> },
      { path: '/settings/:page', element: <SettingsPageScreen /> },
      { path: '/', element },
    ],
    { initialEntries: [path] },
  );
  render(
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>,
  );
  return { user };
}

const prefs = () => services.preferences.repository.getSnapshot();
const notificationSwitch = () => screen.getByRole('switch', { name: 'Daily notification' });

beforeEach(() => {
  downloads.length = 0;
  act(() => services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, focusTopics: [] }));
});
afterEach(removeNotifications);

describe('Settings › Reminders', () => {
  it('unsupported: explains calmly and offers the calendar', async () => {
    removeNotifications();
    const { user } = renderIn(<SettingsPageScreen />);
    expect(screen.getByRole('heading', { name: 'Reminders' })).toBeInTheDocument();
    expect(notificationSwitch()).toBeDisabled();
    expect(notificationSwitch()).not.toBeChecked();
    expect(screen.getByText(/This browser can’t show notifications from Wize/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add to calendar' }));
    expect(downloads).toHaveLength(1);
    expect(downloads[0]).toMatchObject({ filename: 'wize-daily-reminder.ics', mimeType: 'text/calendar' });
    expect(downloads[0]!.content).toContain('DTSTART:');
    expect(downloads[0]!.content).toMatch(/T080000\r\n/);
    expect(await screen.findByText(/Calendar file downloaded/)).toBeInTheDocument();
  });

  it('default: off at 08:00, explains its limits, and asks for permission only when turned on', async () => {
    const request = mockNotifications('default', 'granted');
    const { user } = renderIn(<SettingsPageScreen />);
    expect(screen.getByLabelText('Reminder time')).toHaveValue('08:00');
    expect(notificationSwitch()).not.toBeChecked();
    expect(notificationSwitch()).toHaveAccessibleDescription(/while Wize is open in a tab, or installed and running. Browsers can’t show it when Wize is closed/);
    expect(request).not.toHaveBeenCalled();

    await user.click(notificationSwitch());
    expect(request).toHaveBeenCalledTimes(1);
    expect(notificationSwitch()).toBeChecked();
    expect(prefs().reminders).toEqual({ enabled: true, time: '08:00' });
    expect(screen.getByText('On: a reminder at 8:00am each day.')).toBeInTheDocument();
  });

  it('granted: turns on without asking again, changes the time, and turns off', async () => {
    const request = mockNotifications('granted');
    const { user } = renderIn(<SettingsPageScreen />);
    await user.click(notificationSwitch());
    expect(request).not.toHaveBeenCalled();
    expect(notificationSwitch()).toBeChecked();

    const time = screen.getByLabelText('Reminder time');
    fireEvent.change(time, { target: { value: '' } }); // mid-edit: ignored
    expect(prefs().reminders.time).toBe('08:00');
    fireEvent.change(time, { target: { value: '19:30' } });
    expect(prefs().reminders).toEqual({ enabled: true, time: '19:30' });
    expect(screen.getByText('On: a reminder at 7:30pm each day.')).toBeInTheDocument();
    expect(screen.getByText(/an event at 7:30pm every day/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add to calendar' }));
    expect(downloads[0]!.content).toMatch(/T193000\r\n/);

    await user.click(notificationSwitch());
    expect(notificationSwitch()).not.toBeChecked();
    expect(prefs().reminders.enabled).toBe(false);
  });

  it('denied when asked: stays off and points to the calendar, without blame', async () => {
    mockNotifications('default', 'denied');
    const { user } = renderIn(<SettingsPageScreen />);
    await user.click(notificationSwitch());
    expect(notificationSwitch()).not.toBeChecked();
    expect(notificationSwitch()).toBeDisabled();
    expect(prefs().reminders.enabled).toBe(false);
    expect(screen.getByText(/Notifications weren’t allowed, and that’s fine/)).toHaveTextContent(/add a calendar reminder below/);
  });

  it('denied in the browser: explains how to allow them and offers the calendar', () => {
    mockNotifications('denied');
    renderIn(<SettingsPageScreen />);
    expect(notificationSwitch()).toBeDisabled();
    expect(screen.getByText(/Notifications are turned off for Wize in this browser/)).toHaveTextContent(/allow notifications for this site in your browser’s settings/);
    expect(screen.getByRole('button', { name: 'Add to calendar' })).toBeEnabled();
  });

  it('on but not yet allowed in this browser (e.g. restored from a backup): says so and offers to allow', async () => {
    const request = mockNotifications('default', 'granted');
    act(() => services.preferences.update({ reminders: { enabled: true, time: '08:00' } }));
    const { user } = renderIn(<SettingsPageScreen />);
    expect(notificationSwitch()).toBeChecked();
    expect(screen.getByText(/hasn’t allowed notifications yet/)).toBeInTheDocument();
    expect(screen.queryByText(/On: a reminder at/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Allow notifications' }));
    expect(request).toHaveBeenCalledTimes(1);
    expect(screen.getByText('On: a reminder at 8:00am each day.')).toBeInTheDocument();
  });

  it('denied while on: can still be turned off, but not back on', async () => {
    mockNotifications('denied');
    act(() => services.preferences.update({ reminders: { enabled: true, time: '08:00' } }));
    const { user } = renderIn(<SettingsPageScreen />);
    expect(notificationSwitch()).toBeChecked();
    expect(notificationSwitch()).toBeEnabled();
    expect(screen.queryByText(/On: a reminder at/)).not.toBeInTheDocument();
    await user.click(notificationSwitch());
    expect(prefs().reminders.enabled).toBe(false);
    expect(notificationSwitch()).not.toBeChecked();
    expect(notificationSwitch()).toBeDisabled();
  });

  it('keeps the “On” line out of the live region', async () => {
    mockNotifications('granted');
    const { user } = renderIn(<SettingsPageScreen />);
    await user.click(notificationSwitch());
    expect(screen.getByText('On: a reminder at 8:00am each day.').closest('[aria-live]')).toBeNull();
  });

  it('opening #reminders opens the page', async () => {
    renderIn(<SettingsPageScreen />, '/settings#reminders');
    const heading = await screen.findByRole('heading', { level: 1, name: 'Reminders' });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(notificationSwitch()).toBeInTheDocument();
  });
});

describe('The reminder offer after a finished day', () => {
  it('asks for permission only when “Remind me daily” is pressed, then closes for good', async () => {
    const request = mockNotifications('default', 'granted');
    const { user } = renderIn(<ReminderOffer />, '/');
    expect(screen.getByRole('heading', { name: 'A gentle reminder tomorrow?' })).toBeInTheDocument();
    expect(request).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Remind me daily' }));
    expect(request).toHaveBeenCalledTimes(1);
    expect(prefs()).toMatchObject({ reminders: { enabled: true, time: '08:00' }, reminderOfferClosed: true });
    expect(screen.getByText(/Done. Wize will remind you at 8:00am/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Change the time in Settings' })).toHaveAttribute('href', '/settings#reminders');
  });

  it('offers the calendar instead when notifications are refused', async () => {
    mockNotifications('default', 'denied');
    const { user } = renderIn(<ReminderOffer />, '/');
    await user.click(screen.getByRole('button', { name: 'Remind me daily' }));
    expect(screen.getByText(/No notifications, and that’s fine/)).toBeInTheDocument();
    expect(prefs().reminders.enabled).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Add to calendar' }));
    expect(downloads).toHaveLength(1);
    expect(screen.getByText(/Calendar file downloaded/).parentElement).toHaveFocus();
  });

  it('offers only the calendar where notifications are unavailable', () => {
    removeNotifications();
    renderIn(<ReminderOffer />, '/');
    expect(screen.queryByRole('button', { name: 'Remind me daily' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add to calendar' })).toBeInTheDocument();
  });

  it('“Not now” closes it, and keeps focus on the reply', async () => {
    mockNotifications('default');
    const { user } = renderIn(<ReminderOffer />, '/');
    await user.click(screen.getByRole('button', { name: 'Not now' }));
    expect(prefs().reminderOfferClosed).toBe(true);
    expect(screen.getByText(/You can set up a reminder any time in Settings/).parentElement).toHaveFocus();
  });

  it('is not shown once closed, or when reminders are already on', () => {
    mockNotifications('granted');
    act(() => services.preferences.update({ reminderOfferClosed: true }));
    renderIn(<ReminderOffer />, '/');
    expect(screen.queryByRole('heading', { name: 'A gentle reminder tomorrow?' })).not.toBeInTheDocument();
    cleanupAndReset({ reminderOfferClosed: false, reminders: { enabled: true, time: '08:00' } });
    renderIn(<ReminderOffer />, '/');
    expect(screen.queryByRole('heading', { name: 'A gentle reminder tomorrow?' })).not.toBeInTheDocument();
  });
});

function cleanupAndReset(patch: Parameters<typeof services.preferences.update>[0]) {
  cleanup();
  act(() => services.preferences.update(patch));
}
