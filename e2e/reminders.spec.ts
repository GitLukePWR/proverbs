import { readFile } from 'node:fs/promises';
import { expect, test, type BrowserContext } from '@playwright/test';
import { VIEWPORTS, horizontalOverflow, seriousViolations, settle, watchForErrors } from './helpers';

/*
 * Reminders: turning on the daily notification (with a stand-in for the
 * browser's permission prompt), the calendar download, and one reminder a
 * day however many tabs are open.
 */

/** Replace the Notification API (and the service worker's) with a recorder. `answer` is what the permission prompt returns. */
async function fakeNotifications(context: BrowserContext, permission: 'default' | 'granted', answer: 'granted' | 'denied' = 'granted') {
  await context.addInitScript(
    ({ permission, answer }) => {
      const w = window as unknown as { __shown: unknown[]; __asked: number; Notification: unknown };
      w.__shown = [];
      w.__asked = 0;
      class FakeNotification {
        static permission: string = permission;
        static async requestPermission() {
          w.__asked++;
          FakeNotification.permission = answer;
          return answer;
        }
        onclick: unknown = null;
        constructor(title: string, options: NotificationOptions) {
          w.__shown.push({ title, body: options.body, tag: options.tag });
        }
        close() {}
      }
      w.Notification = FakeNotification;
      ServiceWorkerRegistration.prototype.showNotification = async function (title: string, options?: NotificationOptions) {
        w.__shown.push({ title, body: options?.body, tag: options?.tag });
      };
    },
    { permission, answer },
  );
}

const JOURNAL_TEXT = 'A private line that must never leave the journal.';

