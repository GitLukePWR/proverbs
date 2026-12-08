import { describe, expect, it } from 'vitest';
import { lessonLibrary, PLACEMENT_PROVERBS, placementLesson } from '../content/lessons';
import { listProverbs } from '../content/library';
import { TOPICS } from '../content/topics';
import {
  adaptiveLevel,
  adaptiveReplay,
  replayInput,
  sanitizeLevelCheckpoint,
  buildPlacementFrom,
  chooseDifficulty,
  DEFAULT_DIFFICULTY,
  difficultyForLesson,
  DOWN_WINDOW,
  FAMILIARITIES,
  FAMILIARITY_START,
  GOAL_TOPICS,
  gradedLessonAnswers,
  isDifficulty,
  isFamiliarity,
  isLearningGoal,
  LEARNING_GOALS,
  lessonDifficulty,
  LEVEL_FOR_STANDARD,
  placementResult,
  startedDifficulty,
  startingPoint,
  UP_WINDOW,
  type GradedAnswer,
} from './difficulty';
import { buildLessonFrom, DIFFICULTIES, grade, lessonIdFor, type Difficulty } from './exercises';
import { normaliseAttempts, type Attempt } from './learning';
import { dailyLessonRequest, dailyLessonSeed } from './lessonRun';

const at = (d: Difficulty, results: string): GradedAnswer[] => [...results].map((c) => ({ difficulty: d, correct: c === '1' }));
const base = { placement: null, familiarity: null, level: 1 } as const;

function attempt(id: string, lessonId: string | undefined, correct: boolean | null, answeredAt = '2026-12-01T09:00:00.000Z'): Attempt {
  return { id, proverbId: 'prov-15-1', kind: 'meaning', correct, answeredAt, dateKey: answeredAt.slice(0, 10), ...(lessonId ? { lessonId } : {}) };
}

describe('guards', () => {
  it('recognises goals, familiarity and difficulties, and nothing else', () => {
    for (const g of LEARNING_GOALS) expect(isLearningGoal(g)).toBe(true);
    for (const f of FAMILIARITIES) expect(isFamiliarity(f)).toBe(true);
    for (const d of DIFFICULTIES) expect(isDifficulty(d)).toBe(true);
    for (const bad of [null, undefined, '', 'well ', 0, 4, '2', 2.5, {}]) {
      expect(isLearningGoal(bad)).toBe(false);
      expect(isFamiliarity(bad)).toBe(false);
      expect(isDifficulty(bad)).toBe(false);
    }
  });

  it('suggests only real topics for each goal', () => {
    const ids = TOPICS.map((t) => t.id);
    for (const g of LEARNING_GOALS) for (const t of GOAL_TOPICS[g]) expect(ids).toContain(t);
  });
});

describe('cold start', () => {
  it('starts at standard when nothing is known', () => {
    expect(DEFAULT_DIFFICULTY).toBe(2);
    expect(chooseDifficulty({ ...base, answers: [] })).toBe(2);
    expect(startingPoint({ level: 30 })).toBe(2);
  });

  it('starts from familiarity: new is gentle, some is standard, well is stretching', () => {
    expect(FAMILIARITY_START).toEqual({ new: 1, some: 2, well: 3 });
    for (const f of FAMILIARITIES) expect(chooseDifficulty({ ...base, familiarity: f, answers: [] })).toBe(FAMILIARITY_START[f]);
  });

  it('lets the placement win over familiarity', () => {
    expect(chooseDifficulty({ ...base, familiarity: 'well', placement: 1, answers: [] })).toBe(1);
    expect(chooseDifficulty({ ...base, familiarity: 'new', placement: 3, answers: [] })).toBe(3);
  });

  it('raises a "new" learner to standard once their level shows weeks of practice, but never overrides a placement', () => {
    expect(startingPoint({ familiarity: 'new', level: LEVEL_FOR_STANDARD - 1 })).toBe(1);
    expect(startingPoint({ familiarity: 'new', level: LEVEL_FOR_STANDARD })).toBe(2);
    expect(startingPoint({ familiarity: 'well', level: LEVEL_FOR_STANDARD })).toBe(3);
    expect(startingPoint({ placement: 1, familiarity: 'new', level: 40 })).toBe(1);
  });

  it('ignores invalid stored values', () => {
    expect(startingPoint({ placement: 7 as Difficulty, familiarity: 'expert' as 'new', level: 1 })).toBe(2);
  });
});

