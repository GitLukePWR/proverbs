import { describe, expect, it } from 'vitest';
import { buildReview, lessonLibrary } from '../content/lessons';
import { getProverb, listProverbs } from '../content/library';
import { addDays } from './dates';
import { grade, MAX_LESSON_ITEMS } from './exercises';
import { applyResult, type Attempt, type MasteryBox, type MasteryState } from './learning';
import { lessonAttemptId } from './lessonRun';
import { rightAnswer } from '../test/answers';
import {
  createReviewSession,
  DRILL_SIZE,
  drillStates,
  drillTopics,
  FREE_DAILY_REVIEWS,
  isReviewId,
  isReviewSessionId,
  masteryCounts,
  masteryOf,
  MAX_REVIEW_SESSION,
  nextDueDate,
  nextDueLabel,
  nextSessionStates,
  practisedLevel,
  reviewAllowance,
  reviewAttemptId,
  reviewCompleteMessage,
  reviewedOn,
  reviewLimitMessage,
  reviewLinkLabel,
  reviewRequest,
  reviewSessionId,
  reviewStatus,
  reviewTime,
  selectDue,
  sessionAnswered,
  topicDrill,
  weakestFirst,
} from './review';

const TODAY = '2026-12-07';
const AT = '2026-12-07T09:00:00.000Z';
const IDS = listProverbs().map((p) => p.id);

function state(proverbId: string, box: MasteryBox, due: string, extra: Partial<MasteryState> = {}): MasteryState {
  return { proverbId, box, due, lastPractisedOn: '2026-11-30', correctCount: 2, missedCount: 0, updatedAt: AT, ...extra };
}

function attempt(proverbId: string, lessonId: string | undefined, dateKey = TODAY, correct: boolean | null = true): Attempt {
  return { id: `${lessonId ?? 'x'}#${proverbId}`, proverbId, kind: 'meaning', correct, answeredAt: `${dateKey}T10:00:00.000Z`, dateKey, ...(lessonId ? { lessonId } : {}) };
}

const masteryOfStates = (states: MasteryState[]) => Object.fromEntries(states.map((s) => [s.proverbId, s]));

describe('reviewAllowance: the free limit', () => {
  it('lets a free user review up to five due proverbs a day', () => {
    expect(FREE_DAILY_REVIEWS).toBe(5);
    expect(reviewAllowance({ due: 3, reviewedToday: 0 })).toEqual({ remaining: 5, take: 3, held: 0 });
    expect(reviewAllowance({ due: 8, reviewedToday: 0 })).toEqual({ remaining: 5, take: 5, held: 3 });
  });

  it('counts what was already reviewed today', () => {
    expect(reviewAllowance({ due: 8, reviewedToday: 3 })).toEqual({ remaining: 2, take: 2, held: 6 });
    expect(reviewAllowance({ due: 4, reviewedToday: 5 })).toEqual({ remaining: 0, take: 0, held: 4 });
    expect(reviewAllowance({ due: 4, reviewedToday: 9 })).toEqual({ remaining: 0, take: 0, held: 4 });
  });

  it('defaults to free', () => {
    expect(reviewAllowance({ due: 20, reviewedToday: 0 }).take).toBe(FREE_DAILY_REVIEWS);
  });

  it('is unlimited for premium, a session at a time', () => {
    expect(reviewAllowance({ due: 20, reviewedToday: 15, unlimited: true })).toEqual({ remaining: Infinity, take: MAX_REVIEW_SESSION, held: 0 });
    expect(reviewAllowance({ due: 4, reviewedToday: 15, unlimited: true }).take).toBe(4);
  });

  it('treats odd input as nothing', () => {
    expect(reviewAllowance({ due: -2, reviewedToday: 0 }).take).toBe(0);
    expect(reviewAllowance({ due: NaN, reviewedToday: NaN })).toEqual({ remaining: 5, take: 0, held: 0 });
    expect(reviewAllowance({ due: 2.7, reviewedToday: -1 }).take).toBe(2);
  });
});

