import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { seriousViolations, settle, watchForErrors } from './helpers';

/*
 * Upgrading from a version of Wize before the learning record: a browser
 * that holds only a journal and Wisdom in Action progress (as written by
 * earlier versions) gets a learning record seeded on first load, Settings
 * describes it, and the backup file carries it.
 */

const pad = (n: number) => String(n).padStart(2, '0');
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

function v1Data() {
  const written = daysAgo(5);
  const day = dayKey(written);
  const entry = {
    id: 'je_e2e-upgrade',
    proverbId: 'prov-15-1',
    proverbReference: 'Proverbs 15:1',
    snapshot: { text: 'A gentle answer turns away wrath.', translationId: 'web', prompts: { understand: 'u', reflect: 'r', act: 'a' } },
    dailyDate: day,
    writtenOn: day,
    createdAt: written.toISOString(),
    updatedAt: written.toISOString(),
    answers: { understand: '', reflect: 'I kept my voice low in the meeting.', act: '' },
    notes: '',
  };
  const done = daysAgo(2);
  const scenario = {
    scenarioId: 'sc-unfair-criticism',
    proverbId: 'prov-3-5-6',
    selectedOptionId: 'a',
    viewedOptionIds: ['a'],
    completed: true,
    completedOn: dayKey(done),
    completedAt: done.toISOString(),
    updatedAt: done.toISOString(),
    journalPrompted: false,
  };
  return {
    'wize.journal': JSON.stringify({ version: 1, data: { [entry.id]: entry } }),
    'wize.scenarios': JSON.stringify({ version: 1, data: { [scenario.scenarioId]: scenario } }),
    'wize.preferences': JSON.stringify({ version: 1, data: { translationId: 'web', readingSize: 'standard', theme: 'system' } }),
  };
}

test('an existing journal seeds the learning record, which goes into the backup', async ({ page }) => {
  const errors = watchForErrors(page);
  // Only before the very first load: later loads must see what the app wrote.
  await page.addInitScript((data) => {
    if (localStorage.getItem('wize.journal') === null) for (const [key, value] of Object.entries(data)) localStorage.setItem(key, value);
  }, v1Data());

  await page.goto('./');
  await settle(page);

  const learning = await page.evaluate(() => JSON.parse(localStorage.getItem('wize.learning') ?? 'null'));
  expect(learning.version).toBe(1);
  expect(learning.data.seed.proverbs).toBe(2);
  expect(learning.data.attempts).toEqual([]);
  // Five days since the reflection: the old schedule's next return is at seven days, so two days from now.
  expect(learning.data.mastery['prov-15-1']).toMatchObject({ box: 1, due: dayKey(daysAgo(-2)), lastPractisedOn: dayKey(daysAgo(5)), seeded: true });
  expect(learning.data.mastery['prov-3-5-6']).toMatchObject({ box: 1, due: dayKey(daysAgo(-1)) });

  // The journal is untouched.
  const journal = await page.evaluate(() => JSON.parse(localStorage.getItem('wize.journal') ?? 'null'));
  expect(Object.keys(journal.data)).toEqual(['je_e2e-upgrade']);

  // A reload doesn't seed again.
  await page.reload();
  await settle(page);
  const again = await page.evaluate(() => JSON.parse(localStorage.getItem('wize.learning') ?? 'null'));
  expect(again.data.seed).toEqual(learning.data.seed);

  await page.goto('#/settings/data');
  await settle(page);
  await expect(page.getByText('2 proverbs in your learning record.')).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);

  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download backup' }).click()]);
  const backup = JSON.parse(await readFile((await download.path())!, 'utf8'));
  expect(backup).toMatchObject({ app: 'wize', kind: 'wize-backup', version: 1 });
  expect(Object.keys(backup.learning.mastery).sort()).toEqual(['prov-15-1', 'prov-3-5-6']);
  expect(backup.journal).toHaveLength(1);

  // Clearing learning progress leaves the journal and stays cleared after a reload.
  await page.getByRole('button', { name: 'Clear learning progress' }).click();
  await page.getByRole('button', { name: 'Clear progress' }).click();
  await expect(page.getByText(/Your learning record is empty/)).toBeVisible();
  await page.reload();
  await settle(page);
  await expect(page.getByText(/Your learning record is empty/)).toBeVisible();
  await expect(page.getByText(/You have 1 entry/)).toBeVisible();

  expect(errors).toEqual([]);
});
