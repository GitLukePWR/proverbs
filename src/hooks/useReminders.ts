import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { services } from '../app/services';
import { toDateKey } from '../domain/dates';
import { buildReminderCalendar, msUntilNextCheck, reminderMessage, shouldRemind, type ReminderTime } from '../domain/reminders';
import {
  appUrl,
  downloadReminderCalendar,
  isAppInUse,
  notificationPermission,
  type NotificationPermissionState,
  requestNotificationPermission,
  showReminderNotification,
  subscribeToNotificationPermission,
} from '../platform/reminders';
import { useHabit } from './useHabit';
import { usePreferences } from './useStores';

/** What the browser allows for notifications, kept current. */
export function useNotificationPermission(): NotificationPermissionState {
  return useSyncExternalStore(subscribeToNotificationPermission, notificationPermission, () => 'unsupported' as const);
}

export type TurnOnResult = 'on' | 'denied' | 'unsupported';

/** Reminder settings and actions, shared by Settings › Reminders and the offer after a finished day. */
export function useReminderControls() {
  const { reminders } = usePreferences();
  const permission = useNotificationPermission();

  const save = (patch: Partial<typeof reminders>) => services.preferences.update({ reminders: { ...services.preferences.repository.getSnapshot().reminders, ...patch } });

  /** Ask for permission if needed (call from a button press), then turn reminders on if allowed. */
  const turnOn = async (): Promise<TurnOnResult> => {
    const result = await requestNotificationPermission();
    if (result !== 'granted') return result === 'unsupported' ? 'unsupported' : 'denied';
    save({ enabled: true });
    return 'on';
  };

  return {
    reminders,
    permission,
    /** On and able to notify. */
    active: reminders.enabled && permission === 'granted',
    turnOn,
    turnOff: () => save({ enabled: false }),
    setTime: (time: ReminderTime) => save({ time }),
    downloadCalendar: () => {
      const now = new Date();
      downloadReminderCalendar(buildReminderCalendar({ startOn: toDateKey(now), time: reminders.time, appUrl: appUrl(), now }));
    },
  };
}

/**
 * Shows the daily reminder while Wize is open (mounted once, in the app
 * shell). Checks at the chosen time, and again whenever the page wakes, and
 * stays quiet if today already has practice. Every tab runs this, so each
 * one claims the day in shared storage first and only the first one shows
 * the reminder.
 */
export function useReminderScheduler() {
  const { reminders, dailyGoal } = usePreferences();
  const permission = useNotificationPermission();
  const { todayXp, today } = useHabit();
  const latest = useRef({ dailyGoal, practisedToday: todayXp > 0, today });
  useEffect(() => {
    latest.current = { dailyGoal, practisedToday: todayXp > 0, today };
  });

  const check = useCallback(() => {
    const now = new Date();
    const day = toDateKey(now);
    const { dailyGoal: goal, practisedToday, today: shownDay } = latest.current;
    const due = shouldRemind({
      now,
      today: day,
      reminders,
      permitted: permission === 'granted',
      // Practice counted for an earlier day (the page slept past midnight) doesn't count for today.
      practisedToday: practisedToday && shownDay === day,
      lastNotifiedOn: services.reminderLog.repository.sync().lastNotifiedOn,
    });
    // Someone using Wize right now needs no reminder; the day stays unclaimed, so it can still come once they leave.
    if (!due || isAppInUse()) return;
    // The permission may have changed since the last render (browser settings).
    if (notificationPermission() !== 'granted') return;
    const previous = services.reminderLog.repository.getSnapshot().lastNotifiedOn;
    if (!services.reminderLog.claim(day)) return;
    void showReminderNotification(reminderMessage(day, goal)).then((shown) => {
      if (!shown) services.reminderLog.release(day, previous);
    });
  }, [reminders, permission]);

  useEffect(() => {
    if (!reminders.enabled || permission !== 'granted') return;
    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        check();
        schedule();
      }, msUntilNextCheck(new Date(), reminders.time));
    };
    const wake = () => {
      check();
      schedule();
    };
    wake();
    document.addEventListener('visibilitychange', wake);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [reminders.enabled, reminders.time, permission, check]);
}
