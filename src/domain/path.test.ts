import { describe, expect, it } from 'vitest';
import type { Journey } from './journeys';
import type { Attempt, MasteryBox, MasteryState } from './learning';
import {
  buildPath,
  canOpen,
  isPathLessonId,
  latestPathRounds,
  parsePathLessonId,
  parseRound,
  pathLessonRequest,
  pathState,
  unitOf,
  type PathUnit,
  type ThemeUnit,
} from './path';
import type { TopicId } from './types';

const studies: { id: string; topics: TopicId[] }[] = [
  { id: 'a', topics: ['speech'] },
  { id: 'b', topics: ['speech'] },
  { id: 'c', topics: ['work'] },
  { id: 'd', topics: ['work'] },
  { id: 'e', topics: ['money'] },
  { id: 'f', topics: ['money', 'work'] },
  { id: 'g', topics: ['wisdom'] },
];
const topics = [
  { id: 'speech' as const, label: 'Speech' },
  { id: 'work' as const, label: 'Work' },
  { id: 'money' as const, label: 'Money' },
  { id: 'wisdom' as const, label: 'Wisdom' },
];
const journey = (id: string, ids: string[]): Journey => ({
  id,
  title: id,
  topic: 'speech',
  summary: 's',
  outcome: 'o',
  steps: ids.map((proverbId) => ({ proverbId, title: `t-${proverbId}` })),
});
const theme = (id: string, ids: string[]): ThemeUnit => ({
  id,
  title: id,
  topic: 'work',
  summary: 's',
  steps: ids.map((proverbId) => ({ proverbId, title: `t-${proverbId}` })),
});

const path = buildPath({
  journeys: [journey('jr-one', ['a', 'b']), journey('jr-two', ['c', 'a', 'missing'])],
  themes: [theme('th-x', ['d', 'c'])],
  studies,
  topics,
});

const mastery = (proverbId: string, box: MasteryBox): MasteryState => ({
  proverbId,
  box,
  due: '2026-12-09',
  lastPractisedOn: '2026-12-08',
  correctCount: 1,
  missedCount: 0,
  updatedAt: '2026-12-08T09:00:00.000Z',
});

describe('buildPath', () => {
  it('puts journeys first, then themes, then leftovers by first topic', () => {
    expect(path.map((u) => [u.id, u.kind, u.nodes.map((n) => n.proverbId)])).toEqual([
      ['jr-one', 'journey', ['a', 'b']],
      ['jr-two', 'journey', ['c']],
      ['th-x', 'theme', ['d']],
      ['more-money', 'theme', ['e', 'f']],
      ['more-wisdom', 'theme', ['g']],
    ]);
  });

  it('places every study exactly once and skips unknown ones', () => {
    const ids = path.flatMap((u) => u.nodes.map((n) => n.proverbId));
    expect(ids.sort()).toEqual(studies.map((s) => s.id).sort());
  });

  it('keeps step titles, and leftovers have none', () => {
    expect(path[0]!.nodes[0]).toEqual({ proverbId: 'a', title: 't-a' });
    expect(path[3]!.nodes[0]).toEqual({ proverbId: 'e' });
    expect(path[3]!.title).toBe('More on money');
  });

  it('drops a unit left empty because its studies are elsewhere', () => {
    const p = buildPath({ journeys: [journey('jr-one', ['a'])], themes: [theme('th-dup', ['a'])], studies: studies.slice(0, 1), topics });
    expect(p.map((u) => u.id)).toEqual(['jr-one']);
  });

  it('finds the unit of a proverb', () => {
    expect(unitOf(path, 'd')?.id).toBe('th-x');
    expect(unitOf(path, 'nope')).toBeUndefined();
  });
});

