import { describe, expect, it } from 'vitest';
import { getProverb } from '../content/library';
import { createEntry, entriesToMarkdown, entryExcerpt, entryPreview, filterEntries, filterIsUseful, FILTERS_FROM_ENTRIES, groupByMonth, isEntryEmpty, mergeWords, reflectingSince, sortEntries, writtenParts } from './journal';
import { currentStreak } from './streak';
import { buildShareText } from './share';

const proverb = getProverb('prov-15-1')!;
const now = new Date('2026-11-01T09:00:00Z');

describe('journal entries', () => {
  it('captures a snapshot of the proverb so history survives content changes', () => {
    const e = createEntry({ proverb, dailyDate: '2026-11-01', writtenOn: '2026-11-01', now });
    expect(e.proverbId).toBe('prov-15-1');
    expect(e.proverbReference).toBe('Proverbs 15:1');
    expect(e.snapshot.text).toBe(proverb.text);
    expect(e.snapshot.prompts).toEqual(proverb.prompts);
    expect(e.createdAt).toBe(now.toISOString());
    expect(isEntryEmpty(e)).toBe(true);
  });

  it('builds previews and detects content', () => {
    const e = createEntry({ proverb, dailyDate: null, writtenOn: '2026-11-01', now, answers: { reflect: 'A tense meeting at work.' }, notes: 'Pray first.' });
    expect(isEntryEmpty(e)).toBe(false);
    expect(entryPreview(e)).toEqual({ words: 'A tense meeting at work.', plan: '' });
    const long = entryPreview({ ...e, answers: { understand: '', reflect: 'x'.repeat(300), act: 'y '.repeat(300) } }, 50);
    expect(long.words).toHaveLength(50);
    expect(long.plan.length).toBeLessThanOrEqual(50);
  });

  it('leads a preview with your own situation, with the plan kept apart', () => {
    const e = createEntry({ proverb, dailyDate: null, writtenOn: '2026-11-01', now, answers: { understand: 'Calm words help.', reflect: 'Argued with Sam.', act: 'Apologise.' } });
    expect(entryPreview(e)).toEqual({ words: 'Argued with Sam.', plan: 'Apologise.' });
  });

  it('previews the next thing written when there is no Reflect answer, one part at a time', () => {
    const answers = { understand: ' Calm\n\nwords help. ', reflect: ' ', act: '' };
    expect(entryPreview({ answers, notes: 'A note.' })).toEqual({ words: 'Calm words help.', plan: '' });
    expect(entryPreview({ answers: { ...answers, understand: '' }, notes: 'A note.' })).toEqual({ words: 'A note.', plan: '' });
    expect(entryPreview({ answers: { understand: '', reflect: '', act: 'Listen first.' }, notes: '' })).toEqual({ words: '', plan: 'Listen first.' });
    expect(entryPreview({ answers: { understand: '', reflect: '', act: '' }, notes: '' })).toEqual({ words: '', plan: '' });
  });

  it('groups sorted entries by month', () => {
    const at = (day: string) => createEntry({ proverb, dailyDate: day, writtenOn: day, now, answers: { act: 'x' } });
    const groups = groupByMonth(sortEntries([at('2026-11-03'), at('2026-12-01'), at('2026-11-20'), at('2025-12-31')]));
    expect(groups.map((g) => [g.month, g.entries.length])).toEqual([
      ['2026-12', 1],
      ['2026-11', 2],
      ['2025-12', 1],
    ]);
    expect(groupByMonth([])).toEqual([]);
  });

  it('sorts newest first and filters', () => {
    const a = createEntry({ proverb, dailyDate: '2026-10-01', writtenOn: '2026-10-01', now, answers: { act: 'listen more' } });
    const b = createEntry({ proverb: getProverb('prov-27-17')!, dailyDate: null, writtenOn: '2026-10-20', now, answers: { act: 'call Sam' } });
    expect(sortEntries([a, b]).map((e) => e.id)).toEqual([b.id, a.id]);
    expect(filterEntries([a, b], { text: 'listen' })).toEqual([a]);
    // A phone types curly quotes, a desktop straight ones: either finds the other.
    const quoted = { ...a, notes: `I said "it's fine"` };
    expect(filterEntries([quoted, b], { text: '“it’s fine”' })).toEqual([quoted]);
    expect(filterEntries([a, b], { proverbId: 'prov-27-17' })).toEqual([b]);
    expect(filterEntries([a, b], { month: '2026-10' })).toHaveLength(2);
  });

  it('exports Markdown', () => {
    const e = createEntry({ proverb, dailyDate: '2026-11-01', writtenOn: '2026-11-01', now, answers: { understand: 'Softness has power.' } });
    const md = entriesToMarkdown([e]);
    expect(md).toContain('## Proverbs 15:1');
    expect(md).toContain('Softness has power.');
    expect(md).not.toContain('**Reflect');
  });
});

