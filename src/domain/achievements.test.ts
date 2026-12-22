import { describe, expect, it } from 'vitest';
import {
  ACHIEVEMENT_IDS,
  ACHIEVEMENTS,
  type AchievementFacts,
  type AchievementSources,
  achievementFacts,
  achievementToast,
  completedLessons,
  evaluateAchievements,
  followingInSet,
  groupAchievements,
  nextAchievement,
  unseenAchievements,
} from './achievements';
import { addDays } from './dates';
import type { Journey } from './journeys';
import type { Attempt, MasteryState } from './learning';
import { createReviewSession, type ReviewSession } from './review';
import type { JournalEntry, ScenarioProgress, TopicId } from './types';

const TODAY = '2026-12-08';

const attempt = (id: string, lessonId: string | undefined, correct: boolean | null = true, proverbId = 'p1'): Attempt => ({
  id,
  proverbId,
  kind: 'meaning',
  correct,
  answeredAt: '2026-12-08T09:00:00.000Z',
  dateKey: TODAY,
  lessonId,
});

const mastered = (proverbId: string): MasteryState => ({
  proverbId,
  box: 6,
  due: '2027-02-01',
  lastPractisedOn: TODAY,
  correctCount: 6,
  missedCount: 0,
  updatedAt: '2026-12-08T09:00:00.000Z',
});

function entry(id: string, proverbId: string, reflect = 'kept my voice low'): JournalEntry {
  return {
    id,
    proverbId,
    proverbReference: 'Proverbs 1:1',
    snapshot: { text: 't', translationId: 'web', prompts: { understand: 'u', reflect: 'r', act: 'a' } },
    dailyDate: null,
    writtenOn: TODAY,
    createdAt: '2026-12-08T09:00:00.000Z',
    updatedAt: '2026-12-08T09:00:00.000Z',
    answers: { understand: '', reflect, act: '' },
    notes: '',
  };
}

const scenario = (scenarioId: string, completed = true): ScenarioProgress => ({
  scenarioId,
  proverbId: 'p1',
  selectedOptionId: 'a',
  viewedOptionIds: ['a'],
  completed,
  completedOn: TODAY,
  completedAt: '2026-12-08T09:00:00.000Z',
  updatedAt: '2026-12-08T09:00:00.000Z',
  journalPrompted: false,
});

const journey: Journey = {
  id: 'jr-test',
  title: 'Test',
  topic: 'speech',
  summary: '',
  outcome: '',
  steps: [
    { proverbId: 'p1', title: 'One' },
    { proverbId: 'p2', title: 'Two' },
  ],
};

const SCENARIO_TOPICS: Record<string, TopicId[]> = { s1: ['speech', 'work'], s2: ['money'], s3: ['work'] };

function sources(over: Partial<AchievementSources> = {}): AchievementSources {
  return {
    attempts: [],
    mastery: {},
    journal: [],
    entryXp: {},
    scenarioProgress: [],
    practiceDays: [],
    coveredDays: [],
    reflectionDays: [],
    exerciseDays: [],
    reviewSession: null,
    journeys: [journey],
    scenarioTopics: (id) => SCENARIO_TOPICS[id],
    scenarioThemes: ['speech', 'work', 'money'],
    proverbTopics: (id) => (id === 'p1' ? ['speech'] : id === 'p2' ? ['work', 'money'] : undefined),
    topics: ['speech', 'work', 'money'],
    lessonSize: (id) => (id.startsWith('lesson:p1:') ? 3 : null),
    today: TODAY,
    ...over,
  };
}

const earned = (over: Partial<AchievementSources>, seen = {}) =>
  evaluateAchievements(achievementFacts(sources(over)), seen)
    .filter((a) => a.earned)
    .map((a) => a.id);

