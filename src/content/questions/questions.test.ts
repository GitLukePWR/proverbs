import { describe, expect, it } from 'vitest';
import type { StudyQuestions } from '../../domain/types';
import { listProverbs } from '../library';
import { scenariosForProverb } from '../scenarioLibrary';
import { QUESTIONS } from './index';

/**
 * Editorial checks for the practice questions (docs/CONTENT-STANDARD.md §11).
 * They find likely problems; they cannot judge whether a question is worth asking.
 */

const proverbs = listProverbs();
const cases = proverbs.map((p) => [p.id, p, QUESTIONS[p.id] as StudyQuestions] as const);

const texts = (q: StudyQuestions) => [
  q.why.ask,
  q.why.right,
  q.why.near,
  ...q.why.wrong,
  q.why.because,
  q.weigh.says,
  q.weigh.best,
  ...q.weigh.others,
  q.weigh.because,
  ...q.scenes.flatMap((s) => [s.text, s.note]),
  q.moment,
  ...(q.yours ? [q.yours.ask, ...q.yours.options.flatMap((o) => [o.text, o.reply])] : []),
];

const STOP = new Set('a about all an and are as at be been but by can do for from has have he her him his i if in is it its of on or so that the their them they this to was we what when who will with you your not no one more than then there out better'.split(' '));
const contentWords = (s: string) =>
  new Set(
    s
      .toLowerCase()
      .replace(/[^a-z’ ]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP.has(w)),
  );
/** How much of `a`'s meaning-carrying wording is already in `b`. */
const overlap = (a: string, b: string) => {
  const from = contentWords(a);
  const to = contentWords(b);
  return from.size === 0 ? 0 : [...from].filter((w) => to.has(w)).length / from.size;
};

describe('every study has its questions', () => {
  it('one set for each study and none left over', () => {
    expect(Object.keys(QUESTIONS).sort()).toEqual(proverbs.map((p) => p.id).sort());
  });

  it.each(cases)('%s ends in a scenario or a question about the learner, never both', (id, _p, q) => {
    expect(!!q.yours).toBe(scenariosForProverb(id).length === 0);
    if (q.yours) expect(q.yours.options).toHaveLength(3);
  });
});

describe('the questions ask for more than the wording', () => {
  it.each(cases)('%s', (_id, p, q) => {
    // Neither the right reason nor the best reply may be the verse or the gist again.
    for (const answer of [q.why.right, q.weigh.best]) {
      expect(overlap(answer, p.text), `repeats the verse: ${answer}`).toBeLessThanOrEqual(0.5);
      expect(overlap(answer, p.gist), `repeats the gist: ${answer}`).toBeLessThanOrEqual(0.5);
    }
    // The feedback adds something: it is not the answer said twice.
    expect(overlap(q.why.right, q.why.because), 'the explanation repeats the answer').toBeLessThanOrEqual(0.6);
    // The moment never gives itself away with the verse's own words.
    const shared = [...contentWords(q.moment)].filter((w) => contentWords(p.text).has(w));
    expect(shared, `the moment uses the verse’s words: ${q.moment}`).toEqual([]);
    expect(q.why.ask.endsWith('?'), q.why.ask).toBe(true);
  });
});

describe('the answer can’t be guessed from its shape', () => {
  it.each(cases)('%s keeps its options close in length', (_id, _p, q) => {
    const why = [q.why.near, ...q.why.wrong].map((t) => t.length);
    expect(q.why.right.length, `why: ${q.why.right}`).toBeLessThanOrEqual(Math.max(...why) * 1.25);
    expect(q.why.right.length, `why: ${q.why.right}`).toBeGreaterThanOrEqual(Math.min(...why) * 0.7);
    const weigh = q.weigh.others.map((t) => t.length);
    expect(q.weigh.best.length, `weigh: ${q.weigh.best}`).toBeLessThanOrEqual(Math.max(...weigh) * 1.4);
    expect(new Set([q.why.right, q.why.near, ...q.why.wrong]).size).toBe(4);
    expect(new Set([q.weigh.best, ...q.weigh.others]).size).toBe(3);
  });

  it('the right answer is not usually the longest', () => {
    const share = (hit: (q: StudyQuestions) => boolean) => cases.filter(([, , q]) => hit(q)).length / cases.length;
    // By chance: one in four, and one in three.
    expect(share((q) => q.why.right.length > Math.max(q.why.near.length, ...q.why.wrong.map((t) => t.length)))).toBeLessThanOrEqual(0.35);
    expect(share((q) => q.weigh.best.length > Math.max(...q.weigh.others.map((t) => t.length)))).toBeLessThanOrEqual(0.45);
  });

  it('one or two of the three scenes fit, and neither count is the rule', () => {
    const fitting = cases.map(([id, , q]) => {
      const n = q.scenes.filter((s) => s.fits).length;
      expect([1, 2], id).toContain(n);
      return n;
    });
    expect(fitting.filter((n) => n === 1).length).toBeGreaterThanOrEqual(25);
  });
});

describe('the text is sound', () => {
  it.each(cases)('%s', (_id, p, q) => {
    const flat = (s: string) => s.replace(/[“”‘’]/g, "'").replace(/\s+/g, ' ').toLowerCase();
    for (const t of texts(q)) {
      expect(t, t).toBe(t.trim());
      expect(t, t).not.toMatch(/\s{2,}|\n|\.\.\.|--|["']/);
      expect(t, 'an intensifier or stock phrase').not.toMatch(/\b(genuinely|truly|deeply|profoundly|ancient world|journey|boundaries|toxic|mindful)\b/i);
      expect(t, 'US spelling').not.toMatch(/\b(honor|favor|neighbor|counselor|color|behavior|realize|recognize|apologize|gray|center)(s|ed|ing)?\b/i);
      // Double quotes hold this study's own verse, exactly.
      for (const [, quoted] of t.matchAll(/“([^”]+)”/g)) {
        expect(flat(p.text), `“${quoted}” is not in ${p.reference}`).toContain(flat(quoted as string).replace(/[.,;?!]$/, ''));
      }
    }
  });

  it.each(cases)('%s stays short enough for a phone', (_id, _p, q) => {
    const max = (t: string, n: number) => expect(t.length, t).toBeLessThanOrEqual(n);
    max(q.why.ask, 115);
    for (const t of [q.why.right, q.why.near, ...q.why.wrong]) max(t, 95);
    max(q.why.because, 220);
    max(q.weigh.says, 100);
    for (const t of [q.weigh.best, ...q.weigh.others]) max(t, 95);
    max(q.weigh.because, 230);
    for (const s of q.scenes) {
      max(s.text, 110);
      max(s.note, 130);
    }
    max(q.moment, 115);
    if (q.yours) {
      max(q.yours.ask, 90);
      for (const o of q.yours.options) {
        max(o.text, 45);
        max(o.reply, 150);
      }
    }
  });

  it('nothing is said twice across the library', () => {
    const seen = new Map<string, string>();
    for (const [id, , q] of cases) {
      for (const t of texts(q)) {
        const key = t.toLowerCase();
        if (key.length < 30) continue;
        expect(seen.get(key), `“${t}” is in ${seen.get(key)} and ${id}`).toBeUndefined();
        seen.set(key, id);
      }
    }
  });
});
