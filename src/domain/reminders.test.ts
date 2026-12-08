import { describe, expect, it } from 'vitest';
import {
  buildReminderCalendar,
  calendarUid,
  DEFAULT_REMINDERS,
  escapeIcsText,
  foldIcsLine,
  formatReminderTime,
  icsUtcStamp,
  isReminderTime,
  MAX_CHECK_INTERVAL_MS,
  msUntilNextCheck,
  nextReminderMoment,
  REMINDER_GRACE_MINUTES,
  reminderMessage,
  sameReminders,
  sanitizeReminders,
  shouldRemind,
  type ReminderCheck,
} from './reminders';

const local = (y: number, m: number, d: number, h = 0, min = 0) => new Date(y, m - 1, d, h, min, 0, 0);
const bytes = (s: string) => new TextEncoder().encode(s).length;

describe('reminder preferences', () => {
  it('accepts only valid 24-hour times', () => {
    for (const t of ['00:00', '08:00', '12:30', '23:59']) expect(isReminderTime(t)).toBe(true);
    for (const t of ['24:00', '8:00', '08:60', '08:00:00', '', 'noon', 800, null]) expect(isReminderTime(t)).toBe(false);
  });

  it('sanitises missing or invalid data to off at 08:00', () => {
    expect(sanitizeReminders(undefined)).toEqual(DEFAULT_REMINDERS);
    expect(sanitizeReminders([])).toEqual(DEFAULT_REMINDERS);
    expect(sanitizeReminders({ enabled: 'true', time: '9am' })).toEqual({ enabled: false, time: '08:00' });
    expect(sanitizeReminders({ enabled: true, time: '06:45', extra: 1 })).toEqual({ enabled: true, time: '06:45' });
  });

  it('compares by value', () => {
    expect(sameReminders({ enabled: true, time: '08:00' }, { enabled: true, time: '08:00' })).toBe(true);
    expect(sameReminders({ enabled: true, time: '08:00' }, { enabled: false, time: '08:00' })).toBe(false);
    expect(sameReminders({ enabled: true, time: '08:00' }, { enabled: true, time: '08:01' })).toBe(false);
  });

  it('formats times for copy', () => {
    expect(formatReminderTime('08:00')).toBe('8:00am');
    expect(formatReminderTime('00:05')).toBe('12:05am');
    expect(formatReminderTime('12:00')).toBe('12:00pm');
    expect(formatReminderTime('19:30')).toBe('7:30pm');
  });
});

describe('scheduling', () => {
  it('finds the next reminder: later today, or tomorrow once it has passed', () => {
    expect(nextReminderMoment(local(2026, 12, 7, 7, 0), '08:00')).toEqual(local(2026, 12, 7, 8, 0));
    expect(nextReminderMoment(local(2026, 12, 7, 8, 0), '08:00')).toEqual(local(2026, 12, 8, 8, 0));
    expect(nextReminderMoment(local(2026, 12, 7, 21, 0), '08:00')).toEqual(local(2026, 12, 8, 8, 0));
    // Across a month and a year end.
    expect(nextReminderMoment(local(2026, 12, 31, 22, 0), '07:30')).toEqual(local(2027, 1, 1, 7, 30));
  });

  it('checks again no later than the next reminder, and never waits too long or too little', () => {
    expect(msUntilNextCheck(local(2026, 12, 7, 7, 55), '08:00')).toBe(5 * 60_000);
    expect(msUntilNextCheck(local(2026, 12, 7, 9, 0), '08:00')).toBe(MAX_CHECK_INTERVAL_MS);
    expect(msUntilNextCheck(new Date(local(2026, 12, 7, 8, 0).getTime() - 10), '08:00')).toBe(1_000);
  });

  const base: ReminderCheck = {
    now: local(2026, 12, 7, 8, 5),
    today: '2026-12-07',
    reminders: { enabled: true, time: '08:00' },
    permitted: true,
    practisedToday: false,
    lastNotifiedOn: '2026-12-06',
  };

  it('reminds once the time has come', () => {
    expect(shouldRemind(base)).toBe(true);
    expect(shouldRemind({ ...base, now: local(2026, 12, 7, 8, 0) })).toBe(true);
    expect(shouldRemind({ ...base, lastNotifiedOn: null })).toBe(true);
  });

  it('stays quiet before the time, and once the grace window has passed', () => {
    expect(shouldRemind({ ...base, now: local(2026, 12, 7, 7, 59) })).toBe(false);
    expect(shouldRemind({ ...base, now: local(2026, 12, 7, 8 + REMINDER_GRACE_MINUTES / 60, 0) })).toBe(true);
    expect(shouldRemind({ ...base, now: local(2026, 12, 7, 8 + REMINDER_GRACE_MINUTES / 60, 1) })).toBe(false);
  });

  it('stays quiet when off, not allowed, or after practice today', () => {
    expect(shouldRemind({ ...base, reminders: { enabled: false, time: '08:00' } })).toBe(false);
    expect(shouldRemind({ ...base, permitted: false })).toBe(false);
    expect(shouldRemind({ ...base, practisedToday: true })).toBe(false);
  });

  it('never reminds twice on the same day, whichever tab recorded it', () => {
    expect(shouldRemind({ ...base, lastNotifiedOn: '2026-12-07' })).toBe(false);
    // The next day it is due again.
    expect(shouldRemind({ ...base, now: local(2026, 12, 8, 8, 1), today: '2026-12-08', lastNotifiedOn: '2026-12-07' })).toBe(true);
  });
});

