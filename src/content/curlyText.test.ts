import { describe, expect, it } from 'vitest';
import { DIFFICULTIES, grade } from '../domain/exercises';
import { searchProverbs } from '../domain/search';
import { buildShareText } from '../domain/share';
import { JOURNEYS } from './journeys';
import { buildLesson } from './lessons';
import { getProverb, listProverbs, studiesInChapter } from './library';
import { originFor } from './origins';
import { listScenarios } from './scenarioLibrary';
import { STUDIES } from './studies';

/** Content is written with straight quotes; nothing that leaves the library may show them. */

const STRAIGHT = /["']/;
/** A quote pointing the wrong way: opening at the end of a word, or closing at the start of one. */
const BACKWARDS = /[\p{L}\p{N}.,;!?][“‘]|[“‘](?:\s|$)|(?:^|\s)”/u;

function texts(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (value !== null && typeof value === 'object') return Object.values(value).flatMap(texts);
  return [];
}

const problems = (value: unknown) => texts(value).filter((t) => STRAIGHT.test(t) || BACKWARDS.test(t));

describe('text that leaves the content library', () => {
  it('has curly quotes in every study, scenario, origin and journey', () => {
    expect(problems(listProverbs())).toEqual([]);
    expect(problems(Array.from({ length: 31 }, (_, i) => studiesInChapter(i + 1)))).toEqual([]);
    expect(problems(listScenarios())).toEqual([]);
    expect(problems(JOURNEYS)).toEqual([]);
    expect(problems(STUDIES.map((s) => originFor(s.chapter, s.verseStart)))).toEqual([]);
  });

  it('balances every pair of double quotes', () => {
    // Scripture is left out: a speech in it can run on past the study's verses.
    const studies = listProverbs().map((p) => ({ ...p, verses: [], text: '' }));
    for (const t of texts([studies, listScenarios(), JOURNEYS])) expect((t.match(/“/g) ?? []).length, t).toBe((t.match(/”/g) ?? []).length);
  });

  it('has curly quotes in shared text', () => {
    for (const p of listProverbs()) expect(buildShareText(p, { includeMeaning: true })).not.toMatch(STRAIGHT);
  });

  it('keeps every exercise answerable, and its text curly', () => {
    for (const { id } of STUDIES) {
      for (const difficulty of DIFFICULTIES) {
        const lesson = buildLesson({ proverbId: id, difficulty, seed: 1 });
        expect(problems(lesson.items)).toEqual([]);
        for (const item of lesson.items) {
          if (item.type === 'complete') expect(grade(item, item.answer).correct).toBe(true);
        }
      }
    }
  });
});

describe('search over curly text', () => {
  const found = (text: string) => searchProverbs(listProverbs(), { text }).map((p) => p.id);

  it('finds the same studies whichever way the quotes are typed', () => {
    const meaning = getProverb('prov-3-5-6')!.meaning;
    expect(meaning).toContain('God’s direction');
    expect(found("God's direction")).toContain('prov-3-5-6');
    expect(found("God's direction")).toEqual(found('God’s direction'));
    expect(found('"straight"')).toContain('prov-3-5-6');
    expect(found('"straight"')).toEqual(found('“straight”'));
  });
});