describe('selection', () => {
  const states = [
    state('a', 3, '2026-12-07'),
    state('b', 1, '2026-12-05'), // missed, two days overdue (fading)
    state('c', 2, '2026-12-06'),
    state('d', 5, '2026-12-20'), // not due
    state('e', 0, '2026-12-01'), // new: never reviewed
    state('f', 1, '2026-12-07', { missedCount: 3, correctCount: 1 }),
  ];

  it('selectDue: due proverbs, most faded first, then least secure', () => {
    expect(selectDue(states, TODAY).map((s) => s.proverbId)).toEqual(['b', 'c', 'f', 'a']);
    expect(selectDue(states, TODAY, 2).map((s) => s.proverbId)).toEqual(['b', 'c']);
  });

  it('weakestFirst: every learned proverb, lowest box and most missed first', () => {
    expect(weakestFirst(states, TODAY).map((s) => s.proverbId)).toEqual(['f', 'b', 'c', 'a', 'd']);
    expect(weakestFirst(states, TODAY, 1).map((s) => s.proverbId)).toEqual(['f']);
    expect(weakestFirst(states, TODAY).some((s) => s.box === 0)).toBe(false);
  });

  it('weakestFirst: on a tie, a due proverb comes before one not yet due', () => {
    const tie = [state('x', 2, '2026-12-09'), state('y', 2, '2026-12-07')];
    expect(weakestFirst(tie, TODAY).map((s) => s.proverbId)).toEqual(['y', 'x']);
  });

  it('topicDrill: learned proverbs in one topic, due ones first', () => {
    const topics: Record<string, string[]> = { a: ['speech'], b: ['speech'], c: ['work'], d: ['speech'], e: ['speech'], f: ['work'] };
    const drill = topicDrill(states, (id) => topics[id] as never, 'speech', TODAY);
    expect(drill.map((s) => s.proverbId)).toEqual(['b', 'a', 'd']);
    expect(topicDrill(states, () => undefined, 'speech', TODAY)).toEqual([]);
    expect(topicDrill(states, (id) => topics[id] as never, 'speech', TODAY, 1).map((s) => s.proverbId)).toEqual(['b']);
  });

  it('topicDrill works with real study topics', () => {
    const real = IDS.slice(0, 20).map((id, i) => state(id, ((i % 6) + 1) as MasteryBox, addDays(TODAY, (i % 5) - 2)));
    const topic = getProverb(IDS[0]!)!.topics[0]!;
    const drill = topicDrill(real, (id) => getProverb(id)?.topics, topic, TODAY);
    expect(drill.length).toBeGreaterThan(0);
    for (const s of drill) expect(getProverb(s.proverbId)!.topics).toContain(topic);
  });
});

describe('sessions', () => {
  it('ids are stable for the same day and proverbs, and different otherwise', () => {
    expect(reviewSessionId(TODAY, ['a', 'b'])).toBe(reviewSessionId(TODAY, ['a', 'b']));
    expect(reviewSessionId(TODAY, ['a', 'b'])).not.toBe(reviewSessionId(TODAY, ['b', 'a']));
    expect(reviewSessionId(TODAY, ['a'])).not.toBe(reviewSessionId('2026-12-08', ['a']));
    expect(isReviewId(reviewSessionId(TODAY, ['a']))).toBe(true);
    expect(isReviewId('lesson:prov-15-1:2:daily:2026-12-07')).toBe(false);
    expect(isReviewId(undefined)).toBe(false);
  });

  it('knows a session’s id in both forms it has had, and no other day’s or set’s', () => {
    const id = reviewSessionId(TODAY, ['a', 'b']);
    expect(id).toContain(':deeper:');
    const first = id.replace('deeper:', '');
    for (const form of [id, first]) {
      expect(isReviewSessionId(form, TODAY, ['a', 'b'])).toBe(true);
      expect(isReviewSessionId(form, TODAY, ['b', 'a'])).toBe(false);
      expect(isReviewSessionId(form, '2026-12-08', ['a', 'b'])).toBe(false);
    }
  });

  it('fixes the proverbs and their boxes when it starts, without repeats', () => {
    const session = createReviewSession(TODAY, [state('a', 2, TODAY), state('b', 4, TODAY), state('a', 3, TODAY)], AT);
    expect(session).toEqual({ id: reviewSessionId(TODAY, ['a', 'b']), date: TODAY, startedAt: AT, proverbs: [{ proverbId: 'a', box: 2 }, { proverbId: 'b', box: 4 }], difficulty: 2 });
  });

  it('keeps the difficulty it started at, and builds its items at that difficulty', () => {
    const session = createReviewSession(TODAY, [state('prov-15-1', 2, TODAY)], AT, 3);
    expect(session.difficulty).toBe(3);
    expect(reviewRequest(session).difficulty).toBe(3);
    // A session stored before S10 has none, and stays standard.
    const { difficulty: _ignored, ...older } = session;
    expect(reviewRequest(older).difficulty).toBe(2);
  });

  it('uses the same attempt ids as lessons, so the player resumes it', () => {
    expect(reviewAttemptId).toBe(lessonAttemptId);
    expect(reviewAttemptId('review:x', 'meaning:a')).toBe('review:x#meaning:a');
  });

  it('counts answered proverbs from the record, for this session only', () => {
    const session = createReviewSession(TODAY, [state('a', 1, TODAY), state('b', 1, TODAY)], AT);
    const attempts = [attempt('a', session.id), attempt('a', session.id), attempt('b', 'review:other'), attempt('c', session.id)];
    expect(sessionAnswered(session, attempts)).toBe(1);
  });

  it('reviewedOn counts distinct proverbs answered in reviews that day', () => {
    const attempts = [attempt('a', 'review:1'), attempt('a', 'review:2'), attempt('b', 'review:1', '2026-12-06'), attempt('c', 'lesson:c'), attempt('d', undefined)];
    expect([...reviewedOn(attempts, TODAY)]).toEqual(['a']);
  });
});

