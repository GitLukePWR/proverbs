import { describe, expect, it } from 'vitest';
import { STUDIES } from './studies';
import { listProverbs } from './library';
import type { ProverbStudy } from '../domain/types';

/**
 * Editorial quality checks for the study library (docs/CONTENT-STANDARD.md).
 *
 * These find likely problems; they cannot judge whether a lesson is wise.
 * Hard limits fail at once. Ratchets hold library-wide counts at or below
 * what the December 2026 audit left behind: they may only fall. If a change
 * lowers one, lower its limit here too. If a change needs to raise one,
 * that is the signal to rewrite, not to raise the limit.
 */

const words = (s: string) => s.trim().split(/\s+/).length;
const prompts = (s: ProverbStudy) => [s.prompts.understand, s.prompts.reflect, s.prompts.act];
const fields = (s: ProverbStudy) => [
  s.meaning,
  s.gist,
  s.practice,
  ...prompts(s),
  ...(s.context ? [s.context] : []),
  ...(s.judgement ? [s.judgement] : []),
  ...(s.misreading ? [s.misreading] : []),
];
const allText = (s: ProverbStudy) => fields(s).join('\n').toLowerCase();
const count = (re: RegExp) => STUDIES.reduce((n, s) => n + (allText(s).match(re) ?? []).length, 0);

const trigrams = (s: string) => {
  const w = s.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
  const out = new Set<string>();
  for (let i = 0; i + 3 <= w.length; i++) out.add(w.slice(i, i + 3).join(' '));
  return out;
};
const jaccard = (a: Set<string>, b: Set<string>) => {
  let shared = 0;
  for (const t of a) if (b.has(t)) shared++;
  return shared / (a.size + b.size - shared || 1);
};

describe('study lengths', () => {
  it.each(STUDIES.map((s) => [s.id, s] as const))('%s keeps each field to its budget', (_id, s) => {
    expect(words(s.meaning), 'meaning words').toBeGreaterThanOrEqual(45);
    expect(words(s.meaning), 'meaning words').toBeLessThanOrEqual(85);
    // 40 words for one action; up to 55 where a safety clause needs the room.
    expect(words(s.practice), 'practice words').toBeLessThanOrEqual(55);
    for (const p of prompts(s)) expect(words(p), p).toBeLessThanOrEqual(30);
  });

  it('does not grow the library’s reading load (ratchets)', () => {
    expect(STUDIES.reduce((n, s) => n + words(s.meaning), 0)).toBeLessThanOrEqual(7384);
    expect(STUDIES.reduce((n, s) => n + words(s.practice), 0)).toBeLessThanOrEqual(3130);
  });

  it('keeps meanings short on the whole (median at most 70 words)', () => {
    const sorted = STUDIES.map((s) => words(s.meaning)).sort((a, b) => a - b);
    expect(sorted[Math.floor(sorted.length / 2)]).toBeLessThanOrEqual(70);
  });
});

