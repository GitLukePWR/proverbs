import { describe, expect, it } from 'vitest';
import { journeyFor, situationFor } from '../content/onboarding';
import { TOPICS } from '../content/topics';
import { DEFAULT_PREFERENCES } from '../storage/preferencesStore';
import { joinAnd, nextStage, ONBOARDING_STEPS, orderTopics, preferencesFrom, previousStage, rhythmLine, sanitizeAnswers, stepsFor, WEEK_LINES, weekLine } from './onboarding';
import { trialEnd, trialReminder } from './entitlement';
import type { TopicId } from './types';

const IDS = TOPICS.map((t) => t.id);
const NOW = '2026-12-22T09:00:00.000Z';

describe('the order of steps', () => {
  it('runs forward to the end and back to the welcome, with and without an offer', () => {
    for (const offer of [true, false]) {
      const steps = stepsFor(offer);
      expect(steps).toHaveLength(offer ? 9 : 8);
      expect(nextStage('welcome', steps)).toBe('why');
      expect(nextStage(steps.at(-1)!, steps)).toBeNull();
      expect(previousStage('why', steps)).toBe('welcome');
      expect(previousStage('welcome', steps)).toBeNull();
      for (const s of steps.slice(1)) expect(nextStage(previousStage(s, steps)!, steps)).toBe(s);
    }
    expect(ONBOARDING_STEPS.at(-1)).toBe('offer');
  });
});

describe('answers', () => {
  it('puts the topics that suit the reason first, and never loses one', () => {
    expect(orderTopics(TOPICS, 'decisions').slice(0, 3).map((t) => t.id)).toEqual(['decisions', 'work', 'money']);
    for (const why of ['decisions', 'character', 'relationships', 'scripture', 'looking', undefined] as const) {
      expect(orderTopics(TOPICS, why).map((t) => t.id).sort()).toEqual([...IDS].sort());
    }
  });

  it('drops anything unusable from storage', () => {
    expect(sanitizeAnswers(null, IDS)).toEqual({});
    expect(
      sanitizeAnswers({ why: 'fame', where: ['work', 'nope', 'work'], tried: { scenarioId: 1 }, know: 'unsure', level: 3, time: 'hours', when: 7, name: '  A  B ' }, IDS),
    ).toEqual({ where: ['work'], know: 'unsure', name: 'A B' });
  });

  it('changes only what was answered', () => {
    expect(preferencesFrom({}, DEFAULT_PREFERENCES, NOW)).toEqual({});
    expect(preferencesFrom({ time: 'deep' }, DEFAULT_PREFERENCES, NOW)).toEqual({ dailyTime: 'deep', dailyGoal: 'full' });
    expect(preferencesFrom({ when: 'midday' }, DEFAULT_PREFERENCES, NOW)).toEqual({ reminders: { enabled: false, time: '12:30' } });
    expect(preferencesFrom({ when: 'any' }, DEFAULT_PREFERENCES, NOW)).toEqual({});
  });
});

describe('content for every topic', () => {
  it('offers a journey, and one on the topic itself wherever there is one', () => {
    const without: TopicId[] = ['wisdom', 'discipline'];
    for (const id of IDS) {
      const journey = journeyFor([id]);
      expect(journey.steps.length).toBeGreaterThan(0);
      if (!without.includes(id)) expect(journey.topic).toBe(id);
    }
    expect(journeyFor([])).toBeDefined();
  });
  it('has a situation for every topic but trust in God, and one for everyone else', () => {
    expect(IDS.filter((id) => situationFor([id]) === null)).toEqual(['faith']);
    expect(situationFor([])?.id).toBe('sc-unfair-criticism');
  });
});

describe('wording', () => {
  it('says the week was built from answers only when there are some', () => {
    expect(weekLine({})).toBe(WEEK_LINES.looking);
    expect(weekLine({ where: [] })).toBe(WEEK_LINES.looking);
    expect(weekLine({ when: 'evening' })).toBe(`Built from your answers. ${WEEK_LINES.looking}`);
    expect(weekLine({ why: 'decisions' })).toBe('Built from your answers. Each day, one proverb to help you make wiser decisions.');
  });

  it('reads naturally', () => {
    expect([[], ['work'], ['work', 'money'], ['work', 'money', 'speech']].map(joinAnd)).toEqual(['', 'work', 'work and money', 'work, money and speech']);
    expect(rhythmLine({})).toBe('About 5 minutes');
    expect(rhythmLine({ time: 'deep', when: 'morning' })).toBe('10 minutes or more, first thing');
  });
});

describe('trial dates', () => {
  it('ends 14 days on at the same time of day, with the reminder 3 days before, across a clock change', () => {
    const start = new Date(2027, 2, 20, 9, 30);
    expect(trialEnd(start)).toEqual(new Date(2027, 3, 3, 9, 30));
    expect(trialReminder(start)).toEqual(new Date(2027, 2, 31, 9, 30));
  });
});