describe('the achievements', () => {
  it('have unique ids, in the order they are listed, with calm copy', () => {
    expect(ACHIEVEMENTS.map((a) => a.id)).toEqual([...ACHIEVEMENT_IDS]);
    for (const a of ACHIEVEMENTS) {
      expect(a.title.length).toBeGreaterThan(0);
      expect(`${a.title} ${a.description} ${a.hint}`).not.toMatch(/!|lost|fail|behind|rank|leader|beat/i);
    }
  });

  it('none is reached with no data', () => {
    expect(earned({})).toEqual([]);
    const facts = achievementFacts(sources());
    expect(facts).toEqual({
      lessonsCompleted: 0,
      reflections: 0,
      scenariosCompleted: 0,
      reviewsCompleted: 0,
      longestRun: 0,
      fullWeeks: 0,
      journeysCompleted: 0,
      themesExplored: 0,
      themesAvailable: 3,
      practised: 0,
      strong: 0,
      mastered: 0,
      topicsPractised: 0,
      topicsAvailable: 3,
      practiceDays: 0,
      reflectionDays: 0,
      wholeDays: 0,
      planDays: 0,
      longestAway: 0,
      longestReturn: 0,
      monthsPractised: 0,
      scenariosAllOpened: 0,
      masteredAfterMiss: 0,
    });
  });
});

describe('first lesson', () => {
  it('needs every item of a lesson answered', () => {
    const lessonId = 'lesson:p1:2:daily:2026-12-08';
    const two = [attempt(`${lessonId}#a`, lessonId), attempt(`${lessonId}#b`, lessonId, false)];
    expect(earned({ attempts: two })).not.toContain('first-lesson');
    expect(earned({ attempts: [...two, attempt(`${lessonId}#c`, lessonId, null)] })).toContain('first-lesson');
  });

  it('never counts reviews, loose exercises or lessons whose size is unknown', () => {
    const review = 'review:2026-12-08:abc';
    expect(
      completedLessons(
        [attempt('1', review), attempt('2', review), attempt('3', review), attempt('4', undefined), attempt('x#1', 'lesson:gone:2:s'), attempt('x#2', 'lesson:gone:2:s'), attempt('x#3', 'lesson:gone:2:s')],
        (id) => (id.startsWith('lesson:p1:') ? 3 : null),
      ),
    ).toBe(0);
  });

  it('counts the same answer twice only once', () => {
    const lessonId = 'lesson:p1:2:s';
    const same = attempt(`${lessonId}#a`, lessonId);
    expect(completedLessons([same, same, same], () => 3)).toBe(0);
  });
});

describe('first reflection', () => {
  it('needs an entry with something written', () => {
    expect(earned({ journal: [entry('e1', 'p1', '')] })).not.toContain('first-reflection');
    expect(earned({ journal: [entry('e1', 'p1')] })).toContain('first-reflection');
  });

  it('stays reached after the entry is deleted, through the habit ledger’s credit', () => {
    expect(earned({ journal: [], entryXp: { e1: 5 } })).toContain('first-reflection');
    expect(earned({ journal: [], entryXp: { e1: 0 } })).not.toContain('first-reflection');
  });
});

describe('Wisdom in Action', () => {
  it('first scenario needs one completed', () => {
    expect(earned({ scenarioProgress: [scenario('s1', false)] })).not.toContain('first-scenario');
    expect(earned({ scenarioProgress: [scenario('s1')] })).toContain('first-scenario');
  });

  it('every theme needs a completed scenario in each theme the library covers', () => {
    const some = evaluateAchievements(achievementFacts(sources({ scenarioProgress: [scenario('s1'), scenario('s3')] })));
    const theme = some.find((a) => a.id === 'every-theme')!;
    expect(theme.earned).toBe(false);
    expect(theme.progress).toEqual({ current: 2, target: 3 });
    expect(earned({ scenarioProgress: [scenario('s1'), scenario('s2')] })).toContain('every-theme');
  });

  it('ignores scenarios no longer in the library', () => {
    expect(achievementFacts(sources({ scenarioProgress: [scenario('gone')] })).themesExplored).toBe(0);
  });
});

