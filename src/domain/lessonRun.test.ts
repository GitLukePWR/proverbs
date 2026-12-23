import { describe, expect, it } from 'vitest';
import { buildLesson, buildReview, lessonSizeFromId, originSectionOf } from '../content/lessons';
import { STUDIES } from '../content/studies';
import { rightAnswer as answerRight, wrongAnswer as answerWrong } from '../test/answers';
import { attemptFor, grade, type ExerciseItem, type Lesson } from './exercises';
import type { Attempt } from './learning';
import {
  answerForNumberKey,
  checkLabel,
  completeMessage,
  dailyLessonRequest,
  dailyLessonSeedFor,
  feedbackFor,
  isAnswerReady,
  lessonAttemptId,
  lessonMinutes,
  lessonPhases,
  lessonProgress,
  lessonSummary,
  numberKeyOptions,
  openLessonDate,
  pairMatch,
  unpairMatch,
} from './lessonRun';

const DATE = '2026-12-07';
/** The seed lessons had before they asked why. They must keep working for anyone part-way through one. */
const FIRST_SEED = `daily:${DATE}`;
const lesson = buildLesson(dailyLessonRequest(DATE, 'prov-15-1', 2, FIRST_SEED));
/** Today's kind of lesson: why it holds, what to say back, everyday scenes. */
const deeper = buildLesson(dailyLessonRequest(DATE, 'prov-15-1'));
const itemOf = <T extends ExerciseItem['type']>(type: T, l: Lesson = lesson) => l.items.find((i) => i.type === type) as Extract<ExerciseItem, { type: T }>;

function attemptsFor(l: Lesson, items: readonly ExerciseItem[], right = true): Attempt[] {
  return items.map((item) =>
    attemptFor(item, grade(item, right ? answerRight(item) : answerWrong(item)), {
      id: lessonAttemptId(l.id, item.id),
      answeredAt: '2026-12-07T09:00:00.000Z',
      dateKey: DATE,
      lessonId: l.id,
    }),
  );
}

describe('the daily lesson request', () => {
  it('is the same for the same day and proverb, and differs by day', () => {
    expect(buildLesson(dailyLessonRequest(DATE, 'prov-15-1'))).toEqual(deeper);
    expect(buildLesson(dailyLessonRequest('2026-12-08', 'prov-15-1')).id).not.toBe(deeper.id);
    expect(dailyLessonRequest(DATE, 'prov-15-1')).toEqual({ proverbId: 'prov-15-1', seed: 'deeper:daily:2026-12-07', difficulty: 2 });
  });

  it('never brings in review items, so answering cannot change the lesson mid-way', () => {
    expect(dailyLessonRequest(DATE, 'prov-15-1')).not.toHaveProperty('reviewProverbIds');
    expect(dailyLessonRequest(DATE, 'prov-15-1')).not.toHaveProperty('learnedProverbIds');
  });
});