describe('text renders cleanly', () => {
  it.each(STUDIES.map((s) => [s.id, s] as const))('%s has no stray spacing, breaks or unbalanced quotes', (_id, s) => {
    for (const f of fields(s)) {
      expect(f, f).toBe(f.trim());
      expect(f, f).not.toMatch(/\s{2,}|\n|\.\.\./);
      expect(f, f).not.toMatch(/ - /); // a spaced hyphen where a dash (—) is meant
      expect((f.match(/"/g) ?? []).length % 2, `unbalanced quotes: ${f}`).toBe(0);
      expect((f.match(/“/g) ?? []).length, `unbalanced quotes: ${f}`).toBe((f.match(/”/g) ?? []).length);
    }
  });
});

describe('no repetition across the library', () => {
  it('never repeats a practice or a prompt word for word', () => {
    const seen = new Map<string, string>();
    for (const s of STUDIES) {
      for (const t of [s.practice, ...prompts(s)]) {
        const key = t.toLowerCase();
        expect(seen.get(key), `"${t}" is in ${seen.get(key)} and ${s.id}`).toBeUndefined();
        seen.set(key, s.id);
      }
    }
  });

  it.each([
    ['practice', (s: ProverbStudy) => s.practice],
    ['understand', (s: ProverbStudy) => s.prompts.understand],
    ['reflect', (s: ProverbStudy) => s.prompts.reflect],
    ['act', (s: ProverbStudy) => s.prompts.act],
  ] as const)('keeps every %s distinct from every other study’s', (_name, pick) => {
    const sets = STUDIES.map((s) => trigrams(pick(s)));
    for (let i = 0; i < STUDIES.length; i++) {
      for (let j = i + 1; j < STUDIES.length; j++) {
        const score = jaccard(sets[i]!, sets[j]!);
        expect(score, `${STUDIES[i]!.id} and ${STUDIES[j]!.id} share most of their wording`).toBeLessThan(0.5);
      }
    }
  });

  it('does not open a meaning by repeating its gist', () => {
    const tokens = (s: string) => new Set(s.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean));
    for (const s of STUDIES) {
      const gist = tokens(s.gist);
      const first = tokens(s.meaning.split(/(?<=[.!?])\s+/)[0] ?? '');
      let shared = 0;
      for (const t of gist) if (first.has(t)) shared++;
      expect(shared / gist.size, `${s.id}: the meaning opens with its gist`).toBeLessThan(0.95);
    }
  });

  // A meaning interprets the verse; it does not open by restating it
  // (docs/CONTENT-STANDARD.md §2). This flags a paraphrase: most of the
  // opening sentence's content words taken from the verse itself.
  it('does not open a meaning by paraphrasing its verse', () => {
    const stop = new Set(
      'a an and are as be but by for from has have he her his in is it not of on or she that the their they this to was who will with you your'.split(' '),
    );
    const content = (s: string) =>
      s.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter((w) => w && !stop.has(w));
    const verses = new Map(listProverbs().map((p) => [p.id, p.text]));
    for (const s of STUDIES) {
      const verse = new Set(content(verses.get(s.id) ?? ''));
      const first = content(s.meaning.split(/(?<=[.!?])\s+/)[0] ?? '');
      if (first.length < 6) continue;
      const shared = first.filter((w) => verse.has(w)).length;
      expect(shared / first.length, `${s.id}: the meaning opens by restating its verse`).toBeLessThan(0.55);
    }
  });
});

describe('voice', () => {
  it('avoids stock phrases (docs/CONTENT-STANDARD.md §9)', () => {
    const banned = [
      'sets you free', 'safe space', 'healthy way', 'open hands', 'self-care', 'toxic', 'mindset', 'lean into',
      'unpack', 'show up', 'at the end of the day',
    ];
    for (const s of STUDIES) for (const phrase of banned) expect(allText(s), `${s.id}: "${phrase}"`).not.toContain(phrase);
    // A vague appeal to "the ancient world" needs an anchor; never open a meaning with it.
    for (const s of STUDIES) expect(s.meaning, s.id).not.toMatch(/^In the ancient world/i);
  });

  it('keeps tics at or below the audit’s count (ratchets)', () => {
    expect(count(/what matters most/g)).toBeLessThanOrEqual(0);
    expect(count(/\b(genuinely|truly|deeply)\b/g)).toBeLessThanOrEqual(2);
    expect(count(/in the ancient world/g)).toBeLessThanOrEqual(0);
    expect(count(/\bthis is not a\b/g)).toBeLessThanOrEqual(20);
    expect(STUDIES.filter((s) => /^what is one\b/i.test(s.prompts.act)).length).toBeLessThanOrEqual(30);
    expect(STUDIES.filter((s) => /this week\?$/.test(s.prompts.act)).length).toBeLessThanOrEqual(40);
    // The replacements must not become the new template.
    expect(STUDIES.filter((s) => / will you\b/i.test(s.prompts.act)).length).toBeLessThanOrEqual(15);
    expect(STUDIES.filter((s) => /^think of\b/i.test(s.prompts.reflect)).length).toBeLessThanOrEqual(6);
  });

  it('keeps God in the faith studies (the count may only rise)', () => {
    const faith = STUDIES.filter((s) => s.topics.includes('faith'));
    const mentions = faith.reduce((n, s) => n + (allText(s).match(/\b(god|yahweh|lord|pray\w*|maker)\b/g) ?? []).length, 0);
    expect(mentions).toBeGreaterThanOrEqual(150);
  });
});