test('turning reminders on asks once, and the calendar file holds a daily event at the chosen time', async ({ page, context, baseURL }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  const errors = watchForErrors(page);
  await fakeNotifications(context, 'default', 'granted');
  await context.addInitScript((text) => {
    if (localStorage.getItem('wize.journal') !== null) return;
    const now = new Date().toISOString();
    const day = now.slice(0, 10);
    localStorage.setItem(
      'wize.journal',
      JSON.stringify({
        version: 1,
        data: {
          je_r: {
            id: 'je_r',
            proverbId: 'prov-15-1',
            proverbReference: 'Proverbs 15:1',
            snapshot: { text: 'A gentle answer turns away wrath.', translationId: 'web', prompts: { understand: 'u', reflect: 'r', act: 'a' } },
            dailyDate: day,
            writtenOn: day,
            createdAt: now,
            updatedAt: now,
            answers: { understand: '', reflect: text, act: '' },
            notes: '',
          },
        },
      }),
    );
  }, JOURNAL_TEXT);

  await page.goto('./#/settings#reminders');
  await settle(page);
  // Never asked on load.
  expect(await page.evaluate(() => (window as unknown as { __asked: number }).__asked)).toBe(0);

  const toggle = page.getByRole('switch', { name: 'Daily notification' });
  await expect(toggle).toHaveAttribute('aria-checked', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
  expect(await page.evaluate(() => (window as unknown as { __asked: number }).__asked)).toBe(1);
  await expect(page.getByText('On: a reminder at 8:00am each day.')).toBeVisible();

  await page.getByLabel('Reminder time').fill('07:45');
  await expect(page.getByText('On: a reminder at 7:45am each day.')).toBeVisible();
  const prefs = await page.evaluate(() => JSON.parse(localStorage.getItem('wize.preferences') ?? 'null'));
  expect(prefs.data.reminders).toEqual({ enabled: true, time: '07:45' });

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Add to calendar' }).click()]);
  expect(download.suggestedFilename()).toBe('wize-daily-reminder.ics');
  const ics = await readFile(await download.path(), 'utf8');
  expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
  expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  expect(ics).toContain('RRULE:FREQ=DAILY\r\n');
  expect(ics).toMatch(/\r\nDTSTART:\d{8}T074500\r\n/);
  // The UID comes from the app's own host and path, e.g. localhost:4211/ → localhost-4211.
  expect(ics).toContain(`UID:daily-reminder@${new URL(baseURL!).host.replace(/[^a-z0-9.-]+/g, '-')}\r\n`);
  expect(ics).toContain('SUMMARY:Wize: today’s proverb\r\n');
  expect(ics).toContain(`URL:${baseURL}\r\n`);
  expect(ics).not.toContain('private line');
  for (const line of ics.split('\r\n')) expect(Buffer.byteLength(line, 'utf8')).toBeLessThanOrEqual(75);

  await settle(page);
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  expect(await seriousViolations(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test('a refused permission leaves reminders off and points to the calendar', async ({ page, context }) => {
  await fakeNotifications(context, 'default', 'denied');
  await page.goto('./#/settings#reminders');
  await settle(page);
  await page.getByRole('switch', { name: 'Daily notification' }).click();
  await expect(page.getByText(/Notifications weren’t allowed, and that’s fine/)).toBeVisible();
  await expect(page.getByRole('switch', { name: 'Daily notification' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Add to calendar' })).toBeEnabled();
  await settle(page);
  expect(await seriousViolations(page)).toEqual([]);
});

test('one reminder a day, however many tabs are open', async ({ context }) => {
  await fakeNotifications(context, 'granted');
  await context.addInitScript(() => {
    // Wize is open but not in front (another app has focus), so a reminder is welcome.
    Document.prototype.hasFocus = () => false;
    if (localStorage.getItem('wize.preferences') !== null) return;
    localStorage.setItem(
      'wize.preferences',
      JSON.stringify({ version: 1, data: { welcomeDismissed: true, dailyGoal: 'full', reminders: { enabled: true, time: '08:00' } } }),
    );
  });
  const first = await context.newPage();
  await first.clock.install({ time: new Date(2026, 11, 7, 8, 5) });
  await first.goto('./');
  await settle(first);
  const shown = (p: typeof first) => p.evaluate(() => (window as unknown as { __shown: { title: string; body: string; tag: string }[] }).__shown);
  await expect.poll(() => shown(first)).toHaveLength(1);
  const [reminder] = await shown(first);
  expect(reminder).toMatchObject({ title: 'Wize: today’s proverb', tag: 'wize-reminder-2026-12-07' });
  expect(reminder!.body).toContain('Your daily goal: Full.');
  expect(reminder!.body).not.toMatch(/streak/i);

  const second = await context.newPage();
  await second.clock.install({ time: new Date(2026, 11, 7, 8, 6) });
  await second.goto('./');
  await settle(second);
  await second.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  expect(await shown(second)).toHaveLength(0);
  expect(await shown(first)).toHaveLength(1);
});

test('no reminder while someone is using Wize', async ({ page, context }) => {
  await fakeNotifications(context, 'granted');
  await context.addInitScript(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
    Document.prototype.hasFocus = () => true;
    if (localStorage.getItem('wize.preferences') === null)
      localStorage.setItem('wize.preferences', JSON.stringify({ version: 1, data: { welcomeDismissed: true, reminders: { enabled: true, time: '08:00' } } }));
  });
  await page.clock.install({ time: new Date(2026, 11, 7, 8, 30) });
  await page.goto('./');
  await settle(page);
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  expect(await page.evaluate(() => (window as unknown as { __shown: unknown[] }).__shown)).toHaveLength(0);
  expect(await page.evaluate(() => localStorage.getItem('wize.reminderLog'))).toBeNull();
});

test('the offer after a finished day asks for permission only when chosen, once', async ({ page, context }) => {
  await page.setViewportSize(VIEWPORTS.phone);
  const errors = watchForErrors(page);
  await fakeNotifications(context, 'default', 'granted');
  await context.addInitScript(() => {
    if (localStorage.getItem('wize.preferences') === null) localStorage.setItem('wize.preferences', JSON.stringify({ version: 1, data: { welcomeDismissed: true } }));
  });
  await page.goto('./#/?step=reflect');
  await settle(page);
  const offer = page.getByRole('region', { name: 'A gentle reminder tomorrow?' });
  await expect(offer).toHaveCount(0);
  await page.getByRole('textbox', { name: /^Reflect/ }).fill('Answer gently when I am criticised at work.');
  await expect(page.getByText(/Saved on this device/)).toBeVisible();
  await page.getByRole('button', { name: 'Finish' }).click();

  await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
  await expect(offer).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { __asked: number }).__asked)).toBe(0);
  await settle(page);
  expect(await seriousViolations(page)).toEqual([]);

  await offer.getByRole('button', { name: 'Remind me daily' }).click();
  await expect(offer.getByText(/Done. Wize will remind you at 8:00am/)).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { __asked: number }).__asked)).toBe(1);

  // Answered once, it doesn't come back.
  await page.reload();
  await settle(page);
  await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
  await expect(offer).toHaveCount(0);
  expect(errors).toEqual([]);
});
