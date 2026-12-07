import { describe, expect, it } from 'vitest';
import { compareVerse, findOrigin, formatOriginRange, sectionContains, type OriginSection } from './origins';

const section = (id: string, start: [number, number], end: [number, number]): OriginSection => ({
  id,
  start: { chapter: start[0], verse: start[1] },
  end: { chapter: end[0], verse: end[1] },
  title: id,
  summary: '',
  question: { prompt: '', options: ['a', 'b', 'c'], answerIndex: 0, explanation: '' },
});

const SECTIONS = [section('one', [1, 1], [2, 5]), section('two', [2, 6], [2, 10]), section('three', [3, 1], [4, 8])];
const lastVerse = (chapter: number) => ({ 1: 20, 2: 10, 3: 15, 4: 8 })[chapter] ?? 0;

describe('compareVerse', () => {
  it('orders by chapter, then verse', () => {
    expect(compareVerse({ chapter: 1, verse: 9 }, { chapter: 2, verse: 1 })).toBeLessThan(0);
    expect(compareVerse({ chapter: 2, verse: 3 }, { chapter: 2, verse: 1 })).toBeGreaterThan(0);
    expect(compareVerse({ chapter: 2, verse: 3 }, { chapter: 2, verse: 3 })).toBe(0);
  });
});

describe('sectionContains', () => {
  it('includes both ends of the range', () => {
    expect(sectionContains(SECTIONS[0]!, 1, 1)).toBe(true);
    expect(sectionContains(SECTIONS[0]!, 2, 5)).toBe(true);
    expect(sectionContains(SECTIONS[0]!, 1, 99)).toBe(true);
    expect(sectionContains(SECTIONS[0]!, 2, 6)).toBe(false);
  });
});

describe('findOrigin', () => {
  it('finds the section containing a verse, across chapter boundaries', () => {
    expect(findOrigin(SECTIONS, 1, 15)?.id).toBe('one');
    expect(findOrigin(SECTIONS, 2, 5)?.id).toBe('one');
    expect(findOrigin(SECTIONS, 2, 6)?.id).toBe('two');
    expect(findOrigin(SECTIONS, 4, 8)?.id).toBe('three');
  });

  it('returns undefined for verses no section covers, or for non-integer input', () => {
    expect(findOrigin(SECTIONS, 2, 11)).toBeUndefined();
    expect(findOrigin(SECTIONS, 5, 1)).toBeUndefined();
    expect(findOrigin(SECTIONS, 1.5, 1)).toBeUndefined();
    expect(findOrigin(SECTIONS, Number.NaN, 1)).toBeUndefined();
    expect(findOrigin([], 1, 1)).toBeUndefined();
  });
});

describe('formatOriginRange', () => {
  it('names whole chapters without verses', () => {
    expect(formatOriginRange(section('x', [3, 1], [4, 8]), lastVerse)).toBe('Proverbs 3–4');
    expect(formatOriginRange(section('x', [4, 1], [4, 8]), lastVerse)).toBe('Proverbs 4');
  });

  it('gives verses for partial chapters', () => {
    expect(formatOriginRange(section('x', [1, 1], [2, 5]), lastVerse)).toBe('Proverbs 1:1–2:5');
    expect(formatOriginRange(section('x', [2, 6], [2, 10]), lastVerse)).toBe('Proverbs 2:6–10');
  });
});