describe('building a review', () => {
  const pick = IDS.slice(0, 9);
  const boxes: MasteryBox[] = [1, 1, 2, 3, 4, 5, 6, 2, 6];
  const session = createReviewSession(
    TODAY,
    pick.map((id, i) => state(id, boxes[i]!, TODAY)),
    AT,
  );

  it('gives one item a proverb, in order, all marked as review', () => {
    const lesson = buildReview(reviewRequest(session));
    expect(lesson.id).toBe(session.id);
    expect(lesson.items.map((i) => i.proverbId)).toEqual(pick);
    expect(lesson.items.every((i) => i.review && i.phase === 'recall')).toBe(true);
    expect(new Set(lesson.items.map((i) => i.id)).size).toBe(lesson.items.length);
  });

  it('is the same on every rebuild (a reload resumes the same items)', () => {
    expect(buildReview(reviewRequest(session))).toEqual(buildReview(reviewRequest(structuredClone(session))));
  });

  it('chooses item types that suit each box', () => {
    const allowed = (box: number) => (box <= 1 ? ['why', 'scenes'] : box <= 3 ? ['complete', 'moment'] : ['moment', 'weigh']);
    const seen = new Set<string>();
    for (let seed = 0; seed < 20; seed++) {
      buildReview(reviewRequest({ ...session, id: `review:${TODAY}:deeper:${seed}` })).items.forEach((item, i) => {
        expect(allowed(boxes[i]!), item.id).toContain(item.type);
        seen.add(item.type);
      });
    }
    expect([...seen].sort()).toEqual(['complete', 'moment', 'scenes', 'weigh', 'why']);
  });

  it('rebuilds a review started before questions asked why with the items it began with', () => {
    for (let seed = 0; seed < 20; seed++) {
      const s = { ...session, id: `review:${TODAY}:${seed}` };
      const lesson = buildReview(reviewRequest(s));
      lesson.items.forEach((item, i) => {
        const box = boxes[i]!;
        if (box <= 1) expect(item.type === 'meaning' && item.direction === 'verse-to-gist').toBe(true);
        else if (box <= 3) expect(item.type === 'complete' || (item.type === 'meaning' && item.direction === 'verse-to-gist')).toBe(true);
        else expect(item.type === 'complete' || (item.type === 'meaning' && item.direction === 'gist-to-verse')).toBe(true);
      });
    }
  });

  it('can be longer than a lesson, and every item can be graded', () => {
    const big = createReviewSession(TODAY, IDS.slice(0, 10).map((id) => state(id, 3, TODAY)), AT);
    const lesson = buildReview(reviewRequest(big));
    expect(lesson.items.length).toBe(10);
    expect(lesson.items.length).toBeGreaterThan(MAX_LESSON_ITEMS);
    for (const item of lesson.items) {
      expect(grade(item, rightAnswer(item)).correct).toBe(true);
    }
  });

  it('leaves out proverbs no longer in the library', () => {
    const s = createReviewSession(TODAY, [state('prov-gone', 2, TODAY), state(IDS[0]!, 2, TODAY)], AT);
    expect(buildReview(reviewRequest(s)).items.map((i) => i.proverbId)).toEqual([IDS[0]]);
    expect(buildReview(reviewRequest({ ...s, proverbs: [{ proverbId: 'prov-gone', box: 1 }] })).items).toEqual([]);
  });

  it('works for every study at every box', () => {
    for (const box of [1, 3, 6] as MasteryBox[]) {
      const s = createReviewSession(TODAY, IDS.map((id) => state(id, box, TODAY)), AT);
      expect(buildReview(reviewRequest(s)).items).toHaveLength(IDS.length);
    }
    expect(lessonLibrary().studies.length).toBe(IDS.length);
  });

  it('a right answer moves a due proverb up one box; a miss sends it back to box 1', () => {
    const due = state('a', 3, TODAY);
    expect(applyResult(due, true, TODAY, AT).box).toBe(4);
    expect(applyResult(due, false, TODAY, AT)).toMatchObject({ box: 1, due: '2026-12-08' });
  });
});

