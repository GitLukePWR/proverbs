import { describe, expect, it } from 'vitest';
import { searchProverbs } from '../domain/search';
import { listProverbs } from './library';

/** Lower-case, typographic apostrophes and quotes made plain, whitespace collapsed. */
const plain = (s: string) =>
  s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

const sentences = (s: string) =>
  plain(s)
    .split(/(?<=[.!?])\s+/)
    .map((x) => x.trim())
    .filter(Boolean);

const withJudgement = listProverbs().filter((p) => p.judgement !== undefined);

describe('"Where it needs judgement" notes', () => {
  it('exist for at least the first two slices of studies', () => {
    expect(withJudgement.length).toBeGreaterThanOrEqual(35);
  });

  it.each(withJudgement.map((p) => [p.id, p] as const))('%s is short, complete prose', (_id, p) => {
    const text = p.judgement!;
    expect(text).toBe(text.trim());
    // A short note under the meaning, not a second essay.
    expect(text.length).toBeGreaterThanOrEqual(120);
    expect(text.length).toBeLessThanOrEqual(340);
    expect(text).toMatch(/[.!?]$/);
    expect(text).not.toMatch(/\s{2,}/);
  });

  it.each(withJudgement.map((p) => [p.id, p] as const))('%s quotes only its own verses, word for word', (_id, p) => {
    // Anything in double quotes reads as Scripture, so it must be this
    // study's translation text, matched as whole words.
    const verse = ` ${plain(p.text).replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ')} `;
    for (const [, quoted] of p.judgement!.matchAll(/["“]([^"”]+)["”]/g)) {
      const words = plain(quoted ?? '').replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
      expect(words.length, `empty quote in ${p.id}`).toBeGreaterThan(0);
      expect(verse.includes(` ${words} `), `"${quoted}" is not in ${p.reference}`).toBe(true);
    }
  });

  it.each(withJudgement.map((p) => [p.id, p] as const))('%s does not repeat a sentence of the meaning', (_id, p) => {
    const meaning = new Set(sentences(p.meaning));
    for (const s of sentences(p.judgement!)) expect(meaning.has(s)).toBe(false);
  });

  it('never repeats a sentence across notes', () => {
    const seen = new Map<string, string>();
    for (const p of withJudgement) {
      for (const s of sentences(p.judgement!)) {
        expect(seen.get(s), `"${s}" appears in ${seen.get(s)} and ${p.id}`).toBeUndefined();
        seen.set(s, p.id);
      }
    }
  });

  it('is included in study search', () => {
    // "prying" appears in the 20:5 judgement note, not in its meaning or verse.
    const ids = searchProverbs(listProverbs(), { text: 'prying' }).map((p) => p.id);
    expect(ids).toContain('prov-20-5');
  });
});
