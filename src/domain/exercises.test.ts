import { describe, expect, it } from 'vitest';
import {
  ATTEMPT_KIND,
  attemptFor,
  blankWord,
  buildLessonFrom,
  buildReviewFrom,
  type ExerciseItem,
  type ExerciseLibrary,
  grade,
  type MatchItem,
  type MeaningItem,
  openingWords,
} from './exercises';
import { EXERCISE_KINDS } from './learning';
import type { OriginSection } from './origins';
import { rightAnswer, wrongAnswer } from '../test/answers';
import type { Proverb, Scenario, StudyQuestions, TopicId } from './types';

/* A tiny library: enough studies for every level, two of them confusable. */

const study = (n: number, topics: TopicId[], extra: Partial<Proverb> = {}): Proverb => ({
  id: `p-${n}`,
  book: 'Proverbs',
  chapter: 10,
  verseStart: n,
  gist: `Gist number ${n} says one clear thing.`,
  keyword: { word: 'river', distractors: ['stone', 'cloud', 'field'] },
  meaning: `Meaning ${n}.`,
  practice: 'Practise.',
  prompts: { understand: 'u', reflect: 'r', act: 'a' },
  topics,
  reference: `Proverbs 10:${n}`,
  translationId: 'web',
  verses: [{ number: n, text: `River ${n} runs to the sea, and the river (${n}) is wide.` }],
  text: `The river ${n} runs to the sea, but the wise one waits.`,
  ...extra,
});

const studies: Proverb[] = [
  study(1, ['speech'], { judgement: 'It does not say every reply works.', misreading: 'Every soft reply works.' }),
  study(2, ['speech']),
  study(3, ['speech']),
  study(4, ['speech']),
  study(5, ['work']),
  study(6, ['work']),
  study(7, ['money']),
  study(8, ['money']),
];

const section: OriginSection = {
  id: 'or-test',
  start: { chapter: 10, verse: 1 },
  end: { chapter: 10, verse: 32 },
  title: 'Test section',
  summary: 'A section.',
  question: { prompt: 'Which?', options: ['One', 'Two', 'Three'], answerIndex: 2, explanation: 'Because three.' },
};

const scenario: Scenario = {
  id: 'sc-test',
  proverbId: 'p-1',
  topics: ['speech'],
  title: 'A test',
  situation: 'Something happens.',
  question: 'What do you do?',
  options: [
    { id: 'a', label: 'A', detail: 'Do A.', feedback: 'A leads here.' },
    { id: 'b', label: 'B', detail: 'Do B.', feedback: 'B leads there.' },
    { id: 'c', label: 'C', detail: 'Do C.', feedback: 'C depends.' },
  ],
  alignedOptionId: 'b',
  wiserPath: 'Wiser.',
  connection: 'Connection.',
  followUp: 'Follow up?',
};

const questions = (id: string): StudyQuestions => ({
  why: { ask: `Why does ${id} hold?`, right: `${id} right`, near: `${id} near`, wrong: [`${id} wrong 1`, `${id} wrong 2`], because: `Because of ${id}.` },
  weigh: { says: `${id} said`, best: `${id} best`, others: [`${id} other 1`, `${id} other 2`], because: `Weighed ${id}.` },
  scenes: [
    { text: `${id} scene 1`, fits: true, note: 'Yes, because.' },
    { text: `${id} scene 2`, fits: false, note: 'No, because.' },
    { text: `${id} scene 3`, fits: true, note: 'Yes, again.' },
  ],
  moment: `${id} moment`,
  ...(id === 'p-1'
    ? {}
    : {
        yours: {
          ask: `And you, ${id}?`,
          options: [
            { text: 'Often', reply: 'Try this.' },
            { text: 'Sometimes', reply: 'Try that.' },
            { text: 'Rarely', reply: 'Try the other.' },
          ],
        },
      }),
});

const library: ExerciseLibrary = {
  studies,
  // p-1 and p-2 say nearly the same thing.
  confusableWith: (id) => (id === 'p-1' ? ['p-2'] : id === 'p-2' ? ['p-1'] : []),
  originFor: (chapter) => (chapter === 10 ? section : undefined),
  scenariosFor: (id) => (id === scenario.proverbId ? [scenario] : []),
  questionsFor: (id) => (studies.some((s) => s.id === id) ? questions(id) : undefined),
  // p-1's moment could also be answered by p-3.
  momentClashesWith: (id) => (id === 'p-1' ? ['p-2', 'p-3'] : id === 'p-2' || id === 'p-3' ? ['p-1'] : []),
};