describe('hysteresis', () => {
  it('moves up only after a sustained run of strong answers', () => {
    expect(adaptiveLevel({ ...base, answers: at(2, '111111111') })).toBe(2); // 9 answers: not yet enough
    expect(adaptiveLevel({ ...base, answers: at(2, '1111111111') })).toBe(3); // 10 of 10
    expect(adaptiveLevel({ ...base, answers: at(2, '1111111110') })).toBe(3); // 9 of 10
    expect(adaptiveLevel({ ...base, answers: at(2, '1111111100') })).toBe(2); // 8 of 10
  });

  it('moves down only after a sustained run of struggle', () => {
    expect(adaptiveLevel({ ...base, answers: at(2, '0000000') })).toBe(2); // 7 answers: not yet enough
    expect(adaptiveLevel({ ...base, answers: at(2, '00000000') })).toBe(1); // 0 of 8
    expect(adaptiveLevel({ ...base, answers: at(2, '11110000') })).toBe(1); // 4 of 8, 50%
    expect(adaptiveLevel({ ...base, answers: at(2, '11111000') })).toBe(2); // 5 of 8
  });

  it('stays put in the band between the two thresholds, however long it lasts', () => {
    // 70% for 60 answers: neither sustained strength nor struggle.
    const steady = Array.from({ length: 6 }, () => at(2, '1101101101')).flat();
    expect(adaptiveLevel({ ...base, answers: steady })).toBe(2);
    expect(adaptiveLevel({ ...base, placement: 3, answers: at(3, '1101101101'.repeat(6)) })).toBe(3);
    expect(adaptiveLevel({ ...base, placement: 1, answers: at(1, '1101101101'.repeat(6)) })).toBe(1);
  });

  it('needs fresh evidence after a move, so one run never moves two levels', () => {
    // 15 right at level 1: up to 2 after 10, then only 5 more at 2.
    expect(adaptiveLevel({ ...base, placement: 1, answers: at(1, '1'.repeat(15)) })).toBe(2);
    // Strong answers given at an easier level never count toward moving up from a harder one.
    expect(adaptiveLevel({ ...base, placement: 1, answers: at(1, '1'.repeat(40)) })).toBe(2);
    // The same run at the new level does.
    expect(adaptiveLevel({ ...base, placement: 1, answers: [...at(1, '1'.repeat(10)), ...at(2, '1'.repeat(10))] })).toBe(3);
  });

  it('does not flap after a move: a middling lesson after moving up keeps the new level', () => {
    const answers = [...at(2, '1111111111'), ...at(3, '10110101')]; // up, then 5 of 8 at the harder level
    expect(adaptiveLevel({ ...base, answers })).toBe(3);
    const struggling = [...at(2, '1111111111'), ...at(3, '10010010')]; // up, then 3 of 8
    expect(adaptiveLevel({ ...base, answers: struggling })).toBe(2);
  });

  it('counts harder answers toward moving up and easier ones toward moving down', () => {
    // At 2: strong answers at 3 show 2 is comfortable.
    expect(adaptiveLevel({ ...base, answers: at(3, '1111111111') })).toBe(3);
    // At 2: struggle at 3 is no reason to drop below 2.
    expect(adaptiveLevel({ ...base, answers: at(3, '00000000') })).toBe(2);
    // At 2: struggle at 1 is.
    expect(adaptiveLevel({ ...base, answers: at(1, '00000000') })).toBe(1);
    // At 2: strong answers at 1 are no reason to move up.
    expect(adaptiveLevel({ ...base, answers: at(1, '1111111111') })).toBe(2);
  });

  it('stays within 1 to 3 at the edges', () => {
    expect(adaptiveLevel({ ...base, placement: 3, answers: at(3, '1'.repeat(50)) })).toBe(3);
    expect(adaptiveLevel({ ...base, placement: 1, answers: at(1, '0'.repeat(50)) })).toBe(1);
  });

  it('judges by the most recent answers in the window', () => {
    // An early slump followed by ten strong answers moves up.
    expect(adaptiveLevel({ ...base, answers: at(2, '0101011' + '1111111111') })).toBe(3);
    expect(UP_WINDOW).toBe(10);
    expect(DOWN_WINDOW).toBe(8);
  });
});

