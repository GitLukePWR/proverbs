import { DAILY_GOAL_LABELS } from './habit';
import type { DailyGoal, DateKey } from './types';

/**
 * Daily reminders. Pure logic, no browser APIs: the preference itself, when
 * a reminder is due, what it says, and the calendar (.ics) file. Showing the
 * notification and downloading the file live in `platform/reminders.ts`.
 *
 * Wize has no server, so a reminder can only be shown while Wize is open in
 * a tab or installed and running. The calendar file is the fallback that
 * works everywhere, with Wize closed.
 */

/** A local time of day, "HH:MM" on the 24-hour clock. */
export type ReminderTime = string;

export interface ReminderPreferences {
  /** The person turned daily reminders on. Notifications also need the browser's permission. */
  enabled: boolean;
  /** When to remind, in local time. */
  time: ReminderTime;
}

export const DEFAULT_REMINDER_TIME: ReminderTime = '08:00';

export const DEFAULT_REMINDERS: ReminderPreferences = { enabled: false, time: DEFAULT_REMINDER_TIME };

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isReminderTime(value: unknown): value is ReminderTime {
  return typeof value === 'string' && TIME_PATTERN.test(value);
}

/** Hours and minutes of a valid time. */
export function parseReminderTime(time: ReminderTime): { hour: number; minute: number } {
  const match = TIME_PATTERN.exec(time);
  if (!match) return { hour: 8, minute: 0 };
  return { hour: Number(match[1]), minute: Number(match[2]) };
}

/** Coerce stored data into valid reminder preferences (older documents have none). */
export function sanitizeReminders(value: unknown): ReminderPreferences {
  const d = typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
  return { enabled: d.enabled === true, time: isReminderTime(d.time) ? d.time : DEFAULT_REMINDER_TIME };
}

export const sameReminders = (a: ReminderPreferences, b: ReminderPreferences) => a.enabled === b.enabled && a.time === b.time;

/* ------------------------------------------------------------------ */
/* Scheduling                                                          */
/* ------------------------------------------------------------------ */

/**
 * How late a reminder may still be shown. A laptop that wakes at 3pm
 * shouldn't announce an 8am reminder; within this window it still helps.
 */
export const REMINDER_GRACE_MINUTES = 120;

/** The moment today's reminder falls due, in local time (safe across clock changes). */
export function reminderMomentOn(day: Date, time: ReminderTime): Date {
  const { hour, minute } = parseReminderTime(time);
  const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute, 0, 0);
  return at;
}

/** The next moment a reminder falls due: today's if it is still ahead, otherwise tomorrow's. */
export function nextReminderMoment(now: Date, time: ReminderTime): Date {
  const today = reminderMomentOn(now, time);
  if (today.getTime() > now.getTime()) return today;
  return reminderMomentOn(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), time);
}

export interface ReminderCheck {
  now: Date;
  /** Today's local date key (the same day as `now`). */
  today: DateKey;
  reminders: ReminderPreferences;
  /** Notifications are allowed by the browser. */
  permitted: boolean;
  /** Any practice already today: no need to remind. */
  practisedToday: boolean;
  /** The last day a reminder was shown on this device, by any tab. */
  lastNotifiedOn: DateKey | null;
}

/**
 * Whether to show today's reminder now. Quiet unless it is turned on and
 * allowed, the time has come (and not passed by more than the grace window),
 * nothing has been practised today, and no tab has already shown one today.
 */
export function shouldRemind({ now, today, reminders, permitted, practisedToday, lastNotifiedOn }: ReminderCheck): boolean {
  if (!reminders.enabled || !permitted || practisedToday) return false;
  if (lastNotifiedOn === today) return false;
  const due = reminderMomentOn(now, reminders.time).getTime();
  const t = now.getTime();
  return t >= due && t - due <= REMINDER_GRACE_MINUTES * 60_000;
}

/** The longest a timer is left to run before checking again (browsers delay long timers in background tabs). */
export const MAX_CHECK_INTERVAL_MS = 15 * 60_000;

/** How long to wait before checking again: until the next reminder time, at most MAX_CHECK_INTERVAL_MS. */
export function msUntilNextCheck(now: Date, time: ReminderTime): number {
  const wait = nextReminderMoment(now, time).getTime() - now.getTime();
  return Math.max(1_000, Math.min(wait, MAX_CHECK_INTERVAL_MS));
}