describe('reviewStatus', () => {
  const due = IDS.slice(0, 8).map((id, i) => state(id, ((i % 3) + 1) as MasteryBox, addDays(TODAY, -(i % 2))));
  const later = IDS.slice(8, 11).map((id, i) => state(id, 3, addDays(TODAY, 3 + i)));
  const mastery = masteryOfStates([...due, ...later]);

  it('ready: up to five of what is due', () => {
    expect(reviewStatus({ mastery, attempts: [], session: null, today: TODAY })).toEqual({ kind: 'ready', count: 5, due: 8, reviewedToday: 0 });
    expect(nextSessionStates({ mastery, attempts: [], session: null, today: TODAY })).toHaveLength(5);
  });

  it('ready with unlimited takes every due proverb', () => {
    expect(reviewStatus({ mastery, attempts: [], session: null, today: TODAY, unlimited: true })).toMatchObject({ kind: 'ready', count: 8 });
  });

  it('in progress while today’s session is unfinished', () => {
    const session = createReviewSession(TODAY, due.slice(0, 3), AT);
    const attempts = [attempt(due[0]!.proverbId, session.id)];
    expect(reviewStatus({ mastery, attempts, session, today: TODAY })).toEqual({ kind: 'in-progress', session, answered: 1, total: 3 });
  });

  it('a session from another day is not resumed', () => {
    const session = createReviewSession('2026-12-06', due.slice(0, 3), AT);
    expect(reviewStatus({ mastery, attempts: [], session, today: TODAY }).kind).toBe('ready');
  });

  it('limit: five reviewed today and more still due', () => {
    const session = createReviewSession(TODAY, due.slice(0, 5), AT);
    const attempts = due.slice(0, 5).map((s) => attempt(s.proverbId, session.id));
    // Their answers moved them on; three are still due.
    const after = { ...mastery, ...masteryOfStates(due.slice(0, 5).map((s) => ({ ...s, box: 2 as MasteryBox, due: addDays(TODAY, 3) }))) };
    expect(reviewStatus({ mastery: after, attempts, session, today: TODAY })).toEqual({ kind: 'limit', reviewedToday: 5, due: 3 });
    expect(nextSessionStates({ mastery: after, attempts, session, today: TODAY })).toEqual([]);
    expect(reviewStatus({ mastery: after, attempts, session, today: TODAY, unlimited: true }).kind).toBe('ready');
  });

  it('done: reviewed today and nothing else due', () => {
    const one = masteryOfStates([state('a', 2, addDays(TODAY, 3))]);
    expect(reviewStatus({ mastery: one, attempts: [attempt('a', 'review:x')], session: null, today: TODAY })).toEqual({ kind: 'done', reviewedToday: 1 });
  });

  it('empty: nothing due, with when the next comes round', () => {
    expect(reviewStatus({ mastery: masteryOfStates(later), attempts: [], session: null, today: TODAY })).toEqual({ kind: 'empty', learned: 3, nextDue: addDays(TODAY, 3) });
    expect(reviewStatus({ mastery: {}, attempts: [], session: null, today: TODAY })).toEqual({ kind: 'empty', learned: 0, nextDue: null });
  });

  it('leaves out proverbs no longer in the library', () => {
    const gone = masteryOfStates([state('prov-gone', 2, TODAY)]);
    expect(reviewStatus({ mastery: gone, attempts: [], session: null, today: TODAY, isKnown: (id) => id !== 'prov-gone' }).kind).toBe('empty');
    const session = createReviewSession(TODAY, [state('prov-gone', 2, TODAY)], AT);
    expect(reviewStatus({ mastery: gone, attempts: [], session, today: TODAY, isKnown: (id) => id !== 'prov-gone' }).kind).toBe('empty');
  });
});

