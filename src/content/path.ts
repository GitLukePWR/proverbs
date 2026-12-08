import type { Attempt } from '../domain/learning';
import type { Lesson } from '../domain/exercises';
import { lessonProgress } from '../domain/lessonRun';
import { startedDifficulty } from '../domain/difficulty';
import type { Difficulty } from '../domain/exercises';
import { buildPath, latestPathRounds, pathLessonRequest, pathLessonSeed, PATH_LESSON_DIFFICULTY, type PathUnit, type ThemeUnit } from '../domain/path';
import { JOURNEYS } from './journeys';
import { buildLesson } from './lessons';
import { STUDIES } from './studies';
import { TOPICS } from './topics';

/**
 * Themes for the Learn path: the studies no journey covers, grouped so each
 * unit has one clear subject. Step titles are original Wize wording, in the
 * same style as journey steps.
 *
 * - Theme IDs are permanent (`th-…`). Never rename or reuse one.
 * - A study belongs to one unit on the path. If it is already in a journey,
 *   the path skips it here.
 * - New studies that are in no journey or theme still appear on the path, in
 *   a "More on …" unit for their first topic. Add them to a theme (or a new
 *   journey) when there are enough to make a good unit.
 */
export const THEME_UNITS: ThemeUnit[] = [
  {
    id: 'th-wisdom',
    title: 'Wisdom in everyday life',
    topic: 'wisdom',
    summary: 'Reading people and situations well, knowing when to answer, and who correction helps.',
    steps: [
      { proverbId: 'prov-20-5', title: 'Drawing out what lies deep' },
      { proverbId: 'prov-26-4-5', title: 'When to answer, and when not to' },
      { proverbId: 'prov-9-8', title: 'Who correction helps' },
    ],
  },
  {
    id: 'th-humility',
    title: 'Honour and humility',
    topic: 'humility',
    summary: 'Letting honour come from others, and holding tomorrow lightly.',
    steps: [
      { proverbId: 'prov-11-2', title: 'Pride comes before disgrace' },
      { proverbId: 'prov-27-2', title: 'Let someone else praise you' },
      { proverbId: 'prov-17-28', title: 'The wisdom of a quiet tongue' },
      { proverbId: 'prov-27-1', title: 'Don’t boast about tomorrow' },
    ],
  },
  {
    id: 'th-work',
    title: 'Tending your work',
    topic: 'work',
    summary: 'Doing the groundwork, minding what you are responsible for, and following through.',
    steps: [
      { proverbId: 'prov-14-23', title: 'Less talk, more work' },
      { proverbId: 'prov-24-27', title: 'Groundwork first' },
      { proverbId: 'prov-27-23-24', title: 'Keep an eye on what you tend' },
      { proverbId: 'prov-24-33-34', title: 'The cost of putting things off' },
    ],
  },
  {
    id: 'th-money',
    title: 'Rich in the right things',
    topic: 'money',
    summary: 'Fair gain, a simple life and open hands towards people in need.',
    steps: [
      { proverbId: 'prov-16-8', title: 'A little, gained fairly' },
      { proverbId: 'prov-15-16-17', title: 'A simple meal with love' },
      { proverbId: 'prov-28-6', title: 'Poor and honest' },
      { proverbId: 'prov-19-17', title: 'Kindness God takes personally' },
      { proverbId: 'prov-22-22-23', title: 'Never exploit the weak' },
    ],
  },
  {
    id: 'th-character',
    title: 'Character that lasts',
    topic: 'integrity',
    summary: 'Doing right over looking right, clear heads in power, and getting up again.',
    steps: [
      { proverbId: 'prov-21-3', title: 'Doing right over ritual' },
      { proverbId: 'prov-31-4-5', title: 'Clear heads for those in charge' },
      { proverbId: 'prov-24-16', title: 'Fall seven times, rise again' },
      { proverbId: 'prov-31-30', title: 'What deserves praise' },
    ],
  },
  {
    id: 'th-discipline',
    title: 'Self-control and discipline',
    topic: 'discipline',
    summary: 'A clear head, training that shapes a life, and the restraint that guidance brings.',
    steps: [
      { proverbId: 'prov-20-1', title: 'What drink does to judgement' },
      { proverbId: 'prov-22-6', title: 'Shaping the young' },
      { proverbId: 'prov-29-18', title: 'Living by what God has said' },
    ],
  },
];

/** The Learn path: the journeys, then the themes, every study exactly once. */
export const LEARNING_PATH: readonly PathUnit[] = buildPath({ journeys: JOURNEYS, themes: THEME_UNITS, studies: STUDIES, topics: TOPICS });

/** A path lesson: built from the stable request, so the same round (at the same difficulty) is always the same lesson. */
export function pathLesson(proverbId: string, round: number, difficulty: Difficulty = PATH_LESSON_DIFFICULTY): Lesson {
  return buildLesson(pathLessonRequest(proverbId, round, difficulty));
}

/** Whether a round has any recorded answer (at whatever difficulty it was started). */
export function pathRoundStarted(attempts: readonly Attempt[], proverbId: string, round: number): boolean {
  return startedDifficulty(attempts, proverbId, pathLessonSeed(proverbId, round)) !== null;
}

/** A round's lesson at the difficulty it was started at (standard if it hasn't been). */
function startedPathLesson(attempts: readonly Attempt[], proverbId: string, round: number): Lesson {
  return pathLesson(proverbId, round, startedDifficulty(attempts, proverbId, pathLessonSeed(proverbId, round)) ?? PATH_LESSON_DIFFICULTY);
}

/**
 * Proverbs whose latest path lesson is started but not finished, with when it
 * was last answered (for "Continue" and the suggested next lesson).
 */
export function pathLessonsInProgress(attempts: readonly Attempt[]): Map<string, string> {
  const open = new Map<string, string>();
  for (const [proverbId, { round, lastAnsweredAt }] of latestPathRounds(attempts)) {
    if (!STUDY_ID_SET.has(proverbId)) continue;
    if (!lessonProgress(startedPathLesson(attempts, proverbId, round), attempts).complete) open.set(proverbId, lastAnsweredAt);
  }
  return open;
}

/**
 * The round to open for a proverb: its latest round if that is unfinished,
 * the next round if it is finished ("Practise again"), or round 1.
 */
export function pathRoundToOpen(attempts: readonly Attempt[], proverbId: string): number {
  const latest = latestPathRounds(attempts).get(proverbId);
  if (!latest) return 1;
  return lessonProgress(startedPathLesson(attempts, proverbId, latest.round), attempts).complete ? latest.round + 1 : latest.round;
}

const STUDY_ID_SET = new Set(STUDIES.map((s) => s.id));