describe('the day’s lesson leaves out an origin question already answered', () => {
  // prov-15-1 and prov-16-8 are both in Proverbs 10:1–22:16; prov-1-7 is in the prologue.
  const origin = (proverbId: string, dateKey: string, correct: boolean | null = true, lessonId?: string): Attempt => ({
    id: `${proverbId}-${dateKey}-${String(correct)}`,
    proverbId,
    kind: 'origin',
    correct,
    answeredAt: `${dateKey}T09:00:00.000Z`,
    dateKey,
    ...(lessonId ? { lessonId } : {}),
  });
  const seedFor = (attempts: Attempt[], proverbId = 'prov-15-1') => dailyLessonSeedFor({ date: DATE, proverbId, attempts, sectionOf: originSectionOf });

  it('asks it until it has been answered correctly for that part of the book on an earlier day', () => {
    expect(originSectionOf('prov-15-1')).toBe(originSectionOf('prov-16-8'));
    expect(originSectionOf('prov-1-7')).not.toBe(originSectionOf('prov-15-1'));
    expect(seedFor([])).toBe('deeper:origin:daily:2026-12-07');
    expect(seedFor([origin('prov-16-8', '2026-12-01', false)])).toBe('deeper:origin:daily:2026-12-07');
    expect(seedFor([origin('prov-1-7', '2026-12-01')])).toBe('deeper:origin:daily:2026-12-07');
    // Answered today: today's lesson never changes under the learner.
    expect(seedFor([origin('prov-16-8', DATE)])).toBe('deeper:origin:daily:2026-12-07');
    expect(seedFor([origin('prov-16-8', '2026-12-01')])).toBe('deeper:daily:2026-12-07');
  });

  it('keeps the seed a lesson was started with', () => {
    // Every seed a day's lesson has ever had, at any level: whichever was started is the one that carries on.
    for (const seed of ['daily:2026-12-07', 'origin-known:daily:2026-12-07', 'deeper:origin:daily:2026-12-07', 'deeper:daily:2026-12-07']) {
      for (const difficulty of [1, 2, 3] as const) {
        const id = buildLesson(dailyLessonRequest(DATE, 'prov-15-1', difficulty, seed)).id;
        const started: Attempt = { ...origin('prov-15-1', DATE, true, id), kind: 'meaning' };
        expect(seedFor([started]), id).toBe(seed);
        expect(seedFor([origin('prov-16-8', '2026-12-01'), started]), id).toBe(seed);
      }
    }
  });

  it('builds the lesson without the origin item, still a full lesson, and its size can be read back from its id', () => {
    const plain = buildLesson(dailyLessonRequest(DATE, 'prov-15-1', 2, FIRST_SEED));
    const known = buildLesson(dailyLessonRequest(DATE, 'prov-15-1', 2, 'origin-known:daily:2026-12-07'));
    expect(plain.items.some((i) => i.type === 'origin')).toBe(true);
    expect(known.items.some((i) => i.type === 'origin')).toBe(false);
    expect(known.items.length).toBeGreaterThanOrEqual(5);
    expect(known.id).toBe('lesson:prov-15-1:2:origin-known:daily:2026-12-07');
    // Still recognised as that day's lesson, and its size is right for "finished".
    expect(known.id.endsWith(':daily:2026-12-07')).toBe(true);
    expect(lessonSizeFromId(known.id)).toBe(known.items.length);

    const asks = buildLesson(dailyLessonRequest(DATE, 'prov-15-1', 2, 'deeper:origin:daily:2026-12-07'));
    expect(asks.items.some((i) => i.type === 'origin')).toBe(true);
    expect(deeper.items.some((i) => i.type === 'origin')).toBe(false);
    for (const l of [asks, deeper]) {
      expect(l.id.endsWith(':daily:2026-12-07')).toBe(true);
      expect(lessonSizeFromId(l.id)).toBe(l.items.length);
    }
  });
});

describe('the date an open lesson holds', () => {
  it('keeps a lesson opened before midnight on its own day', () => {
    expect(openLessonDate('2026-12-06', '2026-12-07', '2026-12-07')).toBe('2026-12-06');
  });
  it('reads the older "open" as the day on screen, and ignores no lesson, nonsense and future dates', () => {
    expect(openLessonDate('open', '2026-12-05', '2026-12-07')).toBe('2026-12-05');
    expect(openLessonDate(null, '2026-12-07', '2026-12-07')).toBeUndefined();
    expect(openLessonDate('soon', '2026-12-07', '2026-12-07')).toBeUndefined();
    expect(openLessonDate('2026-12-08', '2026-12-07', '2026-12-07')).toBeUndefined();
  });
});

