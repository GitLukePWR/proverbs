import { describe, expect, it } from 'vitest';
import { buildLesson, buildReview } from '../content/lessons';
import { STUDY_IDS } from '../content/library';
import { toDateKey } from '../domain/dates';
import { attemptInput, grade, type ExerciseAnswer, type ExerciseItem, type Lesson } from '../domain/exercises';
import { derivedDailyXp, emptyHabitRecord, habitSummary, xpForAttempts, xpForLesson } from '../domain/habit';
import { EXERCISE_XP_PER_DAY, XP } from '../domain/progression';
import { dailyLessonRequest, lessonAttemptId } from '../domain/lessonRun';
import { createReviewSession, reviewAttemptId, reviewRequest } from '../domain/review';
import { createMemoryStore } from './kv';
import { createLearningStore } from './learningStore';

/*
 * The wiring between S5 lessons, S6 reviews and S7's XP: answers are
 * recorded in the learning record exactly as DailyLesson and ReviewSession
 * record them, and XP and the goal ring are derived from that record.
 */

const NOW = new Date(2026, 11, 7, 9, 0, 0);
const TODAY = toDateKey(NOW);

/** A right answer for any item (the first option for a scenario). */
const rightAnswer = (item: ExerciseItem): ExerciseAnswer => {
  switch (item.type) {
    case 'match':
      return Object.fromEntries(item.pairs.map((p) => [p.proverbId, p.proverbId]));
    case 'complete':
      return item.answer;
    case 'apply':
      return item.options[0]!.id;
    default:
      return item.answerId;
  }
};

/** A wrong answer where there is one (scenarios are never wrong). */
const wrongAnswer = (item: ExerciseItem): ExerciseAnswer => {
  switch (item.type) {
    case 'match':
      return {};
    case 'complete':
      return item.bank.find((w) => w !== item.answer) ?? '';
    case 'apply':
      return item.options[0]!.id;
    default:
      return item.options.find((o) => o.id !== item.answerId)!.id;
  }
};

function play(store: ReturnType<typeof createLearningStore>, lesson: Lesson, idFor: (lessonId: string, itemId: string) => string, answer = rightAnswer) {
  for (const item of lesson.items) {
    const result = grade(item, answer(item));
    store.record({ ...attemptInput(item, result, lesson.id), id: idFor(lesson.id, item.id) }, NOW);
  }
}

describe('lesson and review answers earn XP toward the goal ring', () => {
  const lesson = buildLesson(dailyLessonRequest(TODAY, 'prov-15-1'));
  const proverbs = ['prov-3-5-6', 'prov-4-23', 'prov-16-18', 'prov-1-7', 'prov-27-17'].map((proverbId) => ({ proverbId, box: 2 as const }));
  const session = createReviewSession(TODAY, proverbs, NOW.toISOString());
  const review = buildReview(reviewRequest(session));

  it('counts a full lesson and a five-proverb review in today’s XP and the ring', () => {
    expect(review.items).toHaveLength(5);
    const store = createLearningStore(createMemoryStore());
    play(store, lesson, lessonAttemptId);
    play(store, review, reviewAttemptId);
    const { attempts } = store.repository.getSnapshot();

    const lessonXp = xpForLesson(lesson.id, attempts);
    const reviewXp = xpForLesson(session.id, attempts);
    expect(lessonXp).toBe(lesson.items.length * XP.exercise);
    expect(reviewXp).toBe(5 * XP.exercise);

    const summary = habitSummary({
      record: emptyHabitRecord(),
      sources: { attempts, journal: [], scenarioProgress: [] },
      today: TODAY,
      maxFreezes: 1,
      goal: 'steady',
    });
    expect(summary.todayXp).toBe(lessonXp + reviewXp);
    expect(summary.goal).toMatchObject({ xp: lessonXp + reviewXp, target: 20, met: true });
    expect(summary.streak.streak).toBe(1);
  });

  it('counts missed answers at the lower rate, and each answer only once', () => {
    const store = createLearningStore(createMemoryStore());
    play(store, lesson, lessonAttemptId, wrongAnswer);
    play(store, lesson, lessonAttemptId); // a second pass records nothing new
    const { attempts } = store.repository.getSnapshot();
    expect(attempts).toHaveLength(lesson.items.length);
    const scenarios = lesson.items.filter((i) => i.type === 'apply').length;
    expect(xpForLesson(lesson.id, attempts)).toBe((lesson.items.length - scenarios) * XP.exerciseMissed + scenarios * XP.exercise);
  });

  it('the daily exercise cap leaves room for the longest lesson plus a full free review', () => {
    // Every daily lesson in the library, at the cap's worst case: all right, 2 XP each.
    const longest = Math.max(...STUDY_IDS.map((id) => buildLesson(dailyLessonRequest(TODAY, id)).items.length));
    expect(longest).toBeLessThanOrEqual(8);
    expect((longest + 5) * XP.exercise).toBeLessThanOrEqual(EXERCISE_XP_PER_DAY);

    const store = createLearningStore(createMemoryStore());
    play(store, lesson, lessonAttemptId);
    play(store, review, reviewAttemptId);
    const { attempts } = store.repository.getSnapshot();
    expect(derivedDailyXp({ attempts, scenarioProgress: [] })[TODAY]).toBe(xpForAttempts(attempts));
  });
});
