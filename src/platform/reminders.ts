/**
 * Browser side of daily reminders: notification permission, showing the
 * reminder (through the service worker where there is one, so it works
 * from an installed app in the background) and the calendar download.
 * A native build would swap this file for local notifications.
 */
import { CALENDAR_FILENAME, type ReminderMessage } from '../domain/reminders';
import { downloadFile } from './download';

export type NotificationPermissionState = 'unsupported' | 'default' | 'granted' | 'denied';

function hasNotifications(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window && typeof window.Notification === 'function';
}

/** What the browser currently allows. */
export function notificationPermission(): NotificationPermissionState {
  if (!hasNotifications()) return 'unsupported';
  const p = window.Notification.permission;
  return p === 'granted' || p === 'denied' ? p : 'default';
}

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
let watching = false;

/** Start listening for permission changes made outside Wize (browser settings), once. */
function watch() {
  if (watching || typeof window === 'undefined') return;
  watching = true;
  // Coming back from the browser's site settings.
  document.addEventListener('visibilitychange', emit);
  window.addEventListener('focus', emit);
  try {
    void navigator.permissions
      ?.query({ name: 'notifications' as PermissionName })
      .then((status) => status.addEventListener('change', emit))
      .catch(() => {});
  } catch {
    // Not available: visibility and focus checks are enough.
  }
}

/** Hear about changes to the permission. Returns an unsubscribe function. */
export function subscribeToNotificationPermission(listener: () => void): () => void {
  watch();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Ask for permission. Only call from a user's action (a button press),
 * never on load. Resolves to the outcome.
 */
export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (!hasNotifications()) return 'unsupported';
  if (notificationPermission() !== 'default') return notificationPermission();
  try {
    // Older Safari takes a callback and returns nothing.
    await new Promise<void>((resolve) => {
      const result = window.Notification.requestPermission(() => resolve());
      if (result && typeof result.then === 'function') void result.then(() => resolve(), () => resolve());
    });
  } catch {
    // Treated as not granted.
  }
  emit();
  return notificationPermission();
}

/** Wize is on screen and focused: someone is using it, so a reminder would only interrupt. */
export function isAppInUse(): boolean {
  return typeof document !== 'undefined' && document.visibilityState === 'visible' && document.hasFocus();
}

/** The app's own address (no route), worked out at runtime so any host or sub-path works. */
export function appUrl(): string {
  return `${location.origin}${location.pathname}`;
}

/**
 * Show a reminder. Through the service worker when one is active (it can
 * show it while the installed app is in the background, and opens Wize when
 * tapped), otherwise as a page notification. Resolves to false if it could
 * not be shown.
 */
export async function showReminderNotification(message: ReminderMessage): Promise<boolean> {
  if (notificationPermission() !== 'granted') return false;
  const url = `${appUrl()}#/`;
  const options: NotificationOptions = { body: message.body, tag: message.tag, icon: new URL('icon-192.png', appUrl()).href, data: { url } };
  try {
    const registration = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
    if (registration?.active) {
      await registration.showNotification(message.title, options);
      return true;
    }
  } catch {
    // Fall back to a page notification.
  }
  try {
    const notification = new window.Notification(message.title, options);
    notification.onclick = () => {
      window.focus();
      if (location.hash !== '#/') location.hash = '#/';
      notification.close();
    };
    return true;
  } catch {
    return false;
  }
}

/** Download the calendar file. */
export function downloadReminderCalendar(ics: string): void {
  downloadFile(CALENDAR_FILENAME, ics, 'text/calendar');
}
