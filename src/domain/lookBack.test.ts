import { describe, expect, it } from 'vitest';
import { addDays } from './dates';
import { pickLookBack, timeAgoLabel } from './lookBack';
import type { JournalEntry } from './types';

let seq = 0;
function entry(day: string, answers: Partial<JournalEntry['answers']> = { reflect: 'At work.' }, extra: Partial<JournalEntry> = {}): JournalEntry {
  seq += 1;
  return {
    id: `e${String(seq).padStart(3, '0')}`,
    proverbId: 'prov-15-1',
    proverbReference: 'Proverbs 15:1',
    snapshot: { text: 'A gentle answer…', translationId: 'web', prompts: { understand: 'U', reflect: 'R', act: 'A' } },
    dailyDate: day,
    writtenOn: day,
    createdAt: `${day}T08:00:00.000Z`,
    updatedAt: `${day}T08:00:00.000Z`,
    answers: { understand: '', reflect: '', act: '', ...answers },
    notes: '',
    ...extra,
  };
}

const TODAY = '2026-12-05';

describe('pickLookBack', () => {
  it('returns nothing for an empty journal or one with only recent entries', () => {
    expect(pickLookBack([], TODAY)).toBeNull();
    expect(pickLookBack([entry(TODAY), entry('2026-12-04'), entry('2026-11-29')], TODAY)).toBeNull();
  });

  it('ignores empty and whitespace-only entries', () => {
    expect(pickLookBack([entry('2026-10-01', { reflect: '   ' })], TODAY)).toBeNull();
  });

  it('includes an entry exactly a week old', () => {
    const e = entry('2026-11-28');
    expect(pickLookBack([e], TODAY)).toMatchObject({ entry: e, label: '1 week ago', anniversary: false });
  });

  it('treats whole years as anniversaries, nearest first', () => {
    const year = entry('2025-12-05');
    const three = entry('2023-12-05');
    const recent = entry('2026-11-05');
    expect(pickLookBack([recent, three, year], TODAY)).toMatchObject({ entry: year, label: 'A year ago today', anniversary: true });
    expect(pickLookBack([recent, three], TODAY)).toMatchObject({ entry: three, label: '3 years ago today' });
  });

  it('does not treat a month or a week as an anniversary', () => {
    expect(pickLookBack([entry('2026-11-05')], TODAY)).toMatchObject({ anniversary: false, label: '4 weeks ago' });
  });

  it('stops looking for anniversaries after ten years', () => {
    expect(pickLookBack([entry('2016-12-05')], TODAY)?.anniversary).toBe(true);
    expect(pickLookBack([entry('2015-12-05')], TODAY)).toMatchObject({ anniversary: false, label: '11 years ago' });
  });

  it('crosses the year boundary from January', () => {
    expect(pickLookBack([entry('2025-01-03')], '2026-01-03')?.label).toBe('A year ago today');
  });

  it('skips anniversaries that do not exist, such as 29 February', () => {
    expect(pickLookBack([entry('2024-02-29')], '2028-02-29')?.label).toBe('4 years ago today');
    expect(pickLookBack([entry('2027-02-28')], '2028-02-29')).toMatchObject({ anniversary: false });
  });

  it('uses the daily date for entries written later', () => {
    const e = entry('2025-12-05', { reflect: 'Caught up later.' }, { writtenOn: '2025-12-20' });
    expect(pickLookBack([e], TODAY)?.label).toBe('A year ago today');
  });

  it('shows the latest-edited entry when an anniversary day has two', () => {
    const older = entry('2025-12-05', { reflect: 'First' }, { updatedAt: '2025-12-05T08:00:00.000Z' });
    const newer = entry('2025-12-05', { reflect: 'Second' }, { updatedAt: '2025-12-05T21:00:00.000Z' });
    expect(pickLookBack([older, newer], TODAY)?.text).toBe('Second');
  });

  it('rotates through older entries deterministically', () => {
    const entries = [entry('2026-10-02'), entry('2026-10-09'), entry('2026-10-17'), entry('2026-10-25')];
    const seen = new Set<string>();
    for (let i = 0; i < 30; i++) {
      const day = addDays('2026-11-20', i);
      const first = pickLookBack(entries, day);
      expect(pickLookBack(entries, day)).toEqual(first);
      seen.add(first!.entry.id);
    }
    expect(seen.size).toBe(4);
  });

  it('never shows the same entry two days running for a daily writer, and rarely says "today"', () => {
    const entries = Array.from({ length: 400 }, (_, i) => entry(addDays('2025-01-01', i)));
    const end = addDays('2025-01-01', 399);
    let previous = '';
    let anniversaries = 0;
    for (let i = 0; i < 120; i++) {
      const day = addDays(end, -i);
      const pick = pickLookBack(entries.filter((e) => e.dailyDate! <= day), day)!;
      if (pick.anniversary) anniversaries += 1;
      else expect(pick.entry.id).not.toBe(previous);
      previous = pick.entry.id;
    }
    // Only the last ~35 days have a year-ago entry.
    expect(anniversaries).toBeLessThanOrEqual(36);
  });

  it('shows Reflect first, then Act, Understand and notes', () => {
    const all = entry('2026-11-28', { understand: 'U text', reflect: ' R text ', act: 'A text' });
    expect(pickLookBack([all], TODAY)).toMatchObject({ part: 'reflect', text: 'R text' });
    const act = entry('2026-11-28', { understand: 'U text', act: 'A text' });
    expect(pickLookBack([act], TODAY)).toMatchObject({ part: 'act', text: 'A text' });
    const understand = entry('2026-11-28', { understand: 'U text' });
    expect(pickLookBack([understand], TODAY)).toMatchObject({ part: 'understand' });
    const notes = entry('2026-11-28', {}, { notes: 'Just a note' });
    expect(pickLookBack([notes], TODAY)).toMatchObject({ part: 'notes', text: 'Just a note' });
  });
});

describe('timeAgoLabel', () => {
  it.each([
    ['2026-11-28', '1 week ago'],
    ['2026-11-20', '2 weeks ago'],
    ['2026-10-12', '7 weeks ago'],
    ['2026-10-10', '2 months ago'],
    ['2026-03-01', '9 months ago'],
    ['2025-11-01', 'A year ago'],
    ['2023-01-01', '3 years ago'],
  ])('%s → %s', (day, label) => {
    expect(timeAgoLabel(day, TODAY)).toBe(label);
  });
});
