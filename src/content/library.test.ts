import { describe, expect, it } from 'vitest';
import { STUDIES } from './studies';
import { STUDY_IDS, chosenForTopic, getDailyProverbId, getProverb, listProverbs } from './library';
import { getDailyScenario, getScenario } from './scenarioLibrary';
import { addDays } from '../domain/dates';
import { referenceId } from '../domain/reference';
import { getVerseText } from './translations';
import { TOPICS } from './topics';

describe('content library', () => {
  it('has at least 30 distinct studies', () => {
    expect(STUDIES.length).toBeGreaterThanOrEqual(30);
    expect(new Set(STUDY_IDS).size).toBe(STUDY_IDS.length);
  });

  it('keeps shipped study IDs in their original order (append-only)', () => {
    // Daily selection and journal entries depend on these IDs and their order.
    // New studies go at the END; never rename, reorder, remove or reuse one.
    const shipped = [
      'prov-3-5-6', 'prov-1-7', 'prov-4-23', 'prov-15-1', 'prov-27-17', 'prov-16-18', 'prov-18-21',
      'prov-6-6-8', 'prov-10-4', 'prov-10-9', 'prov-11-2', 'prov-12-1', 'prov-12-15', 'prov-12-18',
      'prov-12-25', 'prov-13-20', 'prov-14-29', 'prov-14-30', 'prov-15-22', 'prov-16-3', 'prov-16-9',
      'prov-16-32', 'prov-17-17', 'prov-17-22', 'prov-18-13', 'prov-19-11', 'prov-20-5', 'prov-22-1',
      'prov-22-6', 'prov-22-7', 'prov-25-11', 'prov-25-28', 'prov-26-4-5', 'prov-27-1', 'prov-27-6',
      'prov-28-13', 'prov-29-25', 'prov-30-8-9', 'prov-31-8-9', 'prov-3-27', 'prov-13-11', 'prov-19-2',
      'prov-20-22', 'prov-23-4-5', 'prov-29-11',
      // Batch 1 (2026-12)
      'prov-11-1', 'prov-14-31', 'prov-21-3', 'prov-11-24-25', 'prov-22-29', 'prov-24-16', 'prov-28-6',
      'prov-24-11-12', 'prov-25-21-22', 'prov-14-12',
      // Batch 2 (2026-12): work, money and justice
      'prov-14-23', 'prov-21-5', 'prov-27-23-24', 'prov-24-27', 'prov-16-8', 'prov-15-16-17', 'prov-29-7',
      'prov-22-22-23',
      // S14 batch 1 (2026-12): content growth
      'prov-3-11-12', 'prov-9-8', 'prov-10-12', 'prov-13-12', 'prov-16-24', 'prov-17-28', 'prov-18-17',
      'prov-18-24', 'prov-19-17', 'prov-20-1', 'prov-22-24-25', 'prov-24-17-18', 'prov-24-33-34', 'prov-26-20',
      'prov-27-2', 'prov-28-1', 'prov-29-18', 'prov-30-5', 'prov-31-4-5', 'prov-31-30',
      // S14 batch 2 (2026-12): content growth
      'prov-1-10', 'prov-2-6', 'prov-3-9-10', 'prov-4-25-27', 'prov-5-21', 'prov-6-16-19', 'prov-8-11',
      'prov-12-11', 'prov-12-22', 'prov-13-24', 'prov-14-15', 'prov-16-2', 'prov-17-15', 'prov-18-9',
      'prov-18-10', 'prov-21-13', 'prov-22-3', 'prov-23-10-11', 'prov-24-3-4', 'prov-24-26', 'prov-26-11',
      'prov-26-17', 'prov-28-20', 'prov-30-32-33', 'prov-31-25-26',
    ];
    expect(STUDY_IDS.slice(0, shipped.length)).toEqual(shipped);
  });

  it('phrases every reflection prompt as a question', () => {
    for (const s of STUDIES) {
      for (const key of ['understand', 'reflect', 'act'] as const) {
        expect(s.prompts[key].trim().endsWith('?'), `${s.id} ${key} prompt`).toBe(true);
      }
    }
  });

  it('uses IDs that match their references', () => {
    for (const s of STUDIES) expect(s.id).toBe(referenceId(s));
  });

  it('resolves every study to verbatim translation text', () => {
    for (const p of listProverbs()) {
      expect(p.verses.length).toBeGreaterThan(0);
      for (const v of p.verses) expect(v.text).toBe(getVerseText('web', p.chapter, v.number));
    }
  });

  it('has complete, reasonably concise study material', () => {
    const topicIds = new Set(TOPICS.map((t) => t.id));
    for (const s of STUDIES) {
      const words = s.meaning.split(/\s+/).length;
      expect(words, `${s.id} meaning length`).toBeGreaterThanOrEqual(40);
      expect(words, `${s.id} meaning length`).toBeLessThanOrEqual(110);
      expect(s.practice.length).toBeGreaterThan(20);
      expect(s.prompts.understand && s.prompts.reflect && s.prompts.act).toBeTruthy();
      expect(s.topics.length).toBeGreaterThan(0);
      for (const t of s.topics) expect(topicIds.has(t)).toBe(true);
    }
  });

  it('includes the full Book of Proverbs text', () => {
    expect(getVerseText('web', 1, 1)).toMatch(/^The proverbs of Solomon/);
    expect(getVerseText('web', 31, 31)).toBeDefined();
    expect(getProverb('prov-3-5-6')?.text).toBe(
      'Trust in Yahweh with all your heart, and don’t lean on your own understanding. In all your ways acknowledge him, and he will make your paths straight.',
    );
  });

  it('returns undefined for unknown ids', () => {
    expect(getProverb('prov-99-1')).toBeUndefined();
  });
});