/* ------------------------------------------------------------------ */
/* Wording                                                             */
/* ------------------------------------------------------------------ */

export const REMINDER_TITLE = 'Wize: today’s proverb';

export interface ReminderMessage {
  title: string;
  body: string;
  /** Lets the system replace rather than stack a second reminder for the same day. */
  tag: string;
}

/** The notification. Calm and inviting; it never mentions the streak. */
export function reminderMessage(today: DateKey, goal: DailyGoal): ReminderMessage {
  return {
    title: REMINDER_TITLE,
    body: `A few quiet minutes with today’s proverb. Your daily goal: ${DAILY_GOAL_LABELS[goal].label}.`,
    tag: `wize-reminder-${today}`,
  };
}

/** "08:00" → "8:00am"; used in copy. */
export function formatReminderTime(time: ReminderTime): string {
  const { hour, minute } = parseReminderTime(time);
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:${String(minute).padStart(2, '0')}${hour < 12 ? 'am' : 'pm'}`;
}

/* ------------------------------------------------------------------ */
/* Calendar file (RFC 5545)                                            */
/* ------------------------------------------------------------------ */

/**
 * The event's UID: the same for every download from one Wize address (so a
 * calendar that supports it updates the event rather than adding another),
 * and different for Wize at another address. Made from the host and path,
 * keeping only letters, digits, dots and hyphens.
 */
export function calendarUid(appUrl: string): string {
  let place = appUrl;
  try {
    const url = new URL(appUrl);
    place = `${url.host}${url.pathname}`;
  } catch {
    // Not a full URL: use it as it is.
  }
  const safe = place
    .toLowerCase()
    .replace(/[^a-z0-9.-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `daily-reminder@${safe || 'wize'}`;
}

export const CALENDAR_FILENAME = 'wize-daily-reminder.ics';

/** Escape a TEXT value: backslash, semicolon, comma and line breaks. */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');
}

const utf8Length = (s: string) => new TextEncoder().encode(s).length;

/**
 * Fold a content line so no line is longer than 75 octets (UTF-8 bytes),
 * continuing with a single space. Never splits a character.
 */
export function foldIcsLine(line: string): string {
  if (utf8Length(line) <= 75) return line;
  const parts: string[] = [];
  let current = '';
  let size = 0;
  let limit = 75;
  for (const char of line) {
    const bytes = utf8Length(char);
    if (size + bytes > limit) {
      parts.push(current);
      current = '';
      size = 0;
      limit = 74; // the leading space of a continuation line counts toward its 75
    }
    current += char;
    size += bytes;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

const pad2 = (n: number) => String(n).padStart(2, '0');

/** A UTC timestamp, e.g. 20261207T191500Z. */
export function icsUtcStamp(date: Date): string {
  return `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`;
}

export interface CalendarInput {
  /** The first day of the reminder, as a local date key. */
  startOn: DateKey;
  time: ReminderTime;
  /** The app's own address, worked out at runtime. */
  appUrl: string;
  /** When the file was made (DTSTAMP). */
  now: Date;
}

/**
 * A calendar file with one event that repeats every day at the chosen time,
 * in floating local time (it follows whatever timezone the device is in).
 * It holds no personal data: no journal text, nothing about progress.
 */
export function buildReminderCalendar({ startOn, time, appUrl, now }: CalendarInput): string {
  const { hour, minute } = parseReminderTime(time);
  const date = startOn.replace(/-/g, '');
  const start = `${date}T${pad2(hour)}${pad2(minute)}00`;
  const description = `A few quiet minutes with today’s proverb.\nOpen Wize: ${appUrl}`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Wize//Daily reminder//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${calendarUid(appUrl)}`,
    `DTSTAMP:${icsUtcStamp(now)}`,
    `DTSTART:${start}`,
    'DURATION:PT10M',
    'RRULE:FREQ=DAILY',
    `SUMMARY:${escapeIcsText(REMINDER_TITLE)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `URL:${appUrl}`,
    'TRANSP:TRANSPARENT',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(REMINDER_TITLE)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(foldIcsLine).join('\r\n') + '\r\n';
}
