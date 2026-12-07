import { describe, expect, it } from 'vitest';
import { listProverbs } from './library';

const proverbs = listProverbs();
const withJudgement = proverbs.filter((p) => p.judgement !== undefined);

/** Lower-case words, with typographic apostrophes made plain. */
const wordsOf = (s: string) => s.toLowerCase().replace(/’/g, "'").match(/[\p{L}']+/gu) ?? [];

/** Runs of `n` consecutive words. */
const runs = (s: string, n: number) => {
  const words = wordsOf(s);
  const out = new Set<string>();
  for (let i = 0; i + n <= words.length; i++) out.add(words.slice(i, i + n).join(' '));
  return out;
};

describe('misreadings ("Does the proverb say this?")', () => {
  it('exist exactly for the studies with a judgement note', () => {
    for (const p of proverbs) expect(p.misreading !== undefined, p.id).toBe(p.judgement !== undefined);
    expect(withJudgement.length).toBeGreaterThanOrEqual(35);
  });

  it.each(withJudgement.map((p) => [p.id, p] as const))('%s is one short sentence', (_id, p) => {
    const text = p.misreading!;
    expect(text).toBe(text.trim());
    expect(text.length).toBeGreaterThanOrEqual(40);
    expect(text.length).toBeLessThanOrEqual(140);
    expect(text).toMatch(/^[A-Z]/);
    expect(text).toMatch(/\.$/);
    // One sentence: no full stop, question or exclamation mark before the end.
    expect(text.slice(0, -1)).not.toMatch(/[.!?]/);
    expect(text).not.toMatch(/\s{2,}|\n/);
  });

  it.each(withJudgement.map((p) => [p.id, p] as const))('%s never quotes the verse', (_id, p) => {
    const text = p.misreading!;
    expect(text).not.toMatch(/["“”]/);
    const verse = runs(p.text, 4);
    const shared = [...runs(text, 4)].filter((r) => verse.has(r));
    expect(shared, `${p.id} repeats the verse`).toEqual([]);
  });

  it('are all different, and differ from the gist and the judgement note', () => {
    const seen = new Set<string>();
    for (const p of withJudgement) {
      const text = p.misreading!.toLowerCase();
      expect(seen.has(text), p.id).toBe(false);
      seen.add(text);
      expect(p.judgement!.toLowerCase()).not.toContain(text.slice(0, -1));
      expect(text).not.toBe(p.gist.toLowerCase());
    }
  });

  it('use UK spelling', () => {
    const american = /\b(color|favor|honor|behavior|neighbor|realize|organize|recognize|apologize|center|defense|judgment)\b/i;
    for (const p of withJudgement) expect(p.misreading!, p.id).not.toMatch(american);
  });
});
