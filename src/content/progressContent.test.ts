import { describe, expect, it } from 'vitest';
import { dailyLessonRequest } from '../domain/lessonRun';
import { buildLesson, lessonSizeFromId } from './lessons';
import { pathLesson } from './path';
import { STUDY_IDS } from './library';
import { listScenarios, SCENARIO_THEMES } from './scenarioLibrary';
import { TOPICS } from './topics';

describe('lessonSizeFromId', () => {
  it('matches the daily lesson actually built, for every study', () => {
    for (const id of STUDY_IDS) {
      const lesson = buildLesson(dailyLessonRequest('2026-12-08', id));
      expect(lessonSizeFromId(lesson.id)).toBe(lesson.items.length);
    }
  });

  it('matches Learn path lessons too, so finishing one counts as a lesson', () => {
    for (const id of STUDY_IDS.slice(0, 10)) {
      for (const round of [1, 2]) {
        const lesson = pathLesson(id, round);
        expect(lessonSizeFromId(lesson.id)).toBe(lesson.items.length);
      }
    }
  });

  it('matches lessons at every adaptive difficulty, so achievements count them (S10)', () => {
    for (const id of STUDY_IDS.slice(0, 10)) {
      for (const difficulty of [1, 2, 3] as const) {
        const daily = buildLesson(dailyLessonRequest('2026-12-08', id, difficulty));
        expect(lessonSizeFromId(daily.id)).toBe(daily.items.length);
        const path = pathLesson(id, 1, difficulty);
        expect(lessonSizeFromId(path.id)).toBe(path.items.length);
      }
    }
  });

  it('is null for ids it can’t read or proverbs no longer in the library', () => {
    expect(lessonSizeFromId('review:2026-12-08:abc')).toBeNull();
    expect(lessonSizeFromId('lesson:prov-gone:2:daily:2026-12-08')).toBeNull();
    expect(lessonSizeFromId('lesson:prov-15-1:9:daily:2026-12-08')).toBeNull();
    expect(lessonSizeFromId('lesson')).toBeNull();
  });
});

describe('SCENARIO_THEMES', () => {
  it('lists every topic some scenario covers, in topic order', () => {
    const covered = new Set(listScenarios().flatMap((s) => s.topics));
    expect(SCENARIO_THEMES).toEqual(TOPICS.map((t) => t.id).filter((id) => covered.has(id)));
    expect(SCENARIO_THEMES.length).toBeGreaterThan(0);
  });
});