describe('the notification', () => {
  it('names the daily goal, tags the day and says nothing about streaks', () => {
    const message = reminderMessage('2026-12-07', 'steady');
    expect(message.title).toBe('Wize: today’s proverb');
    expect(message.body).toContain('Your daily goal: Steady.');
    expect(message.tag).toBe('wize-reminder-2026-12-07');
    expect(`${message.title} ${message.body}`).not.toMatch(/streak|lose|lost|miss/i);
  });
});

describe('the calendar file', () => {
  const ics = buildReminderCalendar({
    startOn: '2026-12-08',
    time: '07:30',
    appUrl: 'https://example.github.io/proverbs/',
    now: new Date(Date.UTC(2026, 11, 7, 19, 15, 4)),
  });
  const lines = ics.split('\r\n');

  it('uses CRLF line endings throughout, ending with one', () => {
    expect(ics.endsWith('\r\n')).toBe(true);
    expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
    expect(lines[0]).toBe('BEGIN:VCALENDAR');
    expect(lines.at(-2)).toBe('END:VCALENDAR');
  });

  it('holds one daily event at the chosen local time, with a stable UID', () => {
    expect(lines).toContain('VERSION:2.0');
    expect(lines.filter((l) => l === 'BEGIN:VEVENT')).toHaveLength(1);
    expect(lines).toContain('UID:daily-reminder@example.github.io-proverbs');
    expect(lines).toContain('RRULE:FREQ=DAILY');
    // Floating local time: no Z and no TZID, so it follows the device's timezone.
    expect(lines).toContain('DTSTART:20261208T073000');
    expect(lines).toContain('DTSTAMP:20261207T191504Z');
    expect(lines).toContain('SUMMARY:Wize: today’s proverb');
    expect(lines).toContain('URL:https://example.github.io/proverbs/');
    expect(lines).toContain('BEGIN:VALARM');
    // The same UID for any time or day, so a new download updates rather than duplicates.
    const other = buildReminderCalendar({ startOn: '2027-01-01', time: '21:00', appUrl: 'http://localhost/', now: new Date() });
    expect(other).toContain('UID:daily-reminder@localhost\r\n');
    expect(buildReminderCalendar({ startOn: '2027-01-01', time: '21:00', appUrl: 'https://example.github.io/proverbs/', now: new Date() })).toContain(
      'UID:daily-reminder@example.github.io-proverbs\r\n',
    );
    expect(other).toContain('DTSTART:20270101T210000\r\n');
  });

  it('escapes the description, which links to the app', () => {
    const unfolded = ics.replace(/\r\n /g, '');
    expect(unfolded).toContain('DESCRIPTION:A few quiet minutes with today’s proverb.\\nOpen Wize: https://example.github.io/proverbs/');
  });

  it('keeps every line within 75 octets', () => {
    for (const line of lines) expect(bytes(line)).toBeLessThanOrEqual(75);
  });

  it('contains no journal text or personal data', () => {
    expect(ics).not.toMatch(/reflect|journal|streak|XP/i);
  });
});

describe('the calendar UID', () => {
  it('comes from the host and path, so it is stable for one address and differs between addresses', () => {
    expect(calendarUid('https://example.github.io/proverbs/')).toBe('daily-reminder@example.github.io-proverbs');
    expect(calendarUid('https://example.github.io/proverbs/index.html')).toBe('daily-reminder@example.github.io-proverbs-index.html');
    expect(calendarUid('http://localhost:4211/')).toBe('daily-reminder@localhost-4211');
    expect(calendarUid('https://Wize.Example/')).toBe('daily-reminder@wize.example');
    expect(calendarUid('https://example.github.io/other/')).not.toBe(calendarUid('https://example.github.io/proverbs/'));
    expect(calendarUid('')).toBe('daily-reminder@wize');
  });
});

describe('calendar text helpers', () => {
  it('escapes backslashes, semicolons, commas and line breaks', () => {
    expect(escapeIcsText('a\\b; c, d\ne\r\nf')).toBe('a\\\\b\\; c\\, d\\ne\\nf');
    expect(escapeIcsText('Wize: today’s proverb')).toBe('Wize: today’s proverb');
  });

  it('leaves short lines alone and folds long ones with a leading space', () => {
    expect(foldIcsLine('SUMMARY:short')).toBe('SUMMARY:short');
    const long = `DESCRIPTION:${'x'.repeat(200)}`;
    const folded = foldIcsLine(long);
    const parts = folded.split('\r\n');
    expect(parts.length).toBe(3);
    expect(bytes(parts[0]!)).toBe(75);
    for (const part of parts.slice(1)) {
      expect(part.startsWith(' ')).toBe(true);
      expect(bytes(part)).toBeLessThanOrEqual(75);
    }
    expect(folded.replace(/\r\n /g, '')).toBe(long);
  });

  it('counts octets, not characters, and never splits a multi-byte character', () => {
    const long = `SUMMARY:${'’'.repeat(60)}`; // 3 bytes each
    const folded = foldIcsLine(long);
    for (const part of folded.split('\r\n')) {
      expect(bytes(part)).toBeLessThanOrEqual(75);
      expect(part).not.toContain('�');
    }
    expect(folded.replace(/\r\n /g, '')).toBe(long);
    expect(bytes(folded.split('\r\n')[0]!)).toBe(74); // 8 + 22 × 3; a 23rd would make 77
  });

  it('formats UTC timestamps', () => {
    expect(icsUtcStamp(new Date(Date.UTC(2026, 0, 2, 3, 4, 5)))).toBe('20260102T030405Z');
  });
});
