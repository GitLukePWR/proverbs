import { describe, expect, it } from 'vitest';
import type { MasteryState } from './learning';
import type { JournalEntry, TopicId } from './types';
import {
  accuracyByWeek,
  hasFullWeek,
  historyCalendar,
  longestRun,
  masteryByTopic,
  niceMax,
  progressAccess,
  progressSentence,
  proverbCounts,
  reflectionThemes,
  thisWeek,
  weekStart,
  xpSeries,
} from './progress';

// 2026-12-08 is a Tuesday.
const TODAY = '2026-12-08';

const state = (proverbId: string, box: MasteryState['box']): MasteryState => ({
  proverbId,
  box,
  due: TODAY,
  lastPractisedOn: TODAY,
  correctCount: 1,
  missedCount: 0,
  updatedAt: '2026-12-08T09:00:00.000Z',
});

function entry(id: string, proverbId: string, answers: Partial<JournalEntry['answers']> = { reflect: 'something' }, notes = ''): JournalEntry {
  return {
    id,
    proverbId,
    proverbReference: 'Proverbs 1:1',
    snapshot: { text: 't', translationId: 'web', prompts: { understand: 'u', reflect: 'r', act: 'a' } },
    dailyDate: null,
    writtenOn: TODAY,
    createdAt: '2026-12-08T09:00:00.000Z',
    updatedAt: '2026-12-08T09:00:00.000Z',
    answers: { understand: '', reflect: '', act: '', ...answers },
    notes,
  };
}

describe('progressAccess', () => {
  it('is free unless premium is passed', () => {
    expect(progressAccess()).toEqual({ detailedStats: false });
    expect(progressAccess(false)).toEqual({ detailedStats: false });
    expect(progressAccess(true)).toEqual({ detailedStats: true });
  });
});

