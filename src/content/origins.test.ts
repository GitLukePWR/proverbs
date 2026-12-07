import { describe, expect, it } from 'vitest';
import { compareVerse } from '../domain/origins';
import { listProverbs } from './library';
import { ORIGINS, originFor, originRange } from './origins';
import { DEFAULT_TRANSLATION_ID, getChapterVerses } from './translations';

/** Lower-case, typographic quotes made plain, punctuation dropped, whitespace collapsed. */
const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^a-z' ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Typographic quote marks made plain; nothing else changes. */
const marks = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

const CHAPTERS = Array.from({ length: 31 }, (_, i) => i + 1);
const verseCount = (chapter: number) => getChapterVerses(DEFAULT_TRANSLATION_ID, chapter).length;

describe('origins: sections of the Book of Proverbs', () => {
  it('cover every verse of chapters 1–31 exactly once', () => {
    for (const chapter of CHAPTERS) {
      const count = verseCount(chapter);
      expect(count).toBeGreaterThan(0);
      for (let verse = 1; verse <= count; verse++) {
        const matches = ORIGINS.filter(
          (s) => compareVerse(s.start, { chapter, verse }) <= 0 && compareVerse({ chapter, verse }, s.end) <= 0,
        );
        expect(matches.map((s) => s.id), `Proverbs ${chapter}:${verse}`).toHaveLength(1);
      }
    }
  });

  it('are in book order, each running straight on from the last, with real start and end verses', () => {
    expect(ORIGINS[0]!.start).toEqual({ chapter: 1, verse: 1 });
    const last = ORIGINS[ORIGINS.length - 1]!;
    expect(last.end).toEqual({ chapter: 31, verse: verseCount(31) });
    for (const s of ORIGINS) {
      expect(compareVerse(s.start, s.end)).toBeLessThanOrEqual(0);
      expect(s.start.verse).toBeLessThanOrEqual(verseCount(s.start.chapter));
      expect(s.end.verse).toBeLessThanOrEqual(verseCount(s.end.chapter));
    }
    for (let i = 1; i < ORIGINS.length; i++) {
      const prev = ORIGINS[i - 1]!.end;
      const next =
        prev.verse === verseCount(prev.chapter) ? { chapter: prev.chapter + 1, verse: 1 } : { chapter: prev.chapter, verse: prev.verse + 1 };
      expect(ORIGINS[i]!.start, ORIGINS[i]!.id).toEqual(next);
    }
  });

  it('have the expected stable IDs and ranges', () => {
    expect(ORIGINS.map((s) => [s.id, originRange(s)])).toEqual([
      ['or-prologue', 'Proverbs 1–9'],
      ['or-solomon-1', 'Proverbs 10:1–22:16'],
      ['or-words-of-the-wise', 'Proverbs 22:17–24:22'],
      ['or-more-sayings-of-the-wise', 'Proverbs 24:23–34'],
      ['or-hezekiah', 'Proverbs 25–29'],
      ['or-agur', 'Proverbs 30'],
      ['or-lemuel', 'Proverbs 31:1–9'],
      ['or-woman-of-strength', 'Proverbs 31:10–31'],
    ]);
  });

  it.each(ORIGINS.map((s) => [s.id, s] as const))('%s has a title and a two- or three-sentence summary', (_id, s) => {
    expect(s.title.length).toBeGreaterThan(0);
    expect(s.title).toBe(s.title.trim());
    expect(s.summary).toBe(s.summary.trim());
    expect(s.summary).not.toMatch(/\s{2,}/);
    // Split on sentence ends outside quotations (a quote may end in its own full stop).
    const unquoted = s.summary.replace(/"[^"]*"/g, 'Q');
    const sentences = unquoted.split(/(?<=[.!?])\s+(?=[A-Z])/);
    expect(sentences.length).toBeGreaterThanOrEqual(2);
    expect(sentences.length).toBeLessThanOrEqual(3);
  });

  it.each(ORIGINS.map((s) => [s.id, s] as const))('%s quotes only World English Bible text from its own section', (_id, s) => {
    const sectionText: string[] = [];
    for (let chapter = s.start.chapter; chapter <= s.end.chapter; chapter++) {
      for (const v of getChapterVerses(DEFAULT_TRANSLATION_ID, chapter)) {
        if (compareVerse(s.start, { chapter, verse: v.number }) <= 0 && compareVerse({ chapter, verse: v.number }, s.end) <= 0) {
          sectionText.push(v.text);
        }
      }
    }
    const haystack = ` ${words(sectionText.join(' '))} `;
    const exact = marks(sectionText.join(' '));
    const texts = [s.summary, s.title, s.question.prompt, s.question.explanation, ...s.question.options];
    for (const text of texts) {
      for (const [, quoted] of text.matchAll(/["“]([^"”]+)["”]/g)) {
        const needle = words(quoted ?? '');
        expect(needle.length).toBeGreaterThan(0);
        expect(haystack.includes(` ${needle} `), `"${quoted}" is not in ${originRange(s)}`).toBe(true);
        // And character for character, once only quote marks are made plain.
        expect(exact.includes(marks(quoted ?? '')), `"${quoted}" is not verbatim in ${originRange(s)}`).toBe(true);
      }
    }
  });

  it.each(ORIGINS.map((s) => [s.id, s] as const))('%s has a well-formed question', (_id, s) => {
    const q = s.question;
    expect(q.prompt).toMatch(/\?$/);
    expect(q.options).toHaveLength(3);
    expect(new Set(q.options.map((o) => o.toLowerCase())).size).toBe(3);
    for (const o of q.options) expect(o.length).toBeGreaterThan(0);
    expect([0, 1, 2]).toContain(q.answerIndex);
    expect(q.explanation).toMatch(/[.!?]$/);
    expect(q.explanation.split(/(?<=[.!?])\s+(?=[A-Z])/)).toHaveLength(1);
  });

  it('do not always put the answer in the same place', () => {
    expect(new Set(ORIGINS.map((s) => s.question.answerIndex)).size).toBe(3);
  });

  it('have unique IDs', () => {
    expect(new Set(ORIGINS.map((s) => s.id)).size).toBe(ORIGINS.length);
  });
});

describe('originFor', () => {
  it('finds the section for verses at, inside and either side of each boundary', () => {
    expect(originFor(1, 1)?.id).toBe('or-prologue');
    expect(originFor(9, 18)?.id).toBe('or-prologue');
    expect(originFor(10, 1)?.id).toBe('or-solomon-1');
    expect(originFor(22, 16)?.id).toBe('or-solomon-1');
    expect(originFor(22, 17)?.id).toBe('or-words-of-the-wise');
    expect(originFor(23, 10)?.id).toBe('or-words-of-the-wise');
    expect(originFor(24, 22)?.id).toBe('or-words-of-the-wise');
    expect(originFor(24, 23)?.id).toBe('or-more-sayings-of-the-wise');
    expect(originFor(24, 34)?.id).toBe('or-more-sayings-of-the-wise');
    expect(originFor(25, 1)?.id).toBe('or-hezekiah');
    expect(originFor(29, 27)?.id).toBe('or-hezekiah');
    expect(originFor(30, 1)?.id).toBe('or-agur');
    expect(originFor(30, 33)?.id).toBe('or-agur');
    expect(originFor(31, 9)?.id).toBe('or-lemuel');
    expect(originFor(31, 10)?.id).toBe('or-woman-of-strength');
    expect(originFor(31, 31)?.id).toBe('or-woman-of-strength');
  });

  it('returns undefined outside the book', () => {
    expect(originFor(0, 1)).toBeUndefined();
    expect(originFor(32, 1)).toBeUndefined();
    expect(originFor(31, 32)).toBeUndefined();
    expect(originFor(1, 0)).toBeUndefined();
  });

  it('places every study in a section', () => {
    for (const p of listProverbs()) {
      const start = originFor(p.chapter, p.verseStart);
      expect(start, p.id).toBeDefined();
      // A study never straddles two sections.
      expect(originFor(p.chapter, p.verseEnd ?? p.verseStart)).toBe(start);
    }
  });
});