describe('first review', () => {
  const session: ReviewSession = {
    id: 'review:2026-12-08:abc',
    date: TODAY,
    startedAt: '2026-12-08T09:00:00.000Z',
    proverbs: [
      { proverbId: 'p1', box: 1 },
      { proverbId: 'p2', box: 2 },
    ],
  };

  it('counts an older session that a newer one replaced, once every proverb in it was answered', () => {
    const old = createReviewSession('2026-12-05', [{ proverbId: 'p3', box: 1 }, { proverbId: 'p4', box: 2 }], '2026-12-05T09:00:00.000Z');
    const at = (n: number) => `2026-12-05T09:0${n}:00.000Z`;
    const answer = (proverbId: string, n: number, correct: boolean | null = true): Attempt => ({ ...attempt(`${old.id}#${proverbId}`, old.id, correct, proverbId), answeredAt: at(n), dateKey: '2026-12-05' });
    // The current session is a newer one, not yet started.
    const current = createReviewSession(TODAY, [{ proverbId: 'p1', box: 1 }], '2026-12-08T09:00:00.000Z');
    expect(earned({ reviewSession: current, attempts: [answer('p3', 1)] })).not.toContain('first-review');
    expect(earned({ reviewSession: current, attempts: [answer('p3', 1), answer('p4', 2, false)] })).toContain('first-review');
    expect(earned({ reviewSession: null, attempts: [answer('p3', 1), answer('p4', 2)] })).toContain('first-review');
  });

  it('never counts review answers that are not a whole session', () => {
    const old = createReviewSession('2026-12-05', [{ proverbId: 'p3', box: 1 }, { proverbId: 'p4', box: 2 }], '2026-12-05T09:00:00.000Z');
    // Answers to a different set under the same id (or a forged id) don't match its hash.
    expect(earned({ attempts: [attempt('x', old.id, true, 'p3'), attempt('y', old.id, true, 'p5')] })).not.toContain('first-review');
    expect(earned({ attempts: [attempt('z', 'review:2026-12-05:nothash', true, 'p3')] })).not.toContain('first-review');
  });

  it('needs every proverb in the session answered', () => {
    const one = [attempt('r1', session.id, true, 'p1')];
    expect(earned({ reviewSession: session, attempts: one })).not.toContain('first-review');
    expect(earned({ reviewSession: session, attempts: [...one, attempt('r2', session.id, false, 'p2')] })).toContain('first-review');
  });
});

describe('practice days', () => {
  const week = ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'];

  it('seven days running counts a freeze-covered day as keeping the run, and shows progress', () => {
    const gap = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08'];
    expect(earned({ practiceDays: gap })).not.toContain('week-in-a-row');
    expect(earned({ practiceDays: gap, coveredDays: ['2026-12-04'] })).toContain('week-in-a-row');
    const status = evaluateAchievements(achievementFacts(sources({ practiceDays: gap }))).find((a) => a.id === 'week-in-a-row')!;
    expect(status.progress).toEqual({ current: 4, target: 7 });
  });

  it('never counts practice days after today', () => {
    const ahead = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'];
    expect(earned({ practiceDays: ahead })).toEqual([]);
  });

  it('a full week needs Monday to Sunday', () => {
    expect(earned({ practiceDays: week })).toEqual(expect.arrayContaining(['full-week', 'week-in-a-row']));
    expect(earned({ practiceDays: week.slice(1) })).not.toContain('full-week');
  });
});

describe('journeys', () => {
  it('a journey is complete once every step is reflected on', () => {
    expect(earned({ journal: [entry('e1', 'p1')] })).not.toContain('first-journey');
    expect(earned({ journal: [entry('e1', 'p1'), entry('e2', 'p2')] })).toContain('first-journey');
  });
});

describe('mastered proverbs', () => {
  const many = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`m${i}`, mastered(`m${i}`)]));

  it('keeps 83 as a fixed target, whatever the library holds', () => {
    const at = evaluateAchievements(achievementFacts(sources({ mastery: many(1) })));
    expect(at.find((a) => a.id === 'mastered-83')!.progress).toEqual({ current: 1, target: 83 });
    // The name and the hint explain the number.
    expect(at.find((a) => a.id === 'mastered-83')).toMatchObject({ title: 'A whole library’s worth', hint: 'Master 83 proverbs, as many as Wize held when this goal was set.' });
  });

  it('reach 10, 30 and 83 in turn, with progress toward each', () => {
    expect(earned({ mastery: many(9) })).not.toContain('mastered-10');
    expect(earned({ mastery: many(10) })).toContain('mastered-10');
    expect(earned({ mastery: many(30) })).toEqual(expect.arrayContaining(['mastered-10', 'mastered-30']));
    expect(earned({ mastery: many(30) })).not.toContain('mastered-83');
    expect(earned({ mastery: many(83) })).toContain('mastered-83');
    const at12 = evaluateAchievements(achievementFacts(sources({ mastery: many(12) })));
    expect(at12.find((a) => a.id === 'mastered-10')!.progress).toEqual({ current: 10, target: 10 });
    expect(at12.find((a) => a.id === 'mastered-30')!.progress).toEqual({ current: 12, target: 30 });
  });

  it('only counts proverbs still in the library', () => {
    expect(earned({ mastery: many(10), isKnown: (id) => id !== 'm0' })).not.toContain('mastered-10');
  });
});

