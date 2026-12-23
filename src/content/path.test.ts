import { describe, expect, it } from 'vitest';
import type { Attempt } from '../domain/learning';
import { attemptFor, grade } from '../domain/exercises';
import { dailyLessonRequest, lessonAttemptId } from '../domain/lessonRun';
import { isReviewId } from '../domain/review';
import { isPathLessonId, pathLessonSeedFor } from '../domain/path';
import { JOURNEYS } from './journeys';
import { getProverb, LIBRARY_EDITIONS, STUDY_IDS } from './library';
import { buildLesson } from './lessons';
import { LEARNING_PATH, pathLesson, pathLessonsInProgress, pathRoundStarted, pathRoundToOpen, THEME_UNITS } from './path';
import { TOPICS } from './topics';
import { wrongAnswer } from '../test/answers';

/** The date a study joins the daily rotation: the first edition large enough to include it. */
function joinsRotationOn(studyId: string): string | undefined {
  const index = STUDY_IDS.indexOf(studyId);
  return LIBRARY_EDITIONS.find((e) => e.size > index)?.from;
}

describe('journeys (5 → 12)', () => {
  it('has twelve journeys of five steps each', () => {
    expect(JOURNEYS).toHaveLength(12);
    for (const j of JOURNEYS) expect(j.steps, j.id).toHaveLength(5);
  });

  it('never uses a study in two journeys, so each is one stop on the path', () => {
    const ids = JOURNEYS.flatMap((j) => j.steps.map((s) => s.proverbId));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives each new journey its own theme, never a copy of an existing one', () => {
    const titles = JOURNEYS.map((j) => j.title.toLowerCase());
    expect(new Set(titles).size).toBe(titles.length);
    // At most two journeys share a topic, and those two have different studies (checked above).
    const perTopic = new Map<string, number>();
    for (const j of JOURNEYS) perTopic.set(j.topic, (perTopic.get(j.topic) ?? 0) + 1);
    for (const [topic, count] of perTopic) expect(count, topic).toBeLessThanOrEqual(2);
  });

  it('every step’s study joins the daily rotation by the date its journey ships', () => {
    // When each journey reaches users. A journey added later gets its own date
    // here, and its studies must be in an edition that starts on or before it.
    const ships: Record<string, string> = {
      'jr-words': '2026-12-01',
      'jr-anger': '2026-12-01',
      'jr-work': '2026-12-01',
      'jr-money': '2026-12-01',
      'jr-teachable': '2026-12-01',
      // S8: no earlier than the edition of 83 (2026-12-14), which several of their studies join.
      'jr-friendship': '2026-12-14',
      'jr-integrity': '2026-12-14',
      'jr-decisions': '2026-12-14',
      'jr-trust': '2026-12-14',
      'jr-justice': '2026-12-14',
      'jr-heart': '2026-12-14',
      'jr-peace': '2026-12-14',
    };
    for (const j of JOURNEYS) {
      expect(ships[j.id], `${j.id} needs a ship date`).toBeDefined();
      for (const s of j.steps) {
        const from = joinsRotationOn(s.proverbId);
        expect(from, `${j.id} → ${s.proverbId} is in no edition`).toBeDefined();
        expect(from! <= ships[j.id]!, `${j.id} → ${s.proverbId} joins the rotation on ${from}`).toBe(true);
      }
    }
    // The check has teeth: a study from the newest edition fails an earlier date.
    expect(joinsRotationOn('prov-31-30')! <= '2026-12-01').toBe(false);
    expect(LIBRARY_EDITIONS.some((e) => e.from === '2026-12-14')).toBe(true);
  });
});

describe('theme units', () => {
  it('have stable th- ids, known topics, distinct titles and valid steps', () => {
    const ids = THEME_UNITS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    const titles = [...JOURNEYS, ...THEME_UNITS].map((u) => u.title);
    expect(new Set(titles).size).toBe(titles.length);
    for (const t of THEME_UNITS) {
      expect(t.id).toMatch(/^th-[a-z-]+$/);
      expect(TOPICS.some((topic) => topic.id === t.topic)).toBe(true);
      expect(t.steps.length).toBeGreaterThanOrEqual(3);
      expect(t.summary.trim()).not.toBe('');
      const steps = t.steps.map((s) => s.proverbId);
      expect(new Set(steps).size).toBe(steps.length);
      for (const s of t.steps) {
        expect(STUDY_IDS).toContain(s.proverbId);
        expect(s.title.trim().length).toBeGreaterThan(0);
        expect(s.title.length).toBeLessThanOrEqual(48);
        expect(joinsRotationOn(s.proverbId)).toBeDefined();
      }
    }
  });

  it('every step is about its theme, apart from a few deliberate fits', () => {
    const mixed: Record<string, string[]> = {
      'th-character': ['prov-24-16'], // getting up again: tagged discipline, faith and emotions
    };
    for (const t of THEME_UNITS) {
      for (const s of t.steps) {
        if (!getProverb(s.proverbId)!.topics.includes(t.topic)) expect(mixed[t.id] ?? [], `${t.id} → ${s.proverbId}`).toContain(s.proverbId);
      }
    }
  });

  it('never repeat a journey’s study', () => {
    const inJourneys = new Set(JOURNEYS.flatMap((j) => j.steps.map((s) => s.proverbId)));
    for (const t of THEME_UNITS) for (const s of t.steps) expect(inJourneys.has(s.proverbId), `${t.id} → ${s.proverbId}`).toBe(false);
  });
});

