import { describe, expect, it } from 'vitest';
import {
  type ApplyItem,
  type CompleteItem,
  DIFFICULTIES,
  type ExerciseItem,
  type Lesson,
  type MatchItem,
  MAX_LESSON_ITEMS,
  type MeaningItem,
  MIN_LESSON_ITEMS,
  MISREADING_NO,
  MISREADING_YES,
  maskedOpening,
  type MisreadingItem,
  type OriginItem,
  grade,
} from '../domain/exercises';
import { confusableWith } from './confusableGists';
import { buildLesson } from './lessons';
import { getProverb, listProverbs } from './library';
import { originFor } from './origins';
import { questionsFor } from './questions';
import { momentClashesWith } from './questions/momentClashes';
import { scenariosForProverb } from './scenarioLibrary';
import { rightAnswer } from '../test/answers';

const proverbs = listProverbs();
const byId = new Map(proverbs.map((p) => [p.id, p]));
const SEEDS = [0, 1, 7, 'daily-2026-12-07', 123456789];
const sharesTopic = (a: string, b: string) => byId.get(a)!.topics.some((t) => byId.get(b)!.topics.includes(t));

const itemsOf = <T extends ExerciseItem['type']>(lesson: Lesson, type: T) =>
  lesson.items.filter((i): i is Extract<ExerciseItem, { type: T }> => i.type === type);