describe('seen and unseen', () => {
  const facts: AchievementFacts = { ...achievementFacts(sources()), reflections: 1 };

  it('an achievement once noticed stays reached, even when the data behind it is gone', () => {
    const statuses = evaluateAchievements(achievementFacts(sources()), { 'first-lesson': '2026-12-01' });
    const lesson = statuses.find((a) => a.id === 'first-lesson')!;
    expect(lesson.earned).toBe(true);
    expect(lesson.seenOn).toBe('2026-12-01');
  });

  it('unseen lists only those reached and not yet celebrated', () => {
    expect(unseenAchievements(evaluateAchievements(facts)).map((a) => a.id)).toEqual(['first-reflection']);
    expect(unseenAchievements(evaluateAchievements(facts, { 'first-reflection': TODAY }))).toEqual([]);
  });

  it('the toast is one calm line', () => {
    expect(achievementToast([{ title: 'First lesson' }])).toBe('Achievement reached: First lesson');
    expect(achievementToast([{ title: 'A' }, { title: 'B' }])).toBe('2 achievements reached');
  });
});

describe('the order achievements are shown in', () => {
  const nothing = achievementFacts(sources());
  const ids = (list: readonly { id: string }[]) => list.map((a) => a.id);

  it('puts what is reached first, the most recent leading, then the next few, and folds the rest', () => {
    const { reached, next, later } = groupAchievements(
      evaluateAchievements({ ...nothing, scenariosCompleted: 1 }, { 'first-lesson': '2026-12-01', 'first-review': '2026-12-05', 'first-reflection': '2026-12-01' }),
    );
    // Just reached and not noted yet, then by day, then the later of two on one day.
    expect(ids(reached)).toEqual(['first-scenario', 'first-review', 'first-reflection', 'first-lesson']);
    expect(ids(next)).toEqual(['whole-5', 'plans-3', 'week-in-a-row']);
    // Of each set only the next one: scenarios carry on at fifteen, and nothing hidden is named.
    expect(ids(later)).toEqual(['full-week', 'days-10', 'words-10', 'root-10', 'met-25', 'first-journey', 'mastered-10', 'every-theme', 'every-topic', 'scenarios-15']);
  });

  it('brings one that is nearly there forward', () => {
    expect(ids(groupAchievements(evaluateAchievements({ ...nothing, mastered: 9 })).next)).toEqual(['mastered-10', 'first-lesson', 'first-reflection']);
  });

  it('does not call a run that has ended nearly there', () => {
    const statuses = evaluateAchievements({ ...nothing, longestRun: 6 });
    expect(ids(groupAchievements(statuses, 6).next)[0]).toBe('week-in-a-row');
    expect(ids(groupAchievements(statuses, 0).next)[0]).toBe('first-lesson');
    expect(nextAchievement(statuses, { run: 0 })?.id).toBe('first-lesson');
  });

  it('never folds just one, and accounts for every one', () => {
    for (let n = 0; n <= ACHIEVEMENT_IDS.length; n++) {
      const seen = Object.fromEntries(ACHIEVEMENT_IDS.slice(0, n).map((id) => [id, TODAY]));
      const { reached, next, later, hidden } = groupAchievements(evaluateAchievements(nothing, seen));
      expect(reached).toHaveLength(n);
      expect(later).not.toHaveLength(1);
      // Each set shows one card; what follows it is named on that card.
      const shown = new Set([...next, ...later].map((a) => a.set ?? a.id));
      const left = ACHIEVEMENTS.slice(n).filter((a) => !a.hidden);
      expect(shown).toEqual(new Set(left.map((a) => a.set ?? a.id)));
      expect(next.length + later.length).toBe(shown.size);
      expect(hidden).toBe(ACHIEVEMENTS.slice(n).filter((a) => a.hidden).length);
    }
  });

  it('never names a hidden one, or shows how far it is, before it is reached', () => {
    const facts = { ...nothing, longestAway: 13, monthsPractised: 11 };
    const statuses = evaluateAchievements(facts);
    const { next, later } = groupAchievements(statuses);
    expect([...next, ...later].filter((a) => a.hidden)).toEqual([]);
    expect(statuses.filter((a) => a.hidden).every((a) => a.progress === null && a.hint === '')).toBe(true);
    expect(nextAchievement(statuses, { run: 0 })?.hidden).toBeUndefined();
  });

  it('knows what follows in a set', () => {
    const by = (id: string) => ACHIEVEMENTS.find((a) => a.id === id)!;
    expect(followingInSet(by('days-10'))?.id).toBe('days-50');
    expect(followingInSet(by('days-200'))).toBeNull();
    expect(followingInSet(by('first-lesson'))).toBeNull();
  });
});