describe('streak', () => {
  it('counts consecutive days ending today or yesterday', () => {
    expect(currentStreak([], '2026-11-01')).toBe(0);
    expect(currentStreak(['2026-11-01', '2026-10-31', '2026-10-30'], '2026-11-01')).toBe(3);
    expect(currentStreak(['2026-10-31', '2026-10-30'], '2026-11-01')).toBe(2);
    expect(currentStreak(['2026-10-29'], '2026-11-01')).toBe(0);
    expect(currentStreak(['2026-11-01', '2026-11-01', '2026-10-30'], '2026-11-01')).toBe(1);
  });
});

describe('share text', () => {
  it('includes Scripture and reference, and the meaning only when asked', () => {
    const plain = buildShareText(proverb);
    expect(plain).toContain(proverb.text);
    expect(plain).toContain('Proverbs 15:1 (WEB)');
    expect(plain).not.toContain(proverb.meaning);
    expect(buildShareText(proverb, { includeMeaning: true })).toContain(proverb.meaning);
  });
});

describe('filterIsUseful', () => {
  it('waits for enough entries and a real choice', () => {
    expect(filterIsUseful(FILTERS_FROM_ENTRIES - 1, 5)).toBe(false);
    expect(filterIsUseful(FILTERS_FROM_ENTRIES, 2)).toBe(true);
    expect(filterIsUseful(100, 1)).toBe(false);
  });
});

describe('writtenParts', () => {
  it('lists only what was written, in the order it was asked, with line breaks kept', () => {
    expect(writtenParts({ answers: { understand: '  ', reflect: ' One.\n\nTwo. ', act: 'A.' }, notes: 'N.' })).toEqual([
      { part: 'reflect', text: 'One.\n\nTwo.' },
      { part: 'act', text: 'A.' },
      { part: 'notes', text: 'N.' },
    ]);
    expect(writtenParts({ answers: { understand: '', reflect: '', act: '' }, notes: ' ' })).toEqual([]);
  });
});

describe('entryExcerpt', () => {
  const e = { answers: { understand: ' U. ', reflect: '', act: 'A.' }, notes: 'N.' };
  it('returns the first non-empty part in the given order, trimmed', () => {
    expect(entryExcerpt(e, ['reflect', 'understand', 'act'])).toEqual({ part: 'understand', text: 'U.' });
    expect(entryExcerpt(e, ['act', 'understand'])).toEqual({ part: 'act', text: 'A.' });
    expect(entryExcerpt(e, ['reflect', 'notes'])).toEqual({ part: 'notes', text: 'N.' });
  });
  it('returns null when every listed part is empty', () => {
    expect(entryExcerpt(e, ['reflect'])).toBeNull();
    expect(entryExcerpt({ answers: { understand: '', reflect: '  ', act: '' }, notes: '\n' }, ['understand', 'reflect', 'act', 'notes'])).toBeNull();
  });
});

describe('mergeWords', () => {
  const words = (reflect: string, notes = '') => ({ answers: { understand: '', reflect, act: '' }, notes });
  const merged = (base: string, mine: string, theirs: string) => mergeWords(words(base), words(mine), words(theirs)).answers.reflect;

  it('takes whichever side changed an answer', () => {
    expect(merged('A', 'A mine', 'A')).toBe('A mine');
    expect(merged('A', 'A', 'A theirs')).toBe('A theirs');
    expect(merged('A', '', 'A')).toBe('');
    expect(mergeWords(words('A'), words('A mine'), words('A', 'their note'))).toEqual(words('A mine', 'their note'));
  });

  it('keeps both texts when both changed, without repeating what they share', () => {
    expect(merged('Start.', 'Start. Mine.', 'Start. Theirs.')).toBe('Start. Theirs.\n\nMine.');
    expect(merged('Start.', 'Mine.', 'Theirs.')).toBe('Theirs.\n\nMine.');
    expect(merged('', 'Mine.', 'Theirs.')).toBe('Theirs.\n\nMine.');
    expect(merged('Start.', 'Start. One. Two.', 'Start. One.')).toBe('Start. One. Two.');
    expect(merged('Start.', '', 'Start. Theirs.')).toBe('Start. Theirs.');
  });
});

describe('reflectingSince', () => {
  const on = (writtenOn: string, reflect = 'x', dailyDate: string | null = writtenOn) => createEntry({ proverb, dailyDate, writtenOn, now, answers: { reflect } });

  it('is the day the first reflection was written, whatever day it belongs to', () => {
    expect(reflectingSince([on('2026-11-04'), on('2026-11-02', 'caught up', '2026-10-01'), on('2026-11-06')], '2026-11-10')).toBe('2026-11-02');
  });

  it('claims nothing without a written entry, and ignores blank ones and days still to come', () => {
    expect(reflectingSince([], '2026-11-10')).toBeNull();
    expect(reflectingSince([on('2026-10-01', '  '), on('2027-01-01')], '2026-11-10')).toBeNull();
  });
});