describe('mastery for display', () => {
  const mastery = masteryOfStates([state('a', 0, TODAY), state('b', 1, TODAY), state('c', 5, TODAY), state('d', 6, TODAY), state('e', 4, TODAY)]);

  it('masteryOf maps boxes to levels, New without a state', () => {
    expect(['a', 'b', 'c', 'd', 'e', 'z'].map((id) => masteryOf(mastery, id))).toEqual([0, 1, 4, 5, 4, 0]);
    expect(practisedLevel(mastery, 'z')).toBeUndefined();
    expect(practisedLevel(mastery, 'a')).toBe(0);
  });

  it('masteryCounts counts each level', () => {
    expect(masteryCounts(mastery)).toEqual({ 0: 1, 1: 1, 2: 0, 3: 0, 4: 2, 5: 1 });
    expect(masteryCounts(mastery, (id) => id !== 'd')[5]).toBe(0);
  });
});

describe('words', () => {
  it('nextDueDate finds the first learned proverb due after today', () => {
    expect(nextDueDate([state('a', 2, '2026-12-10'), state('b', 1, '2026-12-09'), state('c', 0, '2026-12-08'), state('d', 1, TODAY)], TODAY)).toBe('2026-12-09');
    expect(nextDueDate([], TODAY)).toBeNull();
  });

  it('nextDueLabel says tomorrow, a weekday, or a date', () => {
    expect(nextDueLabel('2026-12-08', TODAY, 'en-GB')).toBe('tomorrow');
    expect(nextDueLabel('2026-12-10', TODAY, 'en-GB')).toBe('Thursday');
    expect(nextDueLabel('2026-12-17', TODAY, 'en-GB')).toBe('Thursday 17 December');
  });

  it('the Explore link says what is left today', () => {
    expect(reviewLinkLabel({ kind: 'ready', count: 3, due: 3, reviewedToday: 0 })).toBe('3 to review');
    expect(reviewLinkLabel({ kind: 'in-progress', session: createReviewSession(TODAY, [state('a', 1, TODAY)], AT), answered: 0, total: 1 })).toBe('Review under way');
    expect(reviewLinkLabel({ kind: 'limit', reviewedToday: 5, due: 2 })).toBe('Done for today');
    expect(reviewLinkLabel({ kind: 'done', reviewedToday: 2 })).toBe('Done for today');
    expect(reviewLinkLabel({ kind: 'empty', learned: 3, nextDue: null })).toBe('Nothing due');
  });

  it('the limit message is calm and says more will come', () => {
    expect(reviewLimitMessage(5)).toBe('5 reviewed today. More will come round tomorrow.');
  });

  it('review time and finish lines', () => {
    expect(reviewTime(1)).toBe('About 1 minute');
    expect(reviewTime(5)).toBe('About 2 minutes');
    expect(reviewCompleteMessage({ accuracy: 100 })).toMatch(/further apart/);
    expect(reviewCompleteMessage({ accuracy: 60 })).toMatch(/Most/);
    expect(reviewCompleteMessage({ accuracy: 20 })).toMatch(/what review is for/);
    expect(reviewCompleteMessage({ accuracy: null })).toMatch(/another look/);
  });
});

describe('drills (Premium)', () => {
  const topics: Record<string, ('speech' | 'work' | 'money')[]> = { a: ['speech'], b: ['speech', 'work'], c: ['work'], d: ['money'], e: ['speech'] };
  const topicsOf = (id: string) => topics[id];
  const states = [
    state('a', 1, addDays(TODAY, 3), { missedCount: 2 }),
    state('b', 2, TODAY),
    state('c', 3, addDays(TODAY, -1)),
    state('d', 0, TODAY),
    state('e', 1, addDays(TODAY, 5)),
  ];

  it('"weakest first" takes learned proverbs, the least secure first, up to DRILL_SIZE', () => {
    expect(drillStates(states, { kind: 'weakest' }, TODAY, topicsOf).map((s) => s.proverbId)).toEqual(['a', 'e', 'b', 'c']);
    expect(drillStates(states, { kind: 'weakest' }, TODAY, topicsOf, 2)).toHaveLength(2);
    expect(DRILL_SIZE).toBe(5);
  });

  it('a topic drill takes that topic only, due first', () => {
    expect(drillStates(states, { kind: 'topic', topic: 'speech' }, TODAY, topicsOf).map((s) => s.proverbId)).toEqual(['b', 'a', 'e']);
    expect(drillStates(states, { kind: 'topic', topic: 'money' }, TODAY, topicsOf)).toEqual([]);
  });

  it('lists topics with learned proverbs, the most first', () => {
    expect(drillTopics(states, topicsOf)).toEqual([
      { topic: 'speech', count: 3 },
      { topic: 'work', count: 2 },
    ]);
    expect(drillTopics([], topicsOf)).toEqual([]);
  });
});