describe('canOpen (free and premium)', () => {
  it('free: the first unit is always open', () => {
    expect(canOpen(path, { unitId: 'jr-one' }, { todayProverbId: null })).toBe(true);
    expect(canOpen(path, { proverbId: 'b' }, { todayProverbId: null })).toBe(true);
  });

  it('free: other units are locked unless they hold today’s proverb', () => {
    expect(canOpen(path, { unitId: 'th-x' }, { todayProverbId: null })).toBe(false);
    expect(canOpen(path, { unitId: 'th-x' }, { todayProverbId: 'e' })).toBe(false);
    expect(canOpen(path, { unitId: 'more-money' }, { todayProverbId: 'e' })).toBe(true);
    expect(canOpen(path, { proverbId: 'f' }, { todayProverbId: 'e' })).toBe(true);
    expect(canOpen(path, { proverbId: 'd' }, { todayProverbId: 'e' })).toBe(false);
  });

  it('free: today’s proverb itself is open even when it is not on the path', () => {
    expect(canOpen(path, { proverbId: 'off-path' }, { todayProverbId: 'off-path' })).toBe(true);
    expect(canOpen(path, { proverbId: 'off-path' }, { todayProverbId: null })).toBe(false);
  });

  it('defaults to free', () => {
    expect(canOpen(path, { unitId: 'more-wisdom' }, { todayProverbId: null })).toBe(false);
    expect(canOpen(path, { unitId: 'more-wisdom' }, { todayProverbId: null, premium: false })).toBe(false);
  });

  it('premium: everything is open', () => {
    for (const u of path) {
      expect(canOpen(path, { unitId: u.id }, { premium: true, todayProverbId: null })).toBe(true);
      for (const n of u.nodes) expect(canOpen(path, { proverbId: n.proverbId }, { premium: true, todayProverbId: null })).toBe(true);
    }
  });

  it('an unknown unit is locked for free users', () => {
    expect(canOpen(path, { unitId: 'nope' }, { todayProverbId: 'a' })).toBe(false);
    expect(canOpen([], { proverbId: 'a' }, { todayProverbId: null })).toBe(false);
  });
});

describe('path lessons', () => {
  it('seeds by path, proverb and round, never like a daily lesson or review', () => {
    const r = pathLessonRequest('prov-15-1', 2);
    expect(r).toEqual({ proverbId: 'prov-15-1', seed: 'deeper:path:prov-15-1:2', difficulty: 2 });
    expect(pathLessonRequest('prov-15-1', 2)).toEqual(r);
    expect(String(r.seed)).not.toMatch(/(daily|review):/);
  });

  it('reads the proverb and round back from a lesson id', () => {
    expect(parsePathLessonId('lesson:prov-15-1:2:path:prov-15-1:3')).toEqual({ proverbId: 'prov-15-1', round: 3 });
    expect(parsePathLessonId('lesson:prov-15-1:2:deeper:path:prov-15-1:3')).toEqual({ proverbId: 'prov-15-1', round: 3 });
    expect(parsePathLessonId('lesson:prov-15-1:2:daily:2026-12-08')).toBeNull();
    expect(parsePathLessonId('lesson:prov-15-1:2:deeper:daily:2026-12-08')).toBeNull();
    expect(parsePathLessonId('review:2026-12-08:abc')).toBeNull();
    expect(parsePathLessonId(undefined)).toBeNull();
    expect(isPathLessonId('lesson:prov-1-7:2:path:prov-1-7:1')).toBe(true);
    expect(isPathLessonId('lesson:prov-1-7:2:daily:2026-12-08')).toBe(false);
  });

  it('finds the latest round per proverb and when it was last answered', () => {
    const attempt = (proverbId: string, lessonId: string, answeredAt: string): Attempt => ({
      id: `${lessonId}#x-${answeredAt}`,
      proverbId,
      kind: 'meaning',
      correct: true,
      answeredAt,
      dateKey: '2026-12-08',
      lessonId,
    });
    const rounds = latestPathRounds([
      attempt('a', 'lesson:a:2:path:a:1', '2026-12-08T09:00:00Z'),
      attempt('a', 'lesson:a:2:path:a:2', '2026-12-08T10:00:00Z'),
      attempt('a', 'lesson:a:2:path:a:2', '2026-12-08T10:05:00Z'),
      attempt('a', 'lesson:a:2:path:a:1', '2026-12-08T11:00:00Z'),
      attempt('b', 'lesson:b:2:daily:2026-12-08', '2026-12-08T09:00:00Z'),
      // A mismatched proverb is ignored rather than trusted.
      attempt('c', 'lesson:d:2:path:d:4', '2026-12-08T09:00:00Z'),
    ]);
    expect([...rounds]).toEqual([['a', { round: 2, lastAnsweredAt: '2026-12-08T10:05:00Z' }]]);
  });

  it('accepts only sensible round numbers from a URL', () => {
    expect(parseRound('1')).toBe(1);
    expect(parseRound('999')).toBe(999);
    for (const bad of [null, '', '0', '1000', '-1', '1.5', 'abc', '01x']) expect(parseRound(bad)).toBeNull();
  });
});

