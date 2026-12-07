import { describe, expect, it } from 'vitest';
import { listProverbs } from './library';

/** Every whole-word, case-insensitive occurrence of `word` in `text`. */
const occurrences = (text: string, word: string) => {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Letters (and straight or curly apostrophes inside words) count as word characters.
  return text.match(new RegExp(`(?<![\\p{L}])${escaped}(?![\\p{L}])`, 'giu'))?.length ?? 0;
};

/** The words of `text`, lower-cased. */
const wordsOf = (text: string) => text.toLowerCase().match(/\p{L}+/gu) ?? [];

/** Words in `text` that start with the first `n` letters of `word` (or all of it, if shorter). */
const sharingStem = (text: string, word: string, n: number) => {
  const stem = word.toLowerCase().slice(0, n);
  return wordsOf(text).filter((w) => w.startsWith(stem));
};

const firstWords = (s: string, n: number) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\s'’-]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, n)
    .join(' ');

const FUNCTION_WORDS = new Set(
  'a an the and or but nor for so yet of in on at to by with from into than as is are was were be been it its he she they his her their him them you your i me my we us our this that these those who whom which what when where why how not no do does did shall will would should can could may might must'.split(
    ' ',
  ),
);

const proverbs = listProverbs();

describe('study gists', () => {
  it.each(proverbs.map((p) => [p.id, p] as const))('%s has a short, plain one-line gist', (_id, p) => {
    const gist = p.gist;
    expect(gist).toBe(gist.trim());
    expect(gist.length).toBeGreaterThanOrEqual(30);
    expect(gist.length).toBeLessThanOrEqual(100);
    expect(gist).not.toMatch(/\n|\s{2,}/);
    expect(gist).toMatch(/[.!?]$/);
    // A gist explains; it never quotes Scripture.
    expect(gist).not.toMatch(/["“”]/);
  });

  it('are all different, and no two start with the same three words', () => {
    const byText = new Map<string, string>();
    const byOpening = new Map<string, string>();
    for (const p of proverbs) {
      const text = p.gist.toLowerCase();
      expect(byText.get(text), `${p.id} repeats the gist of ${byText.get(text)}`).toBeUndefined();
      byText.set(text, p.id);
      const opening = firstWords(p.gist, 3);
      expect(byOpening.get(opening), `${p.id} opens like ${byOpening.get(opening)}: "${opening}"`).toBeUndefined();
      byOpening.set(opening, p.id);
    }
  });

  it.each(proverbs.map((p) => [p.id, p] as const))('%s gist does not give away its keyword, in any form', (_id, p) => {
    // A four-letter stem catches heal/heals, deep/deepest and skill/skilled.
    expect(sharingStem(p.gist, p.keyword.word, 4), p.gist).toEqual([]);
  });
});

describe('study keywords', () => {
  it.each(proverbs.map((p) => [p.id, p] as const))('%s keyword appears exactly once in its verses', (_id, p) => {
    const { word } = p.keyword;
    expect(word).toMatch(/^\p{L}+$/u);
    expect(FUNCTION_WORDS.has(word.toLowerCase()), `"${word}" is a function word`).toBe(false);
    expect(occurrences(p.text, word), `"${word}" in ${p.reference}`).toBe(1);
    // No other form of the word (counsel/counselors) may give the blank away.
    expect(sharingStem(p.text, word, 5), `forms of "${word}" in ${p.reference}`).toEqual([word.toLowerCase()]);
  });

  it.each(proverbs.map((p) => [p.id, p] as const))('%s has three distinct distractors not in its verses', (_id, p) => {
    const { word, distractors } = p.keyword;
    expect(distractors).toHaveLength(3);
    const lowered = distractors.map((d) => d.toLowerCase());
    expect(new Set(lowered).size).toBe(3);
    for (const d of distractors) {
      expect(d).toMatch(/^\p{L}+$/u);
      expect(d.toLowerCase()).not.toBe(word.toLowerCase());
      expect(occurrences(p.text, d), `distractor "${d}" appears in ${p.reference}`).toBe(0);
    }
  });

  it.each(proverbs.map((p) => [p.id, p] as const))('%s word bank shares the keyword’s capitalisation', (_id, p) => {
    // Blanked words are shown in a word bank; a lone capitalised option would give the answer away.
    const capitalised = (w: string) => w[0] === w[0]!.toUpperCase();
    const { word, distractors } = p.keyword;
    for (const d of distractors) expect(capitalised(d)).toBe(capitalised(word));
  });
});
