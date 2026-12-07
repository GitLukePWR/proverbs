import { describe, expect, it } from 'vitest';
import { JOURNEYS } from '../content/journeys';
import { journeyReflections } from './journeyRecap';
import { journeyProgress, reflectedProverbIds, type Journey } from './journeys';
import type { JournalEntry } from './types';

const journey: Journey = {
  id: 'jr-test',
  title: 'Test',
  topic: 'speech',
  summary: 's',
  outcome: 'o',
  steps: [
    { proverbId: 'prov-a', title: 'A' },
    { proverbId: 'prov-b', title: 'B' },
    { proverbId: 'prov-c', title: 'C' },
  ],
};

let seq = 0;
function entry(proverbId: string, day: string, answers: Partial<JournalEntry['answers']> = {}, extra: Partial<JournalEntry> = {}): JournalEntry {
  seq += 1;
  return {
    id: `e${String(seq).padStart(3, '0')}`,
    proverbId,
    proverbReference: proverbId,
    snapshot: { text: '…', translationId: 'web', prompts: { understand: 'U', reflect: 'R', act: 'A' } },
    dailyDate: day,
    writtenOn: day,
    createdAt: `${day}T08:00:00.000Z`,
    updatedAt: `${day}T08:00:00.000Z`,
    answers: { understand: '', reflect: '', act: '', ...answers },
    notes: '',
    ...extra,
  };
}

describe('journeyReflections', () => {
  it('returns one null per step for an empty journal', () => {
    expect(journeyReflections(journey, [])).toEqual([null, null, null]);
  });

  it('keeps step order and leaves unreflected steps null', () => {
    const c = entry('prov-c', '2026-12-01', { act: 'Pause first.' });
    const a = entry('prov-a', '2026-12-03', { act: 'Ask one question.' });
    const result = journeyReflections(journey, [c, a]);
    expect(result.map((r) => r?.entryId ?? null)).toEqual([a.id, null, c.id]);
  });

  it('prefers Act, then Reflect, Understand and notes', () => {
    const steps = journeyReflections(journey, [
      entry('prov-a', '2026-12-01', { understand: 'U.', reflect: 'R.', act: 'A.' }),
      entry('prov-b', '2026-12-01', { understand: 'U.', reflect: 'R.' }),
      entry('prov-c', '2026-12-01', {}, { notes: 'Just a note.' }),
    ]);
    expect(steps.map((s) => s && [s.part, s.text])).toEqual([
      ['act', 'A.'],
      ['reflect', 'R.'],
      ['notes', 'Just a note.'],
    ]);
  });

  it('trims the text and skips whitespace-only answers', () => {
    const [a] = journeyReflections(journey, [entry('prov-a', '2026-12-01', { act: '   ', understand: '  Slow down.\n' })]);
    expect(a).toMatchObject({ part: 'understand', text: 'Slow down.' });
  });

  it('uses the latest day for a proverb reflected on more than once, and counts its entries', () => {
    const older = entry('prov-a', '2026-11-01', { act: 'Old plan.' }, { updatedAt: '2026-12-05T09:00:00.000Z' });
    const newer = entry('prov-a', '2026-12-02', { act: 'New plan.' });
    const [a] = journeyReflections(journey, [newer, older]);
    expect(a).toMatchObject({ entryId: newer.id, text: 'New plan.', day: '2026-12-02', entryCount: 2 });
  });

  it('breaks a same-day tie by the latest edit', () => {
    const first = entry('prov-a', '2026-12-02', { act: 'First.' }, { dailyDate: null, updatedAt: '2026-12-02T08:00:00.000Z' });
    const second = entry('prov-a', '2026-12-02', { act: 'Second.' }, { dailyDate: null, updatedAt: '2026-12-02T20:00:00.000Z' });
    expect(journeyReflections(journey, [first, second])[0]?.text).toBe('Second.');
  });

  it('ignores empty entries and entries on proverbs outside the journey', () => {
    const empty = entry('prov-a', '2026-12-04');
    const outside = entry('prov-z', '2026-12-04', { act: 'Elsewhere.' });
    const real = entry('prov-a', '2026-12-01', { reflect: 'Real.' });
    const [a, b] = journeyReflections(journey, [empty, outside, real]);
    expect(a).toMatchObject({ entryId: real.id, entryCount: 1 });
    expect(b).toBeNull();
  });

  it('uses the day an entry was written when it is not tied to a daily date', () => {
    const e = entry('prov-b', '2026-12-01', { act: 'x' }, { dailyDate: null, writtenOn: '2026-11-20' });
    expect(journeyReflections(journey, [e])[1]?.day).toBe('2026-11-20');
  });

  it('has a line exactly for the steps the journey map marks as done', () => {
    const entries = [
      entry('prov-18-21', '2026-12-01', { reflect: 'x' }),
      entry('prov-15-1', '2026-12-02', {}, { notes: 'y' }),
      entry('prov-15-1', '2026-12-03'),
      entry('prov-14-29', '2026-12-03', { act: 'z' }),
    ];
    const reflected = reflectedProverbIds(entries);
    for (const j of JOURNEYS) {
      expect(journeyReflections(j, entries).map((r) => r !== null)).toEqual(journeyProgress(j, reflected).done);
    }
  });
});