describe('lesson progress', () => {
  it('starts at the first item', () => {
    const p = lessonProgress(lesson, []);
    expect(p).toMatchObject({ answered: 0, total: lesson.items.length, nextIndex: 0, complete: false, started: false });
  });

  it('resumes after the answered items, ignoring other lessons and unrelated attempts', () => {
    const other = buildLesson(dailyLessonRequest('2026-12-06', 'prov-15-1'));
    const attempts = [...attemptsFor(lesson, lesson.items.slice(0, 2)), ...attemptsFor(other, other.items)];
    const p = lessonProgress(lesson, attempts);
    expect(p).toMatchObject({ answered: 2, nextIndex: 2, complete: false, started: true });
  });

  it('counts outcomes known only on screen (a save that failed)', () => {
    const local = new Map(lesson.items.slice(0, 3).map((i) => [i.id, true]));
    expect(lessonProgress(lesson, [], local)).toMatchObject({ answered: 3, nextIndex: 3 });
  });

  it('is complete once every item is answered', () => {
    const p = lessonProgress(lesson, attemptsFor(lesson, lesson.items));
    expect(p).toMatchObject({ complete: true, nextIndex: -1, answered: lesson.items.length });
  });
});

describe('lesson summary', () => {
  it('scores only graded items; scenarios count as practice', () => {
    const all = attemptsFor(lesson, lesson.items);
    const summary = lessonSummary(lessonProgress(lesson, all));
    const hasApply = lesson.items.some((i) => i.type === 'apply');
    expect(summary).toMatchObject({ practised: lesson.items.length, reflections: hasApply ? 1 : 0, accuracy: 100 });
    expect(summary.correct).toBe(summary.graded);
  });

  it('rounds accuracy to a whole percent', () => {
    const outcomes = new Map<string, boolean | null>([
      ['a', true],
      ['b', false],
      ['c', true],
      ['d', null],
    ]);
    expect(lessonSummary({ outcomes })).toEqual({ practised: 4, graded: 3, correct: 2, accuracy: 67, reflections: 1 });
    expect(lessonSummary({ outcomes: new Map([['x', null]]) }).accuracy).toBeNull();
  });

  it('always closes warmly, never as a verdict', () => {
    for (const accuracy of [null, 0, 40, 60, 99, 100]) {
      const message = completeMessage({ practised: 5, graded: 4, correct: 2, accuracy, reflections: 1 });
      expect(message).not.toMatch(/wrong|fail|bad|poor/i);
      expect(message.length).toBeGreaterThan(10);
    }
  });
});

describe('lesson intro helpers', () => {
  it('estimates a few minutes', () => {
    expect(lessonMinutes(lesson)).toBeGreaterThanOrEqual(2);
    expect(lessonMinutes(lesson)).toBeLessThanOrEqual(6);
  });

  it('keeps every lesson that asks why to a few minutes, at every level', () => {
    for (const s of STUDIES) {
      for (const difficulty of [1, 2, 3] as const) {
        const minutes = lessonMinutes(buildLesson(dailyLessonRequest(DATE, s.id, difficulty, `deeper:origin:daily:${DATE}`)));
        expect(minutes, s.id).toBeGreaterThanOrEqual(3);
        expect(minutes, s.id).toBeLessThanOrEqual(5);
      }
    }
  });

  it('lists phases in lesson order', () => {
    expect(lessonPhases(deeper)).toEqual(['understand', 'recall', 'apply']);
    const phases = lessonPhases(lesson);
    expect(phases[0]).toBe('understand');
    expect(new Set(phases).size).toBe(phases.length);
  });
});