const build = (proverbId: string, difficulty: 1 | 2 | 3, seed: number | string = 1, more = {}) =>
  buildLessonFrom(library, { proverbId, seed, difficulty, ...more });

const find = <T extends ExerciseItem['type']>(items: ExerciseItem[], type: T) =>
  items.find((i): i is Extract<ExerciseItem, { type: T }> => i.type === type)!;

describe('buildLessonFrom', () => {
  it('rejects an unknown proverb or level', () => {
    expect(() => build('p-99', 1)).toThrow(/Unknown proverb/);
    expect(() => buildLessonFrom(library, { proverbId: 'p-1', seed: 1, difficulty: 4 as 1 })).toThrow(/difficulty/);
  });

  it('never offers a confusable gist, even when the topic pool is small', () => {
    for (let seed = 0; seed < 40; seed++) {
      for (const difficulty of [1, 2, 3] as const) {
        const lesson = build('p-1', difficulty, seed);
        for (const item of lesson.items) {
          if (item.type === 'meaning') expect(item.options.map((o) => o.id)).not.toContain('p-2');
          if (item.type === 'match') expect(item.pairs.map((p) => p.proverbId)).not.toContain('p-2');
        }
      }
    }
  });

  it('fills from other topics when too few share one', () => {
    // p-1 shares "speech" with p-3 and p-4 only (p-2 is confusable): level 3 wants three.
    const meaning = build('p-1', 3).items[0] as MeaningItem;
    expect(meaning.options).toHaveLength(4);
    const ids = meaning.options.map((o) => o.id);
    expect(ids).toEqual(expect.arrayContaining(['p-1', 'p-3', 'p-4']));
  });

  it('keeps match partners apart from each other', () => {
    for (let seed = 0; seed < 40; seed++) {
      const match = find(build('p-5', 3, seed).items, 'match');
      const ids = match.pairs.map((p) => p.proverbId);
      expect(ids.includes('p-1') && ids.includes('p-2')).toBe(false);
    }
  });

  it('pads a short lesson to five items with "which proverb says this?"', () => {
    // p-5 has no misreading and no scenario: meaning, origin, complete, match, + reverse.
    const lesson = build('p-5', 1);
    expect(lesson.items.map((i) => i.type).sort()).toEqual(['complete', 'match', 'meaning', 'meaning', 'origin']);
    expect(lesson.items.filter((i) => i.type === 'meaning').map((i) => (i as MeaningItem).direction)).toEqual([
      'verse-to-gist',
      'gist-to-verse',
    ]);
  });

  it('runs understand, recall, apply', () => {
    const lesson = build('p-1', 2);
    expect(lesson.items.map((i) => i.type)[0]).toBe('meaning');
    expect(lesson.items.at(-1)!.type).toBe('apply');
    expect(lesson.items.map((i) => i.phase)).toEqual(['understand', 'understand', 'understand', 'recall', 'recall', 'apply']);
  });

  it('accepts string and number seeds', () => {
    expect(build('p-1', 2, 'abc')).toEqual(build('p-1', 2, 'abc'));
    expect(build('p-1', 2, 7).id).toBe('lesson:p-1:2:7');
  });
});

describe('blankWord', () => {
  it('keeps punctuation and capitals around the gap', () => {
    const text = 'Trust in Yahweh with all your heart, and don’t lean on your own understanding.';
    expect(blankWord(text, 'trust')).toEqual({ before: '', answer: 'Trust', after: text.slice(5) });
    const heart = blankWord(text, 'heart');
    expect(heart.before.endsWith('your ')).toBe(true);
    expect(heart.after.startsWith(', and')).toBe(true);
    expect(heart.before + heart.answer + heart.after).toBe(text);
  });

  it('matches whole words only, and needs exactly one', () => {
    expect(() => blankWord('The hearth is warm.', 'heart')).toThrow();
    expect(() => blankWord('Heart to heart.', 'heart')).toThrow();
  });
});