describe('daily selection with focus areas', () => {
  it('threads focus through the proverb and the scenario lookback', () => {
    const focus = ['money', 'work'] as const;
    for (let i = 0; i < 60; i++) {
      const d = addDays('2026-03-01', i);
      const id = getDailyProverbId(d, [...focus]);
      expect(getDailyProverbId(d, ['work', 'money'])).toBe(id); // order doesn't matter
      const { scenario, matchesProverb } = getDailyScenario(d, id, [...focus]);
      expect(getScenario(scenario.id)).toBeDefined();
      if (matchesProverb) expect(scenario.proverbId).toBe(id);
    }
    expect(getDailyProverbId('2026-03-01')).toBe(getDailyProverbId('2026-03-01', []));
  });

  it('rests a proverb for three weeks before it comes back, for every choice of areas', () => {
    const topics = TOPICS.map((t) => t.id);
    const choices = topics.flatMap((a, i) => [
      [a],
      ...topics.slice(i + 1).flatMap((b, j) => [[a, b], ...topics.slice(i + j + 2).map((c) => [a, b, c])]),
    ]);
    expect(choices).toHaveLength(12 + 66 + 220);

    const tooSoon: string[] = [];
    for (const focus of choices) {
      const lastShown = new Map<string, number>();
      // The three weeks before the rule began count too: nobody meets a proverb from those days again straight after.
      for (let i = -21; i < 200; i++) {
        const day = addDays('2027-01-01', i);
        const id = getDailyProverbId(day, focus);
        const gap = i - (lastShown.get(id) ?? -Infinity);
        if (i >= 0 && gap <= 21) tooSoon.push(`${focus.join('+')}: ${id} on ${day}, ${gap} days after the last time`);
        lastShown.set(id, i);
      }
    }
    expect(tooSoon).toEqual([]);
  });

  it('changes no day before the longer rest began', () => {
    // As the app picked them before the rule was added. If these change, so do days people have already seen.
    const days = Array.from({ length: 12 }, (_, i) => addDays('2026-12-20', i));
    // Even the kind of repeat the longer rest is there to stop: 17:28, four days apart.
    expect(days.map((d) => getDailyProverbId(d, ['wisdom']))).toEqual([
      'prov-22-6', 'prov-22-3', 'prov-20-5', 'prov-17-28', 'prov-9-8', 'prov-19-2',
      'prov-24-27', 'prov-17-28', 'prov-14-29', 'prov-21-3', 'prov-4-23', 'prov-24-3-4',
    ]);
    expect(days.map((d) => getDailyProverbId(d, ['faith']))).toEqual([
      'prov-22-6', 'prov-15-16-17', 'prov-3-9-10', 'prov-17-28', 'prov-5-21', 'prov-30-8-9',
      'prov-24-27', 'prov-20-22', 'prov-3-5-6', 'prov-21-3', 'prov-31-30', 'prov-16-3',
    ]);
    expect(days.map((d) => getDailyProverbId(d, ['decisions', 'work', 'money']))).toEqual([
      'prov-22-6', 'prov-16-9', 'prov-26-4-5', 'prov-17-28', 'prov-22-7', 'prov-28-6',
      'prov-24-27', 'prov-12-11', 'prov-22-3', 'prov-21-3', 'prov-4-25-27', 'prov-23-10-11',
    ]);
  });
});

describe('chosenForTopic', () => {
  const days = Array.from({ length: 60 }, (_, i) => addDays('2027-01-01', i));

  it('names a chosen area the study covers, and only on the days the areas chose it', () => {
    const focus = ['speech', 'money'] as const;
    const named = days.filter((d) => {
      const id = getDailyProverbId(d, focus);
      const topic = chosenForTopic(d, id, focus);
      if (topic) expect(focus).toContain(topic);
      if (topic) expect(getProverb(id)?.topics).toContain(topic);
      return topic !== null;
    });
    // Two days in three draw from the areas; the third is the whole library, even when it happens to match.
    expect(named).toHaveLength(40);
  });

  it('says nothing without focus areas, or for a proverb kept from before they changed', () => {
    for (const d of days) {
      expect(chosenForTopic(d, getDailyProverbId(d), [])).toBeNull();
      const kept = getDailyProverbId(d);
      if (kept !== getDailyProverbId(d, ['money'])) expect(chosenForTopic(d, kept, ['money'])).toBeNull();
    }
  });
});