describe('per-proverb mastery', () => {
  const known = { box: 5, correctCount: 6, missedCount: 1 };
  const shaky = { box: 1, correctCount: 1, missedCount: 3 };
  const fresh = { box: 0, correctCount: 0, missedCount: 0 };

  it('stretches a well-known proverb one step, and eases one that keeps being missed', () => {
    expect(chooseDifficulty({ ...base, answers: [], proverb: known })).toBe(3);
    expect(chooseDifficulty({ ...base, answers: [], proverb: shaky })).toBe(1);
    expect(chooseDifficulty({ ...base, answers: [], proverb: fresh })).toBe(2);
    expect(chooseDifficulty({ ...base, answers: [], proverb: null })).toBe(2);
  });

  it('never leaves 1 to 3', () => {
    expect(chooseDifficulty({ ...base, placement: 3, answers: [], proverb: known })).toBe(3);
    expect(chooseDifficulty({ ...base, placement: 1, answers: [], proverb: shaky })).toBe(1);
  });

  it('needs more than one miss before easing', () => {
    expect(chooseDifficulty({ ...base, answers: [], proverb: { box: 1, correctCount: 0, missedCount: 1 } })).toBe(2);
  });

  it('always returns 1, 2 or 3 for any mix of inputs', () => {
    for (const placement of [null, 1, 2, 3] as const)
      for (const familiarity of [null, ...FAMILIARITIES])
        for (const level of [1, 5, 20])
          for (const proverb of [null, known, shaky, fresh]) {
            const d = chooseDifficulty({ placement, familiarity, level, answers: at(2, '1011'), proverb });
            expect(DIFFICULTIES).toContain(d);
          }
  });
});

describe('reading answers from the record', () => {
  it('reads the difficulty from lesson ids only', () => {
    expect(lessonDifficulty(lessonIdFor('prov-15-1', 3, 'daily:2026-12-01'))).toBe(3);
    expect(lessonDifficulty('lesson:prov-15-1:1:42')).toBe(1);
    expect(lessonDifficulty('review:2026-12-01:abc')).toBeNull();
    expect(lessonDifficulty('lesson:prov-15-1:9:42')).toBeNull();
    expect(lessonDifficulty(undefined)).toBeNull();
  });

  it('keeps graded lesson answers in order, leaving out judgement calls, reviews and loose answers', () => {
    const attempts = [
      attempt('a', 'lesson:p:1:s', true),
      attempt('b', 'lesson:p:1:s', null),
      attempt('c', 'review:2026-12-01:x', false),
      attempt('d', undefined, false),
      attempt('e', 'lesson:p:3:s', false),
    ];
    expect(gradedLessonAnswers(attempts)).toEqual([
      { difficulty: 1, correct: true, at: '2026-12-01T09:00:00.000Z' },
      { difficulty: 3, correct: false, at: '2026-12-01T09:00:00.000Z' },
    ]);
  });

  it('only counts answers from when the starting level was set', () => {
    const attempts = [attempt('a', 'lesson:p:2:s1', false, '2026-12-01T09:00:00.000Z'), attempt('b', 'lesson:p:2:s3', true, '2026-12-03T09:00:00.000Z')];
    expect(gradedLessonAnswers(attempts, '2026-12-02T00:00:00.000Z')).toEqual([{ difficulty: 2, correct: true, at: '2026-12-03T09:00:00.000Z' }]);
  });
});