describe('pathState', () => {
  const free = { todayProverbId: null, mastery: {}, inProgress: new Map<string, string>() };

  it('counts practised lessons per unit and in all', () => {
    const s = pathState(path, { ...free, mastery: { a: mastery('a', 1), d: mastery('d', 4), e: mastery('e', 0) } });
    expect(s.units.map((u) => [u.unit.id, u.practised, u.total, u.complete])).toEqual([
      ['jr-one', 1, 2, false],
      ['jr-two', 0, 1, false],
      ['th-x', 1, 1, true],
      ['more-money', 0, 2, false],
      ['more-wisdom', 0, 1, false],
    ]);
    expect(s.units[0]!.nodes[0]).toMatchObject({ proverbId: 'a', title: 't-a', level: 1, practised: true });
    expect(s.units[2]!.nodes[0]!.level).toBe(4);
    expect(s.units[3]!.nodes[0]).toMatchObject({ level: 0, practised: false });
    expect([s.practised, s.total]).toEqual([2, 7]);
    expect(s.units.map((u) => u.number)).toEqual([1, 2, 3, 4, 5]);
  });

  it('suggests the first open lesson not yet practised', () => {
    expect(pathState(path, free).next).toEqual({ unitId: 'jr-one', proverbId: 'a' });
    expect(pathState(path, { ...free, mastery: { a: mastery('a', 1) } }).next).toEqual({ unitId: 'jr-one', proverbId: 'b' });
  });

  it('moves on to today’s unit once the first is practised, and never suggests a locked lesson', () => {
    const done = { a: mastery('a', 1), b: mastery('b', 2) };
    expect(pathState(path, { ...free, mastery: done }).next).toBeNull();
    expect(pathState(path, { ...free, mastery: done, todayProverbId: 'f' }).next).toEqual({ unitId: 'more-money', proverbId: 'e' });
    expect(pathState(path, { ...free, mastery: done, premium: true }).next).toEqual({ unitId: 'jr-two', proverbId: 'c' });
  });

  it('prefers the unfinished lesson answered most recently', () => {
    const inProgress = new Map([
      ['b', '2026-12-08T09:00:00Z'],
      ['g', '2026-12-08T10:00:00Z'],
    ]);
    // g is locked for a free user, so b is suggested.
    expect(pathState(path, { ...free, inProgress }).next).toEqual({ unitId: 'jr-one', proverbId: 'b' });
    expect(pathState(path, { ...free, inProgress, premium: true }).next).toEqual({ unitId: 'more-wisdom', proverbId: 'g' });
    expect(pathState(path, { ...free, inProgress }).units[0]!.nodes[1]!.inProgress).toBe(true);
  });

  it('marks access, today’s proverb and the current unit', () => {
    const s = pathState(path, { ...free, todayProverbId: 'g' });
    expect(s.units.map((u) => u.open)).toEqual([true, false, false, false, true]);
    expect(s.units[4]!.nodes[0]!.isToday).toBe(true);
    expect(s.units[1]!.nodes[0]!.open).toBe(false);
    expect(s.currentUnitId).toBe('jr-one');
  });

  it('with nothing left to suggest, the current unit is the last one worked on', () => {
    const done = { a: mastery('a', 1), b: mastery('b', 1), g: mastery('g', 1) };
    const s = pathState(path, { ...free, mastery: done, todayProverbId: 'g' });
    expect(s.next).toBeNull();
    expect(s.currentUnitId).toBe('more-wisdom');
    expect(pathState([] as PathUnit[], free)).toMatchObject({ next: null, currentUnitId: null, total: 0 });
  });
});