describe('weeks', () => {
  it('start on Monday', () => {
    expect(weekStart('2026-12-08')).toBe('2026-12-07'); // Tuesday
    expect(weekStart('2026-12-07')).toBe('2026-12-07'); // Monday
    expect(weekStart('2026-12-13')).toBe('2026-12-07'); // Sunday
    expect(weekStart('2027-01-01')).toBe('2026-12-28'); // across a year
  });

  it('this week marks practised, covered, rest and future days', () => {
    const week = thisWeek({ '2026-12-07': 12, '2026-12-08': 0 }, new Set(['2026-12-06']), TODAY);
    expect(week.map((d) => d.day)).toEqual(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']);
    expect(week.map((d) => d.state)).toEqual(['practised', 'rest', 'future', 'future', 'future', 'future', 'future']);
    expect(week[0]!.xp).toBe(12);
    const covered = thisWeek({}, new Set(['2026-12-07']), TODAY);
    expect(covered[0]!.state).toBe('covered');
  });

  it('shows the week of another day, with days after today still to come', () => {
    const week = thisWeek({ '2026-12-01': 7 }, new Set(), TODAY, '2026-12-02');
    expect(week[0]!.day).toBe('2026-11-30');
    expect(week.map((d) => d.state)).toEqual(['rest', 'practised', 'rest', 'rest', 'rest', 'rest', 'rest']);
    const thisOne = thisWeek({}, new Set(), TODAY, '2026-12-08');
    expect(thisOne.slice(2).every((d) => d.state === 'future')).toBe(true);
  });

  it('never shows XP on a day still to come (a clock that was wrong)', () => {
    const week = thisWeek({ '2026-12-10': 20 }, new Set(), TODAY);
    expect(week[3]).toEqual({ day: '2026-12-10', xp: 0, state: 'future' });
  });

  it('the history calendar is whole weeks ending with this one', () => {
    const weeks = historyCalendar({ '2026-09-21': 5 }, new Set(), TODAY, 12);
    expect(weeks).toHaveLength(12);
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(weeks[0]![0]!.day).toBe('2026-09-21');
    expect(weeks[0]![0]!.state).toBe('practised');
    expect(weeks[11]![0]!.day).toBe('2026-12-07');
    expect(weeks[11]![6]!.state).toBe('future');
  });

  it('the history calendar is empty but whole for someone new', () => {
    const weeks = historyCalendar({}, new Set(), TODAY, 12);
    expect(weeks.flat().filter((d) => d.state === 'practised')).toHaveLength(0);
    expect(weeks.flat().filter((d) => d.state === 'rest')).toHaveLength(7 * 11 + 2);
  });
});

describe('xpSeries', () => {
  it('lists every one of the last 30 days, today last, with 0 for days without practice', () => {
    const series = xpSeries({ [TODAY]: 14, '2026-11-09': 3, '2026-11-08': 99 }, TODAY, 30);
    expect(series).toHaveLength(30);
    expect(series[29]).toEqual({ day: TODAY, xp: 14 });
    expect(series[0]).toEqual({ day: '2026-11-09', xp: 3 });
    expect(series.some((d) => d.day === '2026-11-08')).toBe(false);
    expect(series[10]!.xp).toBe(0);
  });

  it('is all zeros for someone new', () => {
    expect(xpSeries({}, TODAY).every((d) => d.xp === 0)).toBe(true);
  });

  it('picks a clean top for the scale', () => {
    expect(niceMax(0)).toBe(10);
    expect(niceMax(7)).toBe(10);
    expect(niceMax(20)).toBe(20);
    expect(niceMax(21)).toBe(30);
    expect(niceMax(61)).toBe(80);
    expect(niceMax(130)).toBe(150);
  });
});

describe('longestRun', () => {
  it('counts the longest run of practice days', () => {
    expect(longestRun([], [], TODAY)).toBe(0);
    expect(longestRun(['2026-12-01'], [], TODAY)).toBe(1);
    expect(longestRun(['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-05', '2026-12-06'], [], TODAY)).toBe(3);
  });

  it('keeps a run going over a day a freeze covered, without counting it', () => {
    const days = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08'];
    expect(longestRun(days, [], TODAY)).toBe(4);
    expect(longestRun(days, ['2026-12-04'], TODAY)).toBe(7);
  });

  it('never counts days after today (a clock that was wrong)', () => {
    expect(longestRun(['2026-12-07', TODAY, '2026-12-09', '2026-12-10', '2026-12-11'], [], TODAY)).toBe(2);
    expect(longestRun(['2026-12-07', TODAY], ['2026-12-09'], TODAY)).toBe(2);
    expect(longestRun(['2027-01-01', '2027-01-02'], [], TODAY)).toBe(0);
  });

  it('ignores duplicates and unreadable days', () => {
    expect(longestRun(['2026-12-01', '2026-12-01', 'not a day', '2026-12-02'], [], TODAY)).toBe(2);
  });
});

describe('hasFullWeek', () => {
  it('needs every day of one Monday-to-Sunday week', () => {
    const monToSun = ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'];
    expect(hasFullWeek(monToSun, TODAY)).toBe(true);
    expect(hasFullWeek(monToSun.slice(0, 6), TODAY)).toBe(false);
    // Seven days in a row, but Wednesday to Tuesday: not one calendar week.
    expect(hasFullWeek(['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08'], TODAY)).toBe(false);
    expect(hasFullWeek([], TODAY)).toBe(false);
  });

  it('never counts a week that is still to come', () => {
    // Monday 14 to Sunday 20 December, after today.
    const future = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'];
    expect(hasFullWeek(future, TODAY)).toBe(false);
    expect(hasFullWeek(future, '2026-12-20')).toBe(true);
  });
});

describe('proverbCounts', () => {
  it('counts practised and mastered proverbs still in the library', () => {
    const mastery = { a: state('a', 1), b: state('b', 6), c: state('c', 6), gone: state('gone', 6) };
    expect(proverbCounts(mastery, (id) => id !== 'gone')).toEqual({ practised: 3, mastered: 2 });
    expect(proverbCounts({})).toEqual({ practised: 0, mastered: 0 });
  });
});

describe('masteryByTopic', () => {
  const studies = [
    { id: 'a', topics: ['speech', 'wisdom'] as TopicId[] },
    { id: 'b', topics: ['speech'] as TopicId[] },
    { id: 'c', topics: ['speech'] as TopicId[] },
    { id: 'd', topics: ['money'] as TopicId[] },
  ];

  it('splits each topic into strong, learning and not yet, counting a study in each of its topics', () => {
    const rows = masteryByTopic({ a: state('a', 4), b: state('b', 2) }, studies, ['speech', 'wisdom', 'money', 'faith']);
    expect(rows).toEqual([
      { topic: 'speech', total: 3, strong: 1, learning: 1, notYet: 1 },
      { topic: 'wisdom', total: 1, strong: 1, learning: 0, notYet: 0 },
      { topic: 'money', total: 1, strong: 0, learning: 0, notYet: 1 },
      { topic: 'faith', total: 0, strong: 0, learning: 0, notYet: 0 },
    ]);
  });

  it('counts box 0 (answered but not yet learned) as not yet', () => {
    const rows = masteryByTopic({ d: state('d', 0) }, studies, ['money']);
    expect(rows[0]).toMatchObject({ strong: 0, learning: 0, notYet: 1 });
  });
});

describe('accuracyByWeek', () => {
  const a = (dateKey: string, correct: boolean | null) => ({ dateKey, correct });

  it('counts graded answers per week by their own local day, leaving judgement items out', () => {
    const weeks = accuracyByWeek(
      [a('2026-12-07', true), a('2026-12-08', false), a('2026-12-08', null), a('2026-12-06', true), a('2026-11-30', true)],
      TODAY,
      2,
    );
    expect(weeks).toEqual([
      { week: '2026-11-30', correct: 2, graded: 2, accuracy: 100 },
      { week: '2026-12-07', correct: 1, graded: 2, accuracy: 50 },
    ]);
  });

  it('uses the recorded local day, not the UTC time of the answer', () => {
    // Answered at 23:30 on Sunday in a UTC−5 zone: already Monday in UTC, but the attempt's day is Sunday.
    const weeks = accuracyByWeek([{ dateKey: '2026-12-06', correct: true, answeredAt: '2026-12-07T04:30:00.000Z' } as never], TODAY, 2);
    expect(weeks[0]!.graded).toBe(1);
    expect(weeks[1]!.graded).toBe(0);
  });

  it('shows no accuracy (not zero) for weeks without answers, and ignores old, future and unreadable days', () => {
    const weeks = accuracyByWeek([a('2026-01-01', true), a('2026-12-20', true), a('soon', false)], TODAY, 6);
    expect(weeks).toHaveLength(6);
    expect(weeks.every((w) => w.accuracy === null && w.graded === 0)).toBe(true);
  });

  it('rounds to whole per cent', () => {
    const weeks = accuracyByWeek([a(TODAY, true), a(TODAY, true), a(TODAY, false)], TODAY, 1);
    expect(weeks[0]!.accuracy).toBe(67);
  });
});

describe('reflectionThemes', () => {
  const topics: Record<string, TopicId[]> = { p1: ['speech', 'relationships'], p2: ['speech'], p3: ['money'] };
  const order: TopicId[] = ['wisdom', 'speech', 'relationships', 'money'];

  it('counts entries by the topics of their proverb, most first, then in topic order', () => {
    const themes = reflectionThemes([entry('1', 'p1'), entry('2', 'p2'), entry('3', 'p3')], (id) => topics[id], order);
    expect(themes).toEqual([
      { topic: 'speech', entries: 2 },
      { topic: 'relationships', entries: 1 },
      { topic: 'money', entries: 1 },
    ]);
  });

  it('skips empty entries and proverbs no longer in the library, and reads nothing but the proverb', () => {
    const themes = reflectionThemes([entry('1', 'p1', {}), entry('2', 'gone'), entry('3', 'p3', {}, 'a note')], (id) => topics[id], order);
    expect(themes).toEqual([{ topic: 'money', entries: 1 }]);
  });

  it('is empty with no journal, or once every entry is deleted', () => {
    expect(reflectionThemes([], (id) => topics[id], order)).toEqual([]);
  });

  it('counts a proverb listing a topic twice once', () => {
    expect(reflectionThemes([entry('1', 'x')], () => ['speech', 'speech'], order)).toEqual([{ topic: 'speech', entries: 1 }]);
  });
});

describe('progressSentence', () => {
  it('leads with the run and the reflections, then what else there is', () => {
    expect(progressSentence({ streak: 4, reflections: 14, practised: 30 })).toBe('4 days in a row, 14 reflections written.');
    expect(progressSentence({ streak: 0, reflections: 1, practised: 30 })).toBe('1 reflection written, 30 proverbs practised.');
    expect(progressSentence({ streak: 2, reflections: 0, practised: 1 })).toBe('2 days in a row, 1 proverb practised.');
  });

  it('never calls one day a run, and says nothing when there is nothing', () => {
    expect(progressSentence({ streak: 1, reflections: 1, practised: 0 })).toBe('1 reflection written.');
    expect(progressSentence({ streak: 1, reflections: 0, practised: 0 })).toBeNull();
  });
});