describe('a started lesson keeps its difficulty', () => {
  const seed = dailyLessonSeed('2026-12-01');
  const idAt = (d: Difficulty) => lessonIdFor('prov-15-1', d, seed);

  it('is null until the lesson has an answer, then the difficulty it was started at', () => {
    expect(startedDifficulty([], 'prov-15-1', seed)).toBeNull();
    expect(startedDifficulty([attempt('x', idAt(3), true)], 'prov-15-1', seed)).toBe(3);
    // Another day's or another proverb's lesson doesn't count.
    expect(startedDifficulty([attempt('x', lessonIdFor('prov-15-1', 3, 'daily:2026-12-02'), true)], 'prov-15-1', seed)).toBeNull();
    expect(startedDifficulty([attempt('x', lessonIdFor('prov-1-7', 3, seed), true)], 'prov-15-1', seed)).toBeNull();
  });

  it('prefers the difficulty with most answers if two exist', () => {
    const attempts = [attempt('a', idAt(2), true), attempt('b', idAt(2), true), attempt('c', idAt(3), true)];
    expect(startedDifficulty(attempts, 'prov-15-1', seed)).toBe(2);
  });

  it('wins over a fresh choice, so a level change mid-day never moves a lesson under the learner', () => {
    const started = [attempt('a', idAt(1), true)];
    expect(difficultyForLesson({ level: 3, attempts: started, mastery: {}, proverbId: 'prov-15-1', seed })).toBe(1);
    expect(difficultyForLesson({ level: 3, attempts: [], mastery: {}, proverbId: 'prov-15-1', seed })).toBe(3);
    // Not started: the proverb's mastery still nudges it.
    expect(difficultyForLesson({ level: 2, attempts: [], mastery: { 'prov-15-1': { box: 5, correctCount: 5, missedCount: 0 } }, proverbId: 'prov-15-1', seed })).toBe(3);
  });

  it('builds the day’s lesson whose id the answers were recorded under', () => {
    for (const d of DIFFICULTIES) {
      const lesson = buildLessonFrom(lessonLibrary(), dailyLessonRequest('2026-12-01', 'prov-15-1', d));
      expect(lesson.id).toBe(idAt(d));
      expect(lesson.difficulty).toBe(d);
    }
  });
});

describe('placement', () => {
  it('scores by how many of the three were right', () => {
    expect(placementResult([true, true, true])).toBe(3);
    expect(placementResult([true, true, true], 'some')).toBe(3);
    expect(placementResult([true, true, true], 'well')).toBe(3);
    expect(placementResult([true, true, false])).toBe(2);
    expect(placementResult([false, true, true])).toBe(2);
    expect(placementResult([true, false, false])).toBe(1);
    expect(placementResult([false, false, true])).toBe(1);
    expect(placementResult([])).toBe(1);
    expect(placementResult([null, null, null])).toBe(1);
  });

  it('asks three gradeable items at rising difficulty, always the same', () => {
    const lesson = placementLesson();
    expect(lesson.items.map((i) => i.id)).toEqual([`meaning:${PLACEMENT_PROVERBS[0]}`, `complete:${PLACEMENT_PROVERBS[1]}`, `meaning-reverse:${PLACEMENT_PROVERBS[2]}`]);
    expect(buildPlacementFrom(lessonLibrary(), PLACEMENT_PROVERBS)).toEqual(lesson);
    for (const item of lesson.items) expect(item.type).not.toBe('apply');
    // The first question has 3 options (gentle), the last 4 (stretching).
    const [first, , last] = lesson.items;
    expect(first?.type === 'meaning' && first.options.length).toBe(3);
    expect(last?.type === 'meaning' && last.options.length).toBe(4);
  });

  it('grades right answers as right', () => {
    const outcomes = placementLesson().items.map((item) => {
      if (item.type === 'complete') return grade(item, item.answer).correct;
      if (item.type === 'meaning') return grade(item, item.answerId).correct;
      throw new Error('unexpected item');
    });
    expect(outcomes).toEqual([true, true, true]);
    expect(placementResult(outcomes)).toBe(3);
  });

  it('uses proverbs that exist in the library', () => {
    const ids = listProverbs().map((p) => p.id);
    for (const id of PLACEMENT_PROVERBS) expect(ids).toContain(id);
  });
});

describe('placement: someone new to Proverbs', () => {
  it('is never placed above Standard, however the three go', () => {
    expect(placementResult([true, true, true], 'new')).toBe(2);
    expect(placementResult([true, true, false], 'new')).toBe(2);
    expect(placementResult([true, false, false], 'new')).toBe(1);
  });

  it('asks a less famous proverb last, so three right says something', () => {
    expect(PLACEMENT_PROVERBS[2]).not.toBe('prov-27-17');
    expect(PLACEMENT_PROVERBS).not.toContain('prov-27-17');
  });
});