describe('openingWords', () => {
  it('shortens long verses and leaves short ones whole', () => {
    expect(openingWords('A gentle answer turns away wrath, but a harsh word stirs up anger.')).toBe('A gentle answer turns away…');
    expect(openingWords('Go to the ant, you sluggard.')).toBe('Go to the ant, you sluggard.');
    expect(openingWords('One, two, three, four, five, six seven eight.')).toBe('One, two, three, four, five…');
  });
});

describe('grade', () => {
  const lesson = build('p-1', 2, 3);

  it('rejects answers the item never offered', () => {
    const meaning = find(lesson.items, 'meaning');
    expect(() => grade(meaning, 'p-99')).toThrow();
    expect(() => grade(meaning, { 'p-1': 'p-1' })).toThrow();
    const match = find(lesson.items, 'match') as MatchItem;
    expect(() => grade(match, 'p-1')).toThrow();
    expect(() => grade(match, { 'p-1': 'p-99' })).toThrow();
    expect(() => grade(find(lesson.items, 'apply'), 'z')).toThrow();
  });

  it('origin uses the curated options and explanation', () => {
    const origin = find(lesson.items, 'origin');
    expect(origin.options.map((o) => o.id)).toEqual(['a', 'b', 'c']);
    expect(origin.options.map((o) => o.text).sort()).toEqual(['One', 'Three', 'Two']);
    expect(origin.options.find((o) => o.id === origin.answerId)!.text).toBe('Three');
    expect(grade(origin, origin.answerId)).toEqual({ correct: true, correctAnswer: 'Three', explanation: 'Because three.' });
    expect(grade(origin, origin.options.find((o) => o.id !== origin.answerId)!.id).correct).toBe(false);
  });

  it('a reverse meaning item names the proverb in its answer', () => {
    const reverse = build('p-5', 1).items.find((i) => i.type === 'meaning' && i.direction === 'gist-to-verse') as MeaningItem;
    const result = grade(reverse, reverse.answerId);
    expect(result.correct).toBe(true);
    // The opening masks the keyword ("river"), so it never gives a fill-the-word answer away.
    expect(result.correctAnswer).toMatch(/^Proverbs 10:5: The ___ 5/);
    expect(result.explanation).toContain(studies[4]!.text);
  });

  it('apply is never right or wrong', () => {
    const apply = find(lesson.items, 'apply');
    expect(apply.options.map((o) => o.feedback).sort()).toEqual(['A leads here.', 'B leads there.', 'C depends.']);
    for (const option of apply.options) expect(grade(apply, option.id).correct).toBeNull();
  });
});

describe('recording', () => {
  it('maps every item type to a learning-record kind', () => {
    for (const kind of Object.values(ATTEMPT_KIND)) expect(EXERCISE_KINDS).toContain(kind);
    expect(Object.keys(ATTEMPT_KIND).sort()).toEqual(['apply', 'complete', 'match', 'meaning', 'misreading', 'moment', 'origin', 'scenes', 'weigh', 'why', 'yours']);
  });

  it('builds the attempt for a graded item', () => {
    const lesson = build('p-1', 2);
    const meaning = find(lesson.items, 'meaning');
    const meta = { id: 'at_1', answeredAt: '2026-12-07T09:00:00.000Z', dateKey: '2026-12-07', lessonId: lesson.id };
    expect(attemptFor(meaning, grade(meaning, 'p-1'), meta)).toEqual({
      id: 'at_1',
      proverbId: 'p-1',
      kind: 'meaning',
      correct: true,
      answeredAt: meta.answeredAt,
      dateKey: meta.dateKey,
      lessonId: lesson.id,
    });
    const apply = find(lesson.items, 'apply');
    const attempt = attemptFor(apply, grade(apply, 'a'), { ...meta, lessonId: undefined });
    expect(attempt).toMatchObject({ kind: 'apply', correct: null });
    expect('lessonId' in attempt).toBe(false);
  });
});