/** Checks every rule a lesson item must satisfy. */
function checkItem(item: ExerciseItem, lesson: Lesson) {
  const target = byId.get(item.proverbId)!;
  expect(target, item.id).toBeDefined();
  expect(item.prompt.length).toBeGreaterThan(0);
  const confusable = confusableWith(item.proverbId);

  switch (item.type) {
    case 'meaning': {
      const ids = item.options.map((o) => o.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(new Set(item.options.map((o) => o.text)).size).toBe(ids.length);
      expect(ids.filter((id) => id === item.answerId)).toHaveLength(1);
      expect(item.answerId).toBe(item.proverbId);
      expect(item.options).toHaveLength(lesson.difficulty === 1 ? 3 : 4);
      for (const id of ids) if (id !== item.proverbId) expect(confusable, `${id} vs ${item.proverbId}`).not.toContain(id);
      if (item.direction === 'verse-to-gist') {
        expect(item.stem).toBe(target.text);
        expect(item.options.find((o) => o.id === item.answerId)!.text).toBe(target.gist);
      } else {
        expect(item.stem).toBe(target.gist);
        expect(item.reference).toBeNull();
      }
      const distractors = ids.filter((id) => id !== item.proverbId);
      const sharing = distractors.filter((id) => sharesTopic(id, item.proverbId)).length;
      if (lesson.difficulty === 1) expect(sharing).toBe(0);
      if (lesson.difficulty === 2) expect(sharing).toBe(2);
      if (lesson.difficulty === 3) expect(sharing).toBe(3);
      break;
    }
    case 'match': {
      const ids = item.pairs.map((p) => p.proverbId);
      expect(ids).toHaveLength(lesson.difficulty === 1 ? 3 : 4);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toContain(item.proverbId);
      expect(item.options.map((o) => o.id).sort()).toEqual([...ids].sort());
      for (const a of ids) for (const b of ids) if (a !== b) expect(confusableWith(a), `${a} and ${b}`).not.toContain(b);
      for (const p of item.pairs) {
        const study = byId.get(p.proverbId)!;
        expect(p.gist).toBe(study.gist);
        expect(p.reference).toBe(study.reference);
        expect(p.opening).toBe(maskedOpening(study));
      }
      const partners = ids.filter((id) => id !== item.proverbId);
      const sharing = partners.filter((id) => sharesTopic(id, item.proverbId)).length;
      expect(sharing).toBe(lesson.difficulty === 1 ? 0 : lesson.difficulty === 2 ? 2 : 3);
      break;
    }
    case 'complete': {
      expect(item.before + item.answer + item.after).toBe(target.text);
      expect(item.answer.toLowerCase()).toBe(target.keyword.word.toLowerCase());
      expect(item.bank).toHaveLength(lesson.difficulty === 1 ? 3 : 4);
      expect(new Set(item.bank.map((w) => w.toLowerCase())).size).toBe(item.bank.length);
      expect(item.bank.filter((w) => w === item.answer)).toHaveLength(1);
      const initialUpper = (w: string) => w[0] === w[0]!.toUpperCase();
      for (const w of item.bank) expect(initialUpper(w)).toBe(initialUpper(item.answer));
      break;
    }
    case 'origin': {
      const section = originFor(target.chapter, target.verseStart)!;
      expect(item.sectionId).toBe(section.id);
      expect(item.prompt).toBe(section.question.prompt);
      expect(item.options.map((o) => o.id)).toEqual(['a', 'b', 'c']);
      expect([...item.options.map((o) => o.text)].sort()).toEqual([...section.question.options].sort());
      expect(item.options.find((o) => o.id === item.answerId)!.text).toBe(section.question.options[section.question.answerIndex]);
      break;
    }
    case 'misreading':
      expect(item.explanation).toContain(target.judgement);
      if (item.claim === 'misreading') {
        expect(item.statement).toBe(target.misreading);
        expect(item.answerId).toBe(MISREADING_NO);
      } else {
        expect(item.statement).toBe(target.gist);
        expect(item.answerId).toBe(MISREADING_YES);
      }
      break;
    case 'apply': {
      const scenario = scenariosForProverb(item.proverbId).find((s) => s.id === item.scenarioId)!;
      expect(scenario).toBeDefined();
      expect(item.options.map((o) => o.id).sort()).toEqual(['a', 'b', 'c']);
      break;
    }
  }

  // Grading: right answers are right (apply: never right or wrong), with an explanation.
  const result = grade(item, rightAnswer(item));
  expect(result.correct).toBe(item.type === 'apply' ? null : true);
  expect(result.explanation.length).toBeGreaterThan(20);
}

describe('every study yields a valid lesson at every level', () => {
  const cases = proverbs.flatMap((p) => DIFFICULTIES.map((d) => [p.id, d] as const));
  it.each(cases)('%s at difficulty %i', (id, difficulty) => {
    const p = byId.get(id)!;
    for (const seed of SEEDS) {
      const lesson = buildLesson({ proverbId: id, seed, difficulty });
      expect(lesson.items.length).toBeGreaterThanOrEqual(MIN_LESSON_ITEMS);
      expect(lesson.items.length).toBeLessThanOrEqual(MAX_LESSON_ITEMS);
      expect(new Set(lesson.items.map((i) => i.id)).size).toBe(lesson.items.length);
      expect(lesson.items.every((i) => i.proverbId === id && !i.review)).toBe(true);

      // Rhythm: understand, then recall, then apply; opening with the meaning.
      const phases = lesson.items.map((i) => i.phase);
      const rank = { understand: 0, recall: 1, apply: 2 } as const;
      expect(phases.map((ph) => rank[ph])).toEqual([...phases.map((ph) => rank[ph])].sort());
      expect(lesson.items[0]).toMatchObject({ type: 'meaning', direction: 'verse-to-gist' });

      // Each kind of exercise the content supports is there exactly once.
      expect(itemsOf(lesson, 'complete')).toHaveLength(1);
      expect(itemsOf(lesson, 'match')).toHaveLength(1);
      expect(itemsOf(lesson, 'origin')).toHaveLength(1);
      expect(itemsOf(lesson, 'misreading')).toHaveLength(p.misreading ? 1 : 0);
      expect(itemsOf(lesson, 'apply')).toHaveLength(scenariosForProverb(id).length > 0 ? 1 : 0);
      if (difficulty === 3) expect(itemsOf(lesson, 'meaning')).toHaveLength(2);

      for (const item of lesson.items) checkItem(item, lesson);
    }
  });
});

describe('determinism and variety', () => {
  it('the same request always builds the same lesson', () => {
    for (const p of proverbs) {
      const request = { proverbId: p.id, seed: 'same', difficulty: 2 as const, reviewProverbIds: ['prov-1-7', 'prov-4-23'] };
      expect(buildLesson(request)).toEqual(buildLesson({ ...request, reviewProverbIds: [...request.reviewProverbIds] }));
    }
  });

  it('different seeds vary the order and the distractors', () => {
    for (const p of proverbs) {
      const signatures = new Set(
        SEEDS.map((seed) => {
          const lesson = buildLesson({ proverbId: p.id, seed, difficulty: 2 });
          return JSON.stringify(lesson.items.map((i) => [i.id, 'options' in i ? i.options.map((o) => o.id) : [], 'bank' in i ? i.bank : []]));
        }),
      );
      expect(signatures.size, p.id).toBeGreaterThan(1);
    }
    const distractorSets = new Set(
      SEEDS.map((seed) => {
        const meaning = buildLesson({ proverbId: 'prov-15-1', seed, difficulty: 2 }).items[0] as MeaningItem;
        return meaning.options.map((o) => o.id).sort().join();
      }),
    );
    expect(distractorSets.size).toBeGreaterThan(1);
  });

  it('a lesson id names the proverb, level and seed', () => {
    expect(buildLesson({ proverbId: 'prov-15-1', seed: 42, difficulty: 2 }).id).toBe('lesson:prov-15-1:2:42');
  });
});

describe('difficulty', () => {
  it('a stretching lesson never has fewer items than a gentle one', () => {
    for (const p of proverbs) {
      for (const seed of SEEDS) {
        const gentle = buildLesson({ proverbId: p.id, seed, difficulty: 1 }).items.length;
        const stretching = buildLesson({ proverbId: p.id, seed, difficulty: 3 }).items.length;
        expect(stretching).toBeGreaterThanOrEqual(gentle);
      }
    }
  });
});

describe('review items', () => {
  const reviews = ['prov-1-7', 'prov-4-23', 'prov-3-5-6'];

  it.each(proverbs.map((p) => [p.id] as const))('%s mixes in up to two review items and stays within 8', (id) => {
    for (const difficulty of DIFFICULTIES) {
      for (const seed of SEEDS.slice(0, 3)) {
        const plain = buildLesson({ proverbId: id, seed, difficulty });
        const lesson = buildLesson({ proverbId: id, seed, difficulty, reviewProverbIds: reviews });
        const review = lesson.items.filter((i) => i.review);
        expect(review.length).toBe(Math.min(2, 8 - plain.items.length, reviews.filter((r) => r !== id).length));
        expect(lesson.items.length).toBeLessThanOrEqual(MAX_LESSON_ITEMS);
        expect(new Set(lesson.items.map((i) => i.id)).size).toBe(lesson.items.length);
        for (const item of review) {
          expect(item.proverbId).not.toBe(id);
          expect(reviews).toContain(item.proverbId);
          expect(item.phase).toBe('recall');
          expect(['meaning', 'complete']).toContain(item.type);
          checkItem(item, lesson);
        }
        // The recall phase opens with the lesson's own proverb.
        const firstRecall = lesson.items.find((i) => i.phase === 'recall')!;
        expect(firstRecall.review).toBe(false);
      }
    }
  });

  it('ignores the lesson proverb itself, duplicates and unknown ids', () => {
    const lesson = buildLesson({
      proverbId: 'prov-15-1',
      seed: 3,
      difficulty: 1,
      reviewProverbIds: ['prov-15-1', 'prov-unknown', 'prov-1-7', 'prov-1-7'],
    });
    expect(lesson.items.filter((i) => i.review).map((i) => i.proverbId)).toEqual(['prov-1-7']);
  });
});

describe('learned proverbs', () => {
  it('are preferred as match partners where they fit', () => {
    // The last two studies (in library order) that share a topic with prov-15-1 and are not confusable with it.
    const learned = proverbs
      .filter((p) => p.id !== 'prov-15-1' && sharesTopic(p.id, 'prov-15-1') && !confusableWith('prov-15-1').includes(p.id))
      .slice(-2)
      .map((p) => p.id);
    expect(learned).toHaveLength(2);
    for (const seed of SEEDS) {
      const match = itemsOf(buildLesson({ proverbId: 'prov-15-1', seed, difficulty: 3, learnedProverbIds: learned }), 'match')[0]!;
      for (const id of learned) expect(match.pairs.map((p) => p.proverbId)).toContain(id);
    }
  });
});

describe('grading against real items', () => {
  const lesson = buildLesson({ proverbId: 'prov-15-1', seed: 5, difficulty: 2 });
  const proverb = getProverb('prov-15-1')!;

  it('meaning: right and wrong, explained by the gist', () => {
    const item = itemsOf(lesson, 'meaning')[0]!;
    const wrong = item.options.find((o) => o.id !== item.answerId)!.id;
    expect(grade(item, item.answerId)).toEqual({ correct: true, correctAnswer: proverb.gist, explanation: expect.stringContaining(proverb.gist) });
    expect(grade(item, wrong).correct).toBe(false);
    expect(grade(item, wrong).correctAnswer).toBe(proverb.gist);
  });

  it('complete: right and wrong, explained by the full verse', () => {
    const item = itemsOf(lesson, 'complete')[0] as CompleteItem;
    const wrong = item.bank.find((w) => w !== item.answer)!;
    expect(grade(item, item.answer)).toMatchObject({ correct: true, correctAnswer: item.answer });
    expect(grade(item, item.answer.toUpperCase()).correct).toBe(true);
    expect(grade(item, wrong).correct).toBe(false);
    expect(grade(item, wrong).explanation).toContain(proverb.text);
    expect(() => grade(item, 'banana')).toThrow();
  });

  it('origin: explained by the section', () => {
    const item = itemsOf(lesson, 'origin')[0] as OriginItem;
    const wrong = item.options.find((o) => o.id !== item.answerId)!.id;
    expect(grade(item, wrong)).toMatchObject({ correct: false, explanation: originFor(15, 1)!.question.explanation });
  });

  it('misreading: right and wrong both ways, explained by the judgement note', () => {
    const items = SEEDS.concat([2, 3, 4, 5, 6, 8, 9]).map(
      (seed) => itemsOf(buildLesson({ proverbId: 'prov-15-1', seed, difficulty: 2 }), 'misreading')[0] as MisreadingItem,
    );
    const no = items.find((i) => i.claim === 'misreading')!;
    const yes = items.find((i) => i.claim === 'gist')!;
    expect(grade(no, 'no')).toEqual({ correct: true, correctAnswer: 'No', explanation: proverb.judgement });
    expect(grade(no, 'yes').correct).toBe(false);
    expect(grade(yes, 'yes')).toMatchObject({ correct: true, correctAnswer: 'Yes' });
    expect(grade(yes, 'yes').explanation).toContain(proverb.judgement);
    expect(grade(yes, 'no').correct).toBe(false);
  });

  it('misreading answers vary by seed: both Yes and No occur for every study with one', () => {
    for (const p of proverbs.filter((x) => x.misreading)) {
      const answers = new Set(
        Array.from({ length: 30 }, (_, seed) => itemsOf(buildLesson({ proverbId: p.id, seed, difficulty: 2 }), 'misreading')[0]!.answerId),
      );
      expect([...answers].sort(), p.id).toEqual(['no', 'yes']);
    }
  });

  it('origin options are shuffled by seed, and the answer follows', () => {
    const orders = new Set<string>();
    for (let seed = 0; seed < 30; seed++) {
      const item = itemsOf(buildLesson({ proverbId: 'prov-15-1', seed, difficulty: 2 }), 'origin')[0] as OriginItem;
      orders.add(item.options.map((o) => o.text).join('|'));
      expect(grade(item, item.answerId).correctAnswer).toBe(originFor(15, 1)!.question.options[originFor(15, 1)!.question.answerIndex]);
    }
    expect(orders.size).toBeGreaterThan(1);
  });

  it('complete: an answer with surrounding whitespace is still graded', () => {
    const item = itemsOf(lesson, 'complete')[0] as CompleteItem;
    expect(grade(item, `  ${item.answer}\n`).correct).toBe(true);
    const wrong = item.bank.find((w) => w !== item.answer)!;
    expect(grade(item, ` ${wrong} `).correct).toBe(false);
  });

  it('match: rejects proverbs that are not in the item', () => {
    const item = itemsOf(lesson, 'match')[0] as MatchItem;
    const right = Object.fromEntries(item.pairs.map((p) => [p.proverbId, p.proverbId]));
    expect(() => grade(item, { ...right, 'prov-not-here': item.pairs[0]!.proverbId })).toThrow(/Unknown proverb/);
  });

  it('match: all pairs right, or wrong with the missed pairs explained', () => {
    const item = itemsOf(lesson, 'match')[0] as MatchItem;
    const right = Object.fromEntries(item.pairs.map((p) => [p.proverbId, p.proverbId]));
    expect(grade(item, right).correct).toBe(true);
    const [a, b] = item.pairs;
    const swapped = { ...right, [a!.proverbId]: b!.proverbId, [b!.proverbId]: a!.proverbId };
    const result = grade(item, swapped);
    expect(result.correct).toBe(false);
    expect(result.explanation).toContain(a!.gist);
    expect(result.explanation).toContain(b!.gist);
    expect(result.correctAnswer!.split('\n')).toHaveLength(item.pairs.length);
    expect(grade(item, { [a!.proverbId]: a!.proverbId }).correct).toBe(false);
  });

  it('apply: never right or wrong, explained by the chosen option', () => {
    const item = itemsOf(lesson, 'apply')[0] as ApplyItem;
    for (const option of item.options) {
      expect(grade(item, option.id)).toEqual({ correct: null, correctAnswer: null, explanation: option.feedback });
    }
  });
});

/** Verse wording an item shows before it is answered, by the study it comes from. */
function verseTextShown(item: ExerciseItem): { proverbId: string; text: string }[] {
  switch (item.type) {
    case 'meaning':
      return item.direction === 'verse-to-gist'
        ? [{ proverbId: item.proverbId, text: item.stem }]
        : item.options.map((o) => ({ proverbId: o.id, text: o.text }));
    case 'match':
      return item.pairs.map((p) => ({ proverbId: p.proverbId, text: p.opening }));
    case 'misreading':
      return [{ proverbId: item.proverbId, text: item.verse }];
    case 'complete':
      return [{ proverbId: item.proverbId, text: item.before + item.after }];
    default:
      return [];
  }
}

const hasWord = (text: string, word: string) =>
  new RegExp(`(?<![\\p{L}])${word}(?![\\p{L}])`, 'iu').test(text);

describe('no item gives away a missing word', () => {
  it('openings never show their own keyword', () => {
    for (const p of proverbs) {
      expect(hasWord(maskedOpening(p), p.keyword.word), p.id).toBe(false);
    }
  });

  const reviews = [['prov-15-1', 'prov-1-7'], ['prov-3-5-6', 'prov-4-23'], ['prov-12-18', 'prov-27-17']];
  const cases = proverbs.flatMap((p) => DIFFICULTIES.map((d) => [p.id, d] as const));
  it.each(cases)('%s at difficulty %i, with review items', (id, difficulty) => {
    for (const seed of SEEDS) {
      for (const reviewProverbIds of [[], ...reviews]) {
        const lesson = buildLesson({ proverbId: id, seed, difficulty, reviewProverbIds });
        lesson.items.forEach((item, index) => {
          if (item.type !== 'complete') return;
          const word = byId.get(item.proverbId)!.keyword.word;
          // Its own gap never shows the word.
          expect(hasWord(item.before + item.after, word)).toBe(false);
          for (const earlier of lesson.items.slice(0, index)) {
            // Reading the lesson's own verse in the understand phase is the point of the lesson.
            if (!item.review && !earlier.review && earlier.phase === 'understand') continue;
            for (const shown of verseTextShown(earlier)) {
              if (shown.proverbId !== item.proverbId) continue;
              expect(hasWord(shown.text, word), `${earlier.id} shows "${word}" before ${item.id} (seed ${String(seed)})`).toBe(false);
            }
          }
        });
      }
    }
  });
});

describe('the lesson that asks why, for every study at every level', () => {
  const DEEPER_SEEDS = ['deeper:daily:2026-12-23', 'deeper:origin:daily:2026-12-24', 'deeper:path:x:1', 'deeper:path:x:2', 'deeper:path:x:3'];
  const cases = proverbs.flatMap((p) => DIFFICULTIES.map((d) => [p.id, d] as const));

  it.each(cases)('%s at difficulty %i', (id, difficulty) => {
    const target = byId.get(id)!;
    const written = questionsFor(id)!;
    for (const seed of DEEPER_SEEDS) {
      const lesson = buildLesson({ proverbId: id, seed, difficulty });
      const types = lesson.items.map((i) => i.type);
      expect(types.length).toBeGreaterThanOrEqual(MIN_LESSON_ITEMS);
      expect(types.length).toBeLessThanOrEqual(MAX_LESSON_ITEMS);
      // No two items ask the same kind of question, and none asks what the verse means in other words.
      expect(new Set(types).size).toBe(types.length);
      expect(types).not.toContain('meaning');
      expect(types).not.toContain('misreading');
      // At most one item works on the wording alone.
      expect(types.filter((t) => t === 'complete').length).toBeLessThanOrEqual(1);
      expect(types[0]).toBe('why');
      expect(types.at(-1)).toBe(scenariosForProverb(id).length > 0 ? 'apply' : 'yours');
      expect(types.includes('origin')).toBe(seed.startsWith('deeper:origin:'));

      const rank = { understand: 0, recall: 1, apply: 2 } as const;
      const phases = lesson.items.map((i) => rank[i.phase]);
      expect(phases).toEqual([...phases].sort());

      for (const item of lesson.items) {
        expect(grade(item, rightAnswer(item)).correct).toBe(item.type === 'apply' || item.type === 'yours' ? null : true);
        if (item.type === 'why') expect(item.options.find((o) => o.id === item.answerId)!.text).toBe(written.why.right);
        if (item.type === 'weigh') expect(item.options.find((o) => o.id === item.answerId)!.text).toBe(written.weigh.best);
        if (item.type === 'scenes') expect(item.scenes.map((s) => s.text).sort()).toEqual(written.scenes.map((s) => s.text).sort());
        if (item.type === 'match') {
          const ids = item.pairs.map((p) => p.proverbId);
          expect(ids).toHaveLength(3);
          for (const a of ids) for (const b of ids) if (a !== b) expect(momentClashesWith(a), `${a} and ${b}`).not.toContain(b);
          // Where the lesson also asks for the missing word, the match never shows it.
          if (types.includes('complete')) expect(item.pairs.find((p) => p.proverbId === id)!.opening.toLowerCase()).not.toMatch(new RegExp(`\\b${target.keyword.word.toLowerCase()}\\b`));
        }
      }
    }
  });

  it('puts the right answer in every place, so its place gives nothing away', () => {
    const places = { why: new Map<string, number>(), weigh: new Map<string, number>() };
    for (const p of proverbs) {
      for (const item of buildLesson({ proverbId: p.id, seed: 'deeper:daily:2026-12-23', difficulty: 2 }).items) {
        if (item.type === 'why' || item.type === 'weigh') places[item.type].set(item.answerId, (places[item.type].get(item.answerId) ?? 0) + 1);
      }
    }
    expect([...places.why.keys()].sort()).toEqual(['a', 'b', 'c', 'd']);
    expect([...places.weigh.keys()].sort()).toEqual(['a', 'b', 'c']);
    for (const n of places.why.values()) expect(n / proverbs.length).toBeLessThan(0.4);
    for (const n of places.weigh.values()) expect(n / proverbs.length).toBeLessThan(0.5);
  });
});

describe('moments', () => {
  it('name only studies in the library, and clash both ways', () => {
    for (const p of proverbs) {
      for (const other of momentClashesWith(p.id)) {
        expect(byId.has(other), `${p.id} → ${other}`).toBe(true);
        expect(other).not.toBe(p.id);
        expect(momentClashesWith(other)).toContain(p.id);
      }
    }
  });
});