describe('the Learn path', () => {
  it('holds every study in the library exactly once', () => {
    const ids = LEARNING_PATH.flatMap((u) => u.nodes.map((n) => n.proverbId));
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual([...STUDY_IDS].sort());
  });

  it('starts with the journeys in order, then the themes', () => {
    expect(LEARNING_PATH.map((u) => u.id)).toEqual([...JOURNEYS.map((j) => j.id), ...THEME_UNITS.map((t) => t.id)]);
    expect(LEARNING_PATH[0]!.id).toBe('jr-words');
  });

  it('places every study in a journey or a named theme, so no "More on…" unit is needed', () => {
    // When this fails after adding studies, add them to a theme in path.ts (or a new one).
    expect(LEARNING_PATH.filter((u) => u.id.startsWith('more-')).map((u) => u.id)).toEqual([]);
  });
});

describe('path lessons', () => {
  const proverbId = 'prov-15-1';

  it('are the same lesson for the same round, and differ by round', () => {
    const one = pathLesson(proverbId, 1);
    expect(pathLesson(proverbId, 1)).toEqual(one);
    expect(pathLesson(proverbId, 2).id).not.toBe(one.id);
    expect(isPathLessonId(one.id)).toBe(true);
  });

  it('never share an id (or so an attempt id) with a daily lesson or a review', () => {
    const daily = buildLesson(dailyLessonRequest('2026-12-08', proverbId));
    const path = pathLesson(proverbId, 1);
    expect(path.id).not.toBe(daily.id);
    expect(isReviewId(path.id)).toBe(false);
    expect(isPathLessonId(daily.id)).toBe(false);
    for (const item of path.items) {
      for (const d of daily.items) expect(lessonAttemptId(path.id, item.id)).not.toBe(lessonAttemptId(daily.id, d.id));
    }
  });

  it('resume an unfinished round, and start the next round once one is finished', () => {
    const lesson = pathLesson(proverbId, 1);
    const answer = (items: typeof lesson.items, at: number): Attempt[] =>
      items.map((item, i) => {
        return attemptFor(item, grade(item, wrongAnswer(item)), {
          id: lessonAttemptId(lesson.id, item.id),
          answeredAt: new Date(Date.UTC(2026, 11, 8, 9, at + i)).toISOString(),
          dateKey: '2026-12-08',
          lessonId: lesson.id,
        });
      });

    expect(pathRoundToOpen([], proverbId)).toBe(1);
    expect(pathLessonsInProgress([]).size).toBe(0);

    const half = answer(lesson.items.slice(0, 2), 0);
    expect(pathRoundToOpen(half, proverbId)).toBe(1);
    expect([...pathLessonsInProgress(half)]).toEqual([[proverbId, half[1]!.answeredAt]]);

    const all = answer(lesson.items, 0);
    expect(pathRoundToOpen(all, proverbId)).toBe(2);
    expect(pathLessonsInProgress(all).size).toBe(0);
  });

  it('judges a round by the difficulty it was started at (S10)', () => {
    for (const difficulty of [1, 3] as const) {
      const lesson = pathLesson(proverbId, 1, difficulty);
      expect(lesson.id).toBe(`lesson:${proverbId}:${difficulty}:deeper:path:${proverbId}:1`);
      const answer = (items: typeof lesson.items): Attempt[] =>
        items.map((item, i) => {
          return attemptFor(item, grade(item, wrongAnswer(item)), {
            id: lessonAttemptId(lesson.id, item.id),
            answeredAt: new Date(Date.UTC(2026, 11, 8, 9, i)).toISOString(),
            dateKey: '2026-12-08',
            lessonId: lesson.id,
          });
        });
      const half = answer(lesson.items.slice(0, 1));
      expect(pathRoundStarted(half, proverbId, 1)).toBe(true);
      expect(pathRoundToOpen(half, proverbId)).toBe(1);
      expect(pathLessonsInProgress(half).has(proverbId)).toBe(true);
      const all = answer(lesson.items);
      expect(pathRoundToOpen(all, proverbId)).toBe(2);
      expect(pathLessonsInProgress(all).size).toBe(0);
    }
    expect(pathRoundStarted([], proverbId, 1)).toBe(false);
  });

  it('carry on a round started before lessons asked why, exactly as it was, then move to the new kind', () => {
    const seed = `path:${proverbId}:1`;
    const first = buildLesson({ proverbId, seed, difficulty: 2 });
    expect(first.items[0]!.type).toBe('meaning');
    const answered = (items: typeof first.items): Attempt[] =>
      items.map((item, i) =>
        attemptFor(item, grade(item, wrongAnswer(item)), {
          id: lessonAttemptId(first.id, item.id),
          answeredAt: new Date(Date.UTC(2026, 11, 8, 9, i)).toISOString(),
          dateKey: '2026-12-08',
          lessonId: first.id,
        }),
      );
    const half = answered(first.items.slice(0, 2));
    expect(pathRoundToOpen(half, proverbId)).toBe(1);
    expect(pathLessonsInProgress(half).has(proverbId)).toBe(true);
    expect(pathLessonSeedFor(half, proverbId, 1)).toBe(seed);
    expect(pathLesson(proverbId, 1, 2, pathLessonSeedFor(half, proverbId, 1))).toEqual(first);

    const all = answered(first.items);
    expect(pathRoundToOpen(all, proverbId)).toBe(2);
    expect(pathLesson(proverbId, 2, 2, pathLessonSeedFor(all, proverbId, 2)).items[0]!.type).toBe('why');
  });
});