describe('the level checkpoint', () => {
  const prefs = { startingDifficulty: null, familiarity: null, startingDifficultySetAt: null, levelCheckpoint: null };
  const lessonAt = (n: number, d: Difficulty, correct: boolean, day: number) =>
    attempt(`a${n}`, `lesson:prov-15-1:${d}:daily:2026-11-${String(day).padStart(2, '0')}`, correct, `2026-11-${String(day).padStart(2, '0')}T09:${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}.000Z`);

  it('says when the level moved: the time of the answer that moved it', () => {
    const answers = [...at(2, '111111111'), { difficulty: 2 as Difficulty, correct: true, at: '2026-11-02T09:00:00.000Z' }];
    expect(adaptiveReplay({ ...base, answers })).toEqual({ level: 3, movedAt: '2026-11-02T09:00:00.000Z' });
    expect(adaptiveReplay({ ...base, answers: at(2, '1101') })).toEqual({ level: 2, movedAt: null });
  });

  it('keeps the level when old attempts are trimmed away', () => {
    // Ten strong answers on 1 Nov move the level to Stretching; then weeks of middling answers at 3.
    const strong = Array.from({ length: 10 }, (_, i) => lessonAt(i, 2, true, 1));
    const middling = Array.from({ length: 40 }, (_, i) => lessonAt(100 + i, 3, i % 10 < 7, 2 + Math.floor(i / 8)));
    const full = [...strong, ...middling];
    const before = adaptiveReplay(replayInput(prefs, full, 1));
    expect(before.level).toBe(3);

    // Without a checkpoint, trimming the strong run replays from Standard.
    const trimmed = normaliseAttempts(full, middling.length);
    expect(adaptiveLevel(replayInput(prefs, trimmed, 1))).toBe(2);

    // With the checkpoint saved when it moved, the level is kept.
    const saved = { ...prefs, levelCheckpoint: { level: before.level, at: strong[9]!.answeredAt } };
    expect(adaptiveReplay(replayInput(saved, full, 1))).toEqual({ level: 3, movedAt: null });
    expect(adaptiveLevel(replayInput(saved, trimmed, 1))).toBe(3);
  });

  it('gives way to a level set after it (placement or Settings)', () => {
    const checkpoint = { level: 3 as Difficulty, at: '2026-11-01T09:00:00.000Z' };
    expect(adaptiveLevel(replayInput({ ...prefs, levelCheckpoint: checkpoint }, [], 1))).toBe(3);
    expect(adaptiveLevel(replayInput({ ...prefs, levelCheckpoint: checkpoint, startingDifficulty: 1, startingDifficultySetAt: '2026-11-05T00:00:00.000Z' }, [], 1))).toBe(1);
  });

  it('is sanitised', () => {
    expect(sanitizeLevelCheckpoint({ level: 2, at: '2026-11-01T09:00:00.000Z' })).toEqual({ level: 2, at: '2026-11-01T09:00:00.000Z' });
    for (const bad of [null, 'x', { level: 4, at: '2026-11-01T09:00:00.000Z' }, { level: 2, at: 'soon' }, { level: 2 }]) expect(sanitizeLevelCheckpoint(bad)).toBeNull();
  });
});

describe('after a manual level change', () => {
  it('skips answers from lessons started before it, even when answered after', () => {
    const since = '2026-12-05T12:00:00.000Z';
    const attempts = [
      attempt('a', 'lesson:p:1:old', true, '2026-12-05T11:00:00.000Z'), // started before the change
      attempt('b', 'lesson:p:1:old', false, '2026-12-05T13:00:00.000Z'), // …finished after it
      attempt('c', 'lesson:p:3:new', true, '2026-12-05T14:00:00.000Z'),
    ];
    expect(gradedLessonAnswers(attempts, since)).toEqual([{ difficulty: 3, correct: true, at: '2026-12-05T14:00:00.000Z' }]);
  });
});