describe('nextAchievement', () => {
  const none: AchievementFacts = { ...achievementFacts(sources()), themesAvailable: 12, topicsAvailable: 12 };
  const next = (facts: Partial<AchievementFacts>, run = facts.longestRun ?? 0, journeyShown = false) =>
    nextAchievement(evaluateAchievements({ ...none, ...facts }), { run, journeyShown });

  it('starts a new user at the first, then follows the list', () => {
    expect(next({})?.id).toBe('first-lesson');
    expect(next({ lessonsCompleted: 1, longestRun: 1 })?.id).toBe('first-reflection');
  });

  it('prefers a counted one from half way, the nearest its end first', () => {
    expect(next({ longestRun: 3 })?.id).toBe('first-lesson');
    expect(next({ longestRun: 4 })).toMatchObject({ id: 'week-in-a-row', progress: { current: 4, target: 7 } });
    expect(next({ longestRun: 4, mastered: 8 })?.id).toBe('mastered-10');
  });

  it('does not call a run that has ended close, or count it', () => {
    expect(next({ longestRun: 6 }, 1)?.id).toBe('first-lesson');
    const firsts = { lessonsCompleted: 1, reflections: 1, scenariosCompleted: 1, reviewsCompleted: 1 };
    expect(next({ ...firsts, wholeDays: 5, planDays: 3, longestRun: 6 }, 1)).toMatchObject({ id: 'week-in-a-row', progress: null });
    const statuses = evaluateAchievements({ ...none, longestRun: 6 });
    expect(groupAchievements(statuses, 1).later.find((a) => a.id === 'week-in-a-row')).toMatchObject({ progress: null });
  });

  it('leaves out finishing a journey while one is shown, and is null once all are reached', () => {
    const all = Object.fromEntries(ACHIEVEMENTS.filter((a) => !a.hidden && a.set !== 'journeys').map((a) => [a.id, TODAY]));
    const statuses = evaluateAchievements(none, all);
    expect(nextAchievement(statuses, { run: 0 })?.id).toBe('first-journey');
    // Only hidden ones and the journey are left: there is nothing to point to.
    expect(nextAchievement(statuses, { run: 0, journeyShown: true })).toBeNull();
  });
});

