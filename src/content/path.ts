import type { Attempt } from '../domain/learning';
import type { Lesson } from '../domain/exercises';
import { lessonProgress } from '../domain/lessonRun';
import { startedDifficulty } from '../domain/difficulty';
import type { Difficulty } from '../domain/exercises';
import { buildPath, latestPathRounds, pathLessonRequest, pathLessonSeedFor, PATH_LESSON_DIFFICULTY, type PathUnit, type ThemeUnit } from '../domain/path';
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
      { proverbId: 'prov-2-6', title: 'Wisdom is a gift to ask for' },
      { proverbId: 'prov-8-11', title: 'Worth more than jewels' },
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
      { proverbId: 'prov-12-11', title: 'Tend your own field' },
      { proverbId: 'prov-18-9', title: 'Half-hearted work does harm' },
      { proverbId: 'prov-24-3-4', title: 'What builds a home' },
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
      { proverbId: 'prov-3-9-10', title: 'Giving from the top' },
      { proverbId: 'prov-28-20', title: 'No hurry to be rich' },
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
      { proverbId: 'prov-13-24', title: 'Guidance as a form of love' },
      { proverbId: 'prov-26-11', title: 'Breaking the cycle' },
    ],
  },
  {
    id: 'th-foresight',
    title: 'Looking before you leap',
    topic: 'decisions',
    summary: 'Saying no to the wrong crowd, checking claims, seeing trouble coming and staying out of quarrels.',
    steps: [
      { proverbId: 'prov-1-10', title: 'When friends pull the wrong way' },
      { proverbId: 'prov-14-15', title: 'Check before you believe' },
      { proverbId: 'prov-22-3', title: 'See it coming' },
      { proverbId: 'prov-4-25-27', title: 'Eyes on the road ahead' },
      { proverbId: 'prov-26-17', title: 'A quarrel that isn’t yours' },
    ],
  },
  {
    id: 'th-fairness',
    title: 'Fair to everyone',
    topic: 'justice',
    summary: 'What God hates, verdicts that bend, and people who cannot defend themselves.',
    steps: [
      { proverbId: 'prov-6-16-19', title: 'Seven things God hates' },
      { proverbId: 'prov-17-15', title: 'Verdicts that bend' },
      { proverbId: 'prov-23-10-11', title: 'The vulnerable have a defender' },
      { proverbId: 'prov-21-13', title: 'Ears open to the poor' },
    ],
  },
  {
    id: 'th-honesty',
    title: 'Truth inside and out',
    topic: 'integrity',
    summary: 'Living the truth, answering honestly, and motives that God sees.',
    steps: [
      { proverbId: 'prov-12-22', title: 'Doing the truth' },
      { proverbId: 'prov-24-26', title: 'An honest answer' },
      { proverbId: 'prov-16-2', title: 'Motives under the surface' },
      { proverbId: 'prov-5-21', title: 'Nothing is out of sight' },
    ],
  },
  {
    id: 'th-steady',
    title: 'Steady under pressure',
    topic: 'emotions',
    summary: 'Where to run when afraid, facing the future calmly, and stepping back from a fight.',
    steps: [
      { proverbId: 'prov-18-10', title: 'A safe place to run' },
      { proverbId: 'prov-31-25-26', title: 'Facing the future calmly' },
      { proverbId: 'prov-30-32-33', title: 'Stop pressing the anger' },
    ],
  },
];

/** The Learn path: the journeys, then the themes, every study exactly once. */
export const LEARNING_PATH: readonly PathUnit[] = buildPath({ journeys: JOURNEYS, themes: THEME_UNITS, studies: STUDIES, topics: TOPICS });

/** A path lesson: built from the stable request, so the same round (at the same difficulty) is always the same lesson. */
export function pathLesson(proverbId: string, round: number, difficulty: Difficulty = PATH_LESSON_DIFFICULTY, seed?: string): Lesson {
  return buildLesson(pathLessonRequest(proverbId, round, difficulty, seed));
}

/** Whether a round has any recorded answer (at whatever difficulty it was started). */
export function pathRoundStarted(attempts: readonly Attempt[], proverbId: string, round: number): boolean {
  return startedDifficulty(attempts, proverbId, pathLessonSeedFor(attempts, proverbId, round)) !== null;
}

/** A round's lesson at the difficulty it was started at (standard if it hasn't been). */
function startedPathLesson(attempts: readonly Attempt[], proverbId: string, round: number): Lesson {
  const seed = pathLessonSeedFor(attempts, proverbId, round);
  return pathLesson(proverbId, round, startedDifficulty(attempts, proverbId, seed) ?? PATH_LESSON_DIFFICULTY, seed);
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