describe('a lesson that asks why', () => {
  const types = (l: { items: ExerciseItem[] }) => l.items.map((i) => i.type);
  const seeds = Array.from({ length: 40 }, (_, i) => `deeper:${i}`);

  it('asks why, weighs, remembers, judges scenes and ends with the scenario or the learner', () => {
    for (const seed of seeds) {
      for (const difficulty of [1, 2, 3] as const) {
        const withScenario = types(build('p-1', difficulty, seed));
        expect(withScenario.slice(0, 2)).toEqual(['why', 'weigh']);
        expect(withScenario.slice(-2)).toEqual(['scenes', 'apply']);
        const recall = withScenario.slice(2, -2);
        if (difficulty === 3) expect([...recall].sort()).toEqual(['complete', 'match']);
        else expect(['complete', 'match']).toContain(recall.join());
        expect(types(build('p-5', difficulty, seed)).slice(-2)).toEqual(['scenes', 'yours']);
      }
    }
  });

  it('asks where the proverb sits only when the seed says so', () => {
    expect(types(build('p-1', 2, 'deeper:origin:x'))).toContain('origin');
    expect(types(build('p-1', 2, 'deeper:x'))).not.toContain('origin');
  });

  it('varies how it asks the learner to remember', () => {
    expect(new Set(seeds.map((seed) => types(build('p-1', 2, seed))[2]))).toEqual(new Set(['complete', 'match']));
  });

  it('leaves out the nearest wrong reason at the gentle level only', () => {
    for (const [difficulty, count] of [[1, 3], [2, 4], [3, 4]] as const) {
      const why = find(build('p-1', difficulty, 'deeper:x').items, 'why');
      expect(why.options).toHaveLength(count);
      expect(why.options.some((o) => o.text === 'p-1 near')).toBe(difficulty !== 1);
      expect(why.options.find((o) => o.id === why.answerId)!.text).toBe('p-1 right');
    }
  });

  it('never sets two proverbs that could answer the same moment side by side', () => {
    for (const seed of seeds) {
      const match = find(build('p-1', 3, seed).items, 'match');
      const ids = match.pairs.map((p) => p.proverbId);
      expect(ids).toHaveLength(3);
      expect(ids).not.toContain('p-2');
      expect(ids).not.toContain('p-3');
      const [item] = buildReviewFrom(library, { id: 'r', seed, difficulty: 2, deeper: true, proverbs: [{ proverbId: 'p-1', box: 4 }] }).items;
      if (item?.type === 'moment') expect(item.options.map((o) => o.id)).not.toContain('p-3');
    }
  });

  it('hides the missing word in the match when the lesson also asks for it', () => {
    for (const seed of seeds) {
      const own = find(build('p-1', 3, seed).items, 'match').pairs.find((p) => p.proverbId === 'p-1')!;
      expect(own.opening).toContain('___');
      expect(own.opening).not.toMatch(/river/i);
    }
  });

  it('leaves out review items, which only the first kind of lesson mixes in', () => {
    expect(build('p-1', 1, 'deeper:x', { reviewProverbIds: ['p-5', 'p-6'] })).toEqual(build('p-1', 1, 'deeper:x'));
  });

  it('needs questions for the proverb', () => {
    expect(() => buildLessonFrom({ ...library, questionsFor: () => undefined }, { proverbId: 'p-1', seed: 'deeper:x', difficulty: 2 })).toThrow(/No practice questions/);
  });

  it('grades each new kind of answer, and refuses one it never offered', () => {
    for (const item of [...build('p-1', 3, 'deeper:origin:x').items, ...build('p-5', 3, 'deeper:x').items]) {
      const call = item.type === 'apply' || item.type === 'yours';
      expect(grade(item, rightAnswer(item)).correct, item.id).toBe(call ? null : true);
      expect(grade(item, wrongAnswer(item)).correct, item.id).toBe(call ? null : false);
      expect(() => grade(item, item.type === 'match' || item.type === 'scenes' ? 'a' : 'nowhere')).toThrow();
    }
    const scenes = find(build('p-1', 2, 'deeper:x').items, 'scenes');
    const right = rightAnswer(scenes) as Record<string, string>;
    // All three, or it isn't right: a miss on one brings the proverb back for review.
    const oneMissed = { ...right, a: right['a'] === 'yes' ? 'no' : 'yes' };
    expect(grade(scenes, oneMissed).correct).toBe(false);
    expect(() => grade(scenes, { ...right, a: 'maybe' })).toThrow();
    expect(() => grade(scenes, { ...right, z: 'yes' })).toThrow();
  });
});