describe('the second set', () => {
  const days = (n: number, from = '2026-01-05', step = 1) => Array.from({ length: n }, (_, i) => addDays(from, i * step));
  const fact = (over: Partial<AchievementSources>) => achievementFacts(sources(over));

  it('counts days once each, and none still to come', () => {
    const facts = fact({ practiceDays: [...days(9, TODAY, -1), addDays(TODAY, 1)], reflectionDays: [TODAY, addDays(TODAY, 1)], exerciseDays: [TODAY, addDays(TODAY, -1), addDays(TODAY, 1)] });
    expect(facts).toMatchObject({ practiceDays: 9, reflectionDays: 1, wholeDays: 1 });
  });

  it('counts a day whose plan was tried or partly tried, however many plans it held', () => {
    const tried = (id: string, writtenOn: string, outcome: 'tried' | 'partly' | 'not-yet') => ({ ...entry(id, 'p1'), writtenOn, followThrough: { outcome, on: TODAY } });
    expect(fact({ journal: [tried('a', '2026-12-01', 'tried'), tried('b', '2026-12-01', 'partly'), tried('c', '2026-12-02', 'partly'), tried('d', '2026-12-03', 'not-yet'), entry('e', 'p2')] }).planDays).toBe(2);
  });

  it('counts full weeks, in a row or not', () => {
    expect(fact({ practiceDays: [...days(7, '2026-03-02'), ...days(6, '2026-03-09'), ...days(7, '2026-04-06')] }).fullWeeks).toBe(2);
  });

  it('reaches every topic only with a proverb in each', () => {
    const seen = (proverbId: string) => ({ ...mastered(proverbId), box: 1 as const });
    expect(earned({ mastery: { p1: seen('p1') } })).not.toContain('every-topic');
    expect(earned({ mastery: { p1: seen('p1'), p2: seen('p2') } })).toContain('every-topic');
    expect(evaluateAchievements({ ...fact({}), topicsAvailable: 0, themesAvailable: 0 }).filter((a) => a.earned)).toEqual([]);
  });

  it('counts Strong and Mastered proverbs for the roots', () => {
    const at = (box: number) => Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`m${i}`, { ...mastered(`m${i}`), box: box as 5 }]));
    expect(earned({ mastery: at(5) })).toContain('root-10');
    expect(earned({ mastery: at(5) })).not.toContain('mastered-10');
    expect(earned({ mastery: at(3) })).not.toContain('root-10');
  });

  it('welcomes someone back after fourteen days away, not thirteen', () => {
    expect(earned({ practiceDays: ['2026-11-01', '2026-11-15'] })).not.toContain('back-again');
    expect(earned({ practiceDays: ['2026-11-01', '2026-11-16'] })).toContain('back-again');
  });

  it('finds new eyes 90 days after a first reflection on the same proverb', () => {
    const on = (id: string, proverbId: string, writtenOn: string) => ({ ...entry(id, proverbId), writtenOn });
    expect(earned({ journal: [on('a', 'p1', '2026-09-10'), on('b', 'p1', TODAY)] })).not.toContain('new-eyes'); // 89 days
    expect(earned({ journal: [on('a', 'p1', '2026-09-09'), on('b', 'p1', TODAY)] })).toContain('new-eyes');
    expect(earned({ journal: [on('a', 'p1', '2026-09-09'), on('b', 'p2', TODAY)] })).not.toContain('new-eyes');
  });

  it('needs all twelve months, in any year', () => {
    const months = Array.from({ length: 12 }, (_, i) => `${i < 6 ? 2025 : 2024}-${String(i + 1).padStart(2, '0')}-10`);
    expect(earned({ practiceDays: months.slice(1) })).not.toContain('every-month');
    expect(earned({ practiceDays: months })).toContain('every-month');
  });

  it('needs every response opened, in five scenarios', () => {
    const open = (id: string, n: number) => ({ ...scenario(id), viewedOptionIds: (['a', 'b', 'c'] as const).slice(0, n) });
    expect(earned({ scenarioProgress: ['1', '2', '3', '4'].map((i) => open(i, 3)).concat(open('5', 2)) })).not.toContain('long-way-round');
    expect(earned({ scenarioProgress: ['1', '2', '3', '4', '5'].map((i) => open(i, 3)) })).toContain('long-way-round');
  });

  it('is second time lucky for a mastered proverb once missed', () => {
    expect(earned({ mastery: { m: mastered('m') } })).not.toContain('second-time');
    expect(earned({ mastery: { m: { ...mastered('m'), missedCount: 1 } } })).toContain('second-time');
    expect(earned({ mastery: { m: { ...mastered('m'), box: 3, missedCount: 4 } } })).not.toContain('second-time');
  });
});