describe('answers on screen', () => {
  it('a choice is ready once something is picked', () => {
    const meaning = itemOf('meaning');
    expect(isAnswerReady(meaning, null)).toBe(false);
    expect(isAnswerReady(meaning, '')).toBe(false);
    expect(isAnswerReady(meaning, meaning.options[0]!.id)).toBe(true);
  });

  it('a match is ready only once every proverb is paired', () => {
    const match = itemOf('match');
    const [a, b] = match.pairs;
    let answer = pairMatch({}, a!.proverbId, match.options[0]!.id);
    expect(isAnswerReady(match, answer)).toBe(false);
    answer = Object.fromEntries(match.pairs.map((p, i) => [p.proverbId, match.options[i]!.id]));
    expect(isAnswerReady(match, answer)).toBe(true);
    expect(isAnswerReady(match, 'x')).toBe(false);
    // Taking a meaning already paired elsewhere moves it.
    const moved = pairMatch(answer, b!.proverbId, answer[a!.proverbId]!);
    expect(moved[b!.proverbId]).toBe(answer[a!.proverbId]);
    expect(moved[a!.proverbId]).toBeUndefined();
    expect(unpairMatch(moved, b!.proverbId)[b!.proverbId]).toBeUndefined();
  });

  it('number keys pick options in display order, and never in a match', () => {
    const meaning = itemOf('meaning');
    expect(answerForNumberKey(meaning, '1')).toBe(meaning.options[0]!.id);
    expect(answerForNumberKey(meaning, String(meaning.options.length + 1))).toBeNull();
    expect(answerForNumberKey(meaning, 'a')).toBeNull();
    expect(answerForNumberKey(meaning, '0')).toBeNull();
    const complete = itemOf('complete');
    expect(numberKeyOptions(complete)).toBe(complete.bank.length);
    expect(answerForNumberKey(complete, '2')).toBe(complete.bank[1]);
    expect(answerForNumberKey(itemOf('match'), '1')).toBeNull();
  });
});

describe('feedback', () => {
  // A study with a scenario and a misreading, so every type appears across these lessons.
  const lessons = STUDIES.slice(0, 20).map((s) => buildLesson(dailyLessonRequest(DATE, s.id, 2, FIRST_SEED)));
  const items = lessons.flatMap((l) => l.items);

  it('says "That’s it" for right answers and gives the explanation', () => {
    for (const item of items.filter((i) => i.type !== 'apply')) {
      const f = feedbackFor(item, grade(item, answerRight(item)));
      expect(f.tone).toBe('right');
      expect(f.title).toMatch(/^(That’s it|Right: it doesn’t say that|That’s it: it does say that)$/);
      expect(f.answer).toBeNull();
      // A right "which line" answer adds nothing that repeats the chosen line.
      if (item.type === 'meaning' && item.direction === 'verse-to-gist') expect(f.body).toEqual([]);
      else expect(f.body.length).toBeGreaterThan(0);
    }
  });

  it('says "Not quite" for misses, with the answer, and never the word "wrong"', () => {
    for (const item of items.filter((i) => i.type !== 'apply')) {
      const f = feedbackFor(item, grade(item, answerWrong(item)));
      expect(f.tone).toBe('not-quite');
      expect(f.title.startsWith('Not quite')).toBe(true);
      if (item.type !== 'misreading') expect(f.answer?.lines.length).toBeGreaterThan(0);
      // The explanations are content (a gist may say "wrong"); the sheet's own words never do.
      expect(f.title).not.toMatch(/\bwrong\b|incorrect/i);
      expect(f.announcement).not.toMatch(/\.\./);
      expect(f.announcement).toContain('Not quite');
    }
  });

  it('gives the missing word and the full verse after a missed completion', () => {
    const complete = itemOf('complete');
    const f = feedbackFor(complete, grade(complete, answerWrong(complete)));
    expect(f.answer).toEqual({ label: 'The missing word', lines: [complete.answer] });
    expect(f.body).toEqual([complete.explanation]);
  });

  it('lists every pair after a missed match', () => {
    const match = itemOf('match');
    const f = feedbackFor(match, grade(match, answerWrong(match)));
    expect(f.answer?.label).toBe('The pairs');
    expect(f.answer?.lines).toHaveLength(match.pairs.length);
  });

  it('treats scenarios as reflection: no verdict, the outcome and a wiser way through', () => {
    const apply = items.find((i) => i.type === 'apply');
    expect(apply).toBeDefined();
    if (apply?.type !== 'apply') return;
    for (const option of apply.options) {
      const f = feedbackFor(apply, grade(apply, option.id));
      expect(f.tone).toBe('reflect');
      expect(f.title).toBe('How this might play out');
      expect(f.body).toEqual([option.feedback]);
      expect(f.aside).toEqual({ label: 'A wiser way through', text: apply.wiserPath });
      expect(f.announcement).not.toMatch(/not quite|that’s it/i);
    }
    expect(checkLabel(apply)).toBe('See how it plays out');
    expect(checkLabel(itemOf('meaning'))).toBe('Check');
  });

  it('covers the "which proverb says this?" variant', () => {
    const hard = buildLesson(dailyLessonRequest(DATE, 'prov-15-1', 3, FIRST_SEED));
    const reverse = hard.items.find((i) => i.type === 'meaning' && i.direction === 'gist-to-verse');
    expect(reverse).toBeDefined();
    if (reverse?.type !== 'meaning') return;
    const miss = feedbackFor(reverse, grade(reverse, answerWrong(reverse)));
    expect(miss.answer?.label).toBe('The proverb that says it');
    expect(miss.answer?.lines[0]).toContain('Proverbs 15:1');
  });
});

