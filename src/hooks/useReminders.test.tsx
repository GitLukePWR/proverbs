import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import { emptyHabitRecord } from '../domain/habit';
import { emptyLearningRecord } from '../domain/learning';
import { DEFAULT_PREFERENCES } from '../storage/preferencesStore';
import { useReminderScheduler } from './useReminders';

const shown = vi.hoisted(() => [] as { title: string; body: string; tag: string }[]);
vi.mock('../platform/reminders', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../platform/reminders')>()),
  showReminderNotification: async (message: { title: string; body: string; tag: string }) => {
    shown.push(message);
    return true;
  },
}));

class FakeNotification {
  static permission = 'granted';
  static requestPermission = async () => 'granted';
}

function Scheduler() {
  useReminderScheduler();
  return null;
}

const at = (h: number, m = 0, day = 7) => new Date(2026, 11, day, h, m, 0, 0);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  vi.setSystemTime(at(7, 50));
  shown.length = 0;
  Object.defineProperty(window, 'Notification', { configurable: true, writable: true, value: FakeNotification });
  FakeNotification.permission = 'granted';
  act(() => {
    services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, focusTopics: [], reminders: { enabled: true, time: '08:00' } });
    services.reminderLog.repository.commit({ lastNotifiedOn: null });
    services.journal.clear();
    services.scenarioProgress.clear();
    services.learning.repository.commit(emptyLearningRecord());
    services.habit.repository.commit(emptyHabitRecord());
  });
});

afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(window, 'Notification');
});

describe('the reminder scheduler', () => {
  it('shows one reminder at the chosen time, with the daily goal, and no more that day', async () => {
    render(<Scheduler />);
    expect(shown).toHaveLength(0);
    await act(() => vi.advanceTimersByTimeAsync(10 * 60_000));
    expect(shown).toEqual([{ title: 'Wize: today’s proverb', body: expect.stringContaining('Your daily goal: Steady.'), tag: 'wize-reminder-2026-12-07' }]);
    expect(services.reminderLog.repository.getSnapshot().lastNotifiedOn).toBe('2026-12-07');
    // Waking the page again later that day shows nothing more.
    await act(() => vi.advanceTimersByTimeAsync(30 * 60_000));
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
    expect(shown).toHaveLength(1);
  });

  it('stays quiet when another tab already showed today’s reminder', async () => {
    render(<Scheduler />);
    // Another tab claims the day straight into storage; this tab's cache is stale.
    window.localStorage.setItem('wize.reminderLog', JSON.stringify({ version: 1, data: { lastNotifiedOn: '2026-12-07' } }));
    await act(() => vi.advanceTimersByTimeAsync(15 * 60_000));
    expect(shown).toHaveLength(0);
  });

  it('two schedulers on one device show a single reminder', async () => {
    render(
      <>
        <Scheduler />
        <Scheduler />
      </>,
    );
    await act(() => vi.advanceTimersByTimeAsync(15 * 60_000));
    expect(shown).toHaveLength(1);
  });

  it('reminds when the page wakes within the grace window, but not long after', async () => {
    vi.setSystemTime(at(9, 30));
    render(<Scheduler />);
    expect(shown).toHaveLength(1);

    shown.length = 0;
    act(() => services.reminderLog.repository.commit({ lastNotifiedOn: null }));
    vi.setSystemTime(at(15, 0));
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
    expect(shown).toHaveLength(0);
  });

  it('stays quiet when turned off, when not allowed, or after practice today', async () => {
    act(() => services.preferences.update({ reminders: { enabled: false, time: '08:00' } }));
    const { unmount } = render(<Scheduler />);
    await act(() => vi.advanceTimersByTimeAsync(15 * 60_000));
    expect(shown).toHaveLength(0);
    unmount();

    vi.setSystemTime(at(7, 50, 8));
    act(() => services.preferences.update({ reminders: { enabled: true, time: '08:00' } }));
    FakeNotification.permission = 'denied';
    const second = render(<Scheduler />);
    await act(() => vi.advanceTimersByTimeAsync(15 * 60_000));
    expect(shown).toHaveLength(0);
    second.unmount();

    vi.setSystemTime(at(7, 50, 9));
    FakeNotification.permission = 'granted';
    act(() => void services.learning.record({ proverbId: 'prov-15-1', kind: 'meaning', correct: true }, at(7, 40, 9)));
    render(<Scheduler />);
    await act(() => vi.advanceTimersByTimeAsync(15 * 60_000));
    expect(shown).toHaveLength(0);
  });

  it('comes back the next day', async () => {
    render(<Scheduler />);
    await act(() => vi.advanceTimersByTimeAsync(15 * 60_000));
    expect(shown).toHaveLength(1);
    await act(() => vi.advanceTimersByTimeAsync(24 * 60 * 60_000));
    expect(shown.map((s) => s.tag)).toEqual(['wize-reminder-2026-12-07', 'wize-reminder-2026-12-08']);
  });
});