describe('a lesson that asks why, on screen', () => {
  // Stretching lessons hold every kind of item; the origin question joins them too.
  const items = STUDIES.flatMap((s) => buildLesson(dailyLessonRequest(DATE, s.id, 3, `deeper:origin:daily:${DATE}`)).items);
  const of = <T extends ExerciseItem['type']>(type: T) => items.filter((i): i is Extract<ExerciseItem, { type: T }> => i.type === type);

  it('scenes are ready once each has a yes or no, and take no number keys', () => {
    const scenes = of('scenes')[0]!;
    expect(isAnswerReady(scenes, null)).toBe(false);
    expect(isAnswerReady(scenes, { a: 'yes' })).toBe(false);
    expect(isAnswerReady(scenes, { a: 'yes', b: 'no', c: 'yes' })).toBe(true);
    expect(isAnswerReady(scenes, 'yes')).toBe(false);
    expect(numberKeyOptions(scenes)).toBe(0);
    expect(answerForNumberKey(scenes, '1')).toBeNull();
  });

  it('gives a miss the answer and the reason, and a right answer the reason', () => {
    const labels = { why: 'Why it holds', weigh: 'A wiser reply', moment: 'The proverb for this moment' } as const;
    const moments = STUDIES.slice(0, 9).flatMap((s) => buildReview({ id: 'r', seed: s.id, difficulty: 2, deeper: true, proverbs: STUDIES.map((x) => ({ proverbId: x.id, box: 3 })) }).items);
    for (const item of [...items, ...moments]) {
      if (item.type !== 'why' && item.type !== 'weigh' && item.type !== 'moment') continue;
      const miss = feedbackFor(item, grade(item, answerWrong(item)));
      expect(miss).toMatchObject({ tone: 'not-quite', title: 'Not quite' });
      expect(miss.answer?.label).toBe(labels[item.type]);
      const right = item.options.find((o) => o.id === item.answerId)!;
      if (item.type !== 'moment') expect(miss.answer?.lines).toEqual([right.text]);
      const hit = feedbackFor(item, grade(item, answerRight(item)));
      expect(hit).toMatchObject({ tone: 'right', title: 'That’s it', answer: null });
      expect(hit.body.length).toBeGreaterThan(0);
    }
  });

  it('sums up the scenes without a score', () => {
    const scenes = of('scenes')[0]!;
    expect(feedbackFor(scenes, grade(scenes, answerRight(scenes)))).toMatchObject({ tone: 'right', title: 'All three' });
    const miss = feedbackFor(scenes, grade(scenes, answerWrong(scenes)));
    expect(miss).toMatchObject({ tone: 'not-quite', title: 'Not quite' });
    expect(miss.announcement).not.toMatch(/\bwrong\b|\d/i);
  });

  it('answers a question about the learner with something to try, never a verdict', () => {
    const yours = of('yours');
    expect(yours.length).toBeGreaterThan(50);
    for (const item of yours) {
      expect(checkLabel(item)).toBe('See a next step');
      for (const option of item.options) {
        const f = feedbackFor(item, grade(item, option.id));
        expect(f).toMatchObject({ tone: 'reflect', title: 'Something to try', answer: null, aside: null });
        expect(f.body).toEqual([option.reply]);
      }
    }
  });
});
