import { describe, expect, it } from 'vitest';
import { LIBRARY_EDITIONS, getDailyProverbId, getProverb } from '../content/library';
import { SCENARIOS } from '../content/scenarios';
import { getDailyScenario, listScenarios } from '../content/scenarioLibrary';
import { TOPICS } from '../content/topics';
import { addDays } from './dates';
import {
  displayOptions,
  journalStarter,
  recordJournalPrompted,
  recordSelection,
  recordViewed,
  selectDailyScenario,
} from './scenarios';
import type { Scenario } from './types';

const words = (s: string) => s.trim().split(/\s+/).length;

describe('scenario library', () => {
  it('has at least 15 scenarios with unique, stable IDs', () => {
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(15);
    expect(new Set(SCENARIOS.map((s) => s.id)).size).toBe(SCENARIOS.length);
    for (const s of SCENARIOS) expect(s.id).toMatch(/^sc-[a-z0-9-]+$/);
  });

  it('links every scenario to a proverb that exists in the library', () => {
    for (const s of SCENARIOS) expect(getProverb(s.proverbId), `${s.id} → ${s.proverbId}`).toBeDefined();
  });

  it('gives every scenario three distinct, complete options', () => {
    const topicIds = new Set(TOPICS.map((t) => t.id));
    for (const s of SCENARIOS) {
      expect(s.options.map((o) => o.id).sort()).toEqual(['a', 'b', 'c']);
      for (const o of s.options) {
        expect(o.label && o.detail).toBeTruthy();
        expect(words(o.feedback), `${s.id}/${o.id} feedback`).toBeGreaterThanOrEqual(35);
        expect(words(o.feedback), `${s.id}/${o.id} feedback`).toBeLessThanOrEqual(100);
        expect(o.feedback).not.toMatch(/\b(correct answer|wrong answer|incorrect)\b/i);
      }
      expect(words(s.situation)).toBeLessThanOrEqual(50);
      expect(words(s.wiserPath)).toBeLessThanOrEqual(100);
      expect(s.connection && s.followUp && s.question).toBeTruthy();
      expect(s.alignedOptionId === null || ['a', 'b', 'c'].includes(s.alignedOptionId)).toBe(true);
      for (const t of s.topics) expect(topicIds.has(t)).toBe(true);
    }
  });

  it('covers a broad range of topics and includes context-dependent scenarios', () => {
    const topics = new Set(SCENARIOS.flatMap((s) => s.topics));
    for (const t of ['work', 'money', 'speech', 'relationships', 'emotions', 'humility', 'integrity', 'decisions'] as const) {
      expect(topics.has(t), t).toBe(true);
    }
    expect(SCENARIOS.some((s) => s.alignedOptionId === null)).toBe(true);
  });

  it('keeps shipped scenario IDs in their original order (append new scenarios to the end)', () => {
    // Progress records reference these IDs and daily selection depends on their order.
    const shipped = [
      'sc-unfair-criticism',
      'sc-mistake-nobody-saw',
      'sc-pay-later',
      'sc-office-gossip',
      'sc-job-offer',
      'sc-heated-message',
      'sc-new-crowd',
      'sc-launch-now',
      'sc-the-promotion',
      'sc-shared-credit',
      'sc-friends-plan',
      'sc-jumping-to-fix',
      'sc-forgotten-birthday',
      'sc-saying-yes',
      'sc-hot-tip',
      'sc-overlooked-voice',
      'sc-online-argument',
      'sc-bad-builder',
      'sc-performance-review',
      'sc-friends-news',
      'sc-rounding-hours',
      'sc-sure-thing',
      'sc-after-the-rejection',
      'sc-loan-request',
      'sc-difficult-neighbour',
      'sc-cleaner-pay',
      'sc-reference-request',
      'sc-good-enough-report',
      'sc-commission-mismatch',
      'sc-something-not-right',
      'sc-nobody-checking',
      'sc-rushed-repairs',
      'sc-late-night-scroll',
      'sc-joke-that-stung',
      'sc-new-rota',
      'sc-offer-not-signed',
      'sc-night-before-interview',
      'sc-car-with-a-fault',
      'sc-going-fine',
      'sc-birthday-money',
      'sc-overdue-thank-you',
      'sc-two-clients',
      'sc-friday-night-invite',
      'sc-chores-conversation',
      // S14 batch 2: scenarios for new studies
      'sc-urgent-bank-message',
      'sc-honest-opinion',
      'sc-group-chat-row',
      'sc-holiday-handover',
      'sc-neighbour-hard-month',
      'sc-snow-warning',
    ];
    expect(SCENARIOS.slice(0, shipped.length).map((s) => s.id)).toEqual(shipped);
  });

  it('gives six S14 batch 2 studies an apply item, without adding a theme to “A scenario in every theme”', () => {
    const batch2 = SCENARIOS.slice(SCENARIOS.findIndex((s) => s.id === 'sc-urgent-bank-message'));
    expect(batch2.map((s) => s.proverbId)).toEqual(['prov-14-15', 'prov-24-26', 'prov-26-17', 'prov-18-9', 'prov-21-13', 'prov-22-3']);
    // Each is the first scenario for its study, so the study gains an apply item in lessons.
    for (const s of batch2) expect(SCENARIOS.filter((other) => other.proverbId === s.proverbId), s.id).toEqual([s]);
    // The achievement asks for a scenario in every theme the library covers; a new theme would move the goalposts.
    const earlier = new Set(SCENARIOS.slice(0, SCENARIOS.length - batch2.length).flatMap((s) => s.topics));
    for (const s of batch2) for (const t of s.topics) expect(earlier.has(t), `${s.id} → ${t}`).toBe(true);
  });

  it('quotes Scripture in connections only as it appears in the translation', () => {
    // Rule: text in “double quotes” inside a scenario's connection is Scripture from the linked
    // proverb, so it must be the translation's own words. Quotes are matched as whole words, and
    // an ellipsis (…) may join separate fragments of the verse.
    const wordsOf = (text: string) =>
      ` ${text.replace(/[‘’]/g, "'").toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim()} `;
    for (const s of SCENARIOS) {
      const verse = wordsOf(getProverb(s.proverbId)?.text ?? '');
      const quotes = [...s.connection.matchAll(/“([^”]+)”|"([^"]+)"/g)].map((m) => m[1] ?? m[2] ?? '');
      for (const quote of quotes) {
        for (const fragment of quote.split('…').filter((f) => f.trim())) {
          expect(verse, `${s.id} quotes “${fragment}”`).toContain(wordsOf(fragment));
        }
      }
    }
  });

  it('phrases every follow-up as a question', () => {
    for (const s of SCENARIOS) expect(s.followUp.trim(), s.id).toMatch(/\?$/);
  });

  it('displays options in a stable order that varies across the library', () => {
    const positions = new Set<number>();
    for (const s of SCENARIOS) {
      const shown = displayOptions(s);
      expect(shown.map((o) => o.id).sort()).toEqual(['a', 'b', 'c']);
      expect(displayOptions(s)).toEqual(shown);
      if (s.alignedOptionId) positions.add(shown.findIndex((o) => o.id === s.alignedOptionId));
    }
    expect(positions.size).toBe(3);
  });

  it('does not show the most aligned option in one position too often', () => {
    // Keeps the considered response from becoming guessable by position.
    const counts = [0, 0, 0];
    for (const s of SCENARIOS) {
      if (!s.alignedOptionId) continue;
      const position = displayOptions(s).findIndex((o) => o.id === s.alignedOptionId);
      expect(position, s.id).toBeGreaterThanOrEqual(0);
      counts[position]! += 1;
    }
    const total = counts.reduce((a, b) => a + b, 0);
    // When this test was added the split was 14 / 9 / 10. Half is the line where position starts to give the answer away.
    for (const n of counts) expect(n / total).toBeLessThanOrEqual(0.5);
  });
});

describe('daily scenario selection', () => {
  it('is deterministic for a date', () => {
    const a = getDailyScenario('2026-11-01', getDailyProverbId('2026-11-01'));
    const b = getDailyScenario('2026-11-01', getDailyProverbId('2026-11-01'));
    expect(a).toEqual(b);
  });

  it('prefers a scenario linked to the day’s proverb', () => {
    for (const s of SCENARIOS) {
      const result = getDailyScenario('2026-11-01', s.proverbId);
      expect(result.matchesProverb).toBe(true);
      expect(result.scenario.proverbId).toBe(s.proverbId);
    }
  });

  it('falls back to the wider library, flagged as not matching, when the proverb has no scenario', () => {
    const unlinked = 'prov-4-23';
    expect(SCENARIOS.some((s) => s.proverbId === unlinked)).toBe(false);
    const result = getDailyScenario('2026-11-01', unlinked);
    expect(result.matchesProverb).toBe(false);
    expect(listScenarios()).toContain(result.scenario);
  });

  it('never repeats a scenario on consecutive days across several years', () => {
    let prev = getDailyScenario('2024-01-01', getDailyProverbId('2024-01-01')).scenario.id;
    for (let i = 1; i < 1500; i++) {
      const date = addDays('2024-01-01', i);
      const next = getDailyScenario(date, getDailyProverbId(date)).scenario.id;
      expect(next, date).not.toBe(prev);
      prev = next;
    }
  });

  it('uses a good spread of the library', () => {
    // Over a year from the newest edition, when every linked proverb is in the daily rotation.
    const from = LIBRARY_EDITIONS[LIBRARY_EDITIONS.length - 1]!.from;
    const seen = new Set<string>();
    for (let i = 0; i < 365; i++) {
      const date = addDays(from, i);
      seen.add(getDailyScenario(date, getDailyProverbId(date)).scenario.id);
    }
    expect(seen.size).toBe(SCENARIOS.length);
    // Before the newest edition, its six scenarios' proverbs are not yet in the rotation, so a few may not come up.
    const earlier = new Set<string>();
    for (let i = 0; i < 365; i++) {
      const date = addDays('2026-01-01', i);
      earlier.add(getDailyScenario(date, getDailyProverbId(date)).scenario.id);
    }
    expect(earlier.size).toBeGreaterThanOrEqual(SCENARIOS.length - 6);
  });

  it('rotates between several scenarios linked to the same proverb', () => {
    const base = SCENARIOS[0] as Scenario;
    const twin: Scenario = { ...base, id: 'sc-twin' };
    const lib = [base, twin];
    const ids = new Set(Array.from({ length: 6 }, (_, i) => selectDailyScenario(lib, addDays('2026-11-01', i), () => base.proverbId).scenario.id));
    expect(ids).toEqual(new Set([base.id, 'sc-twin']));
  });

  it('rejects an empty library', () => {
    expect(() => selectDailyScenario([], '2026-11-01', () => 'x')).toThrow();
  });
});

describe('answer handling', () => {
  const scenario = SCENARIOS[0] as Scenario;
  const t1 = new Date('2026-11-01T09:00:00Z');
  const t2 = new Date('2026-11-03T10:00:00Z');

  it('records a first selection as completed today', () => {
    const p = recordSelection(undefined, scenario, 'b', t1, '2026-11-01');
    expect(p).toMatchObject({
      scenarioId: scenario.id,
      proverbId: scenario.proverbId,
      selectedOptionId: 'b',
      viewedOptionIds: ['b'],
      completed: true,
      completedOn: '2026-11-01',
      completedAt: t1.toISOString(),
      journalPrompted: false,
    });
  });

  it('lets the user change their mind without losing the original completion date', () => {
    const first = recordSelection(undefined, scenario, 'b', t1, '2026-11-01');
    const changed = recordSelection(first, scenario, 'a', t2, '2026-11-03');
    expect(changed.selectedOptionId).toBe('a');
    expect(changed.viewedOptionIds).toEqual(['b', 'a']);
    expect(changed.completedOn).toBe('2026-11-01');
    expect(changed.completedAt).toBe(t1.toISOString());
    expect(changed.updatedAt).toBe(t2.toISOString());
  });

  it('tracks alternatives viewed and the journal hand-off', () => {
    const p = recordSelection(undefined, scenario, 'b', t1, '2026-11-01');
    const viewed = recordViewed(recordViewed(p, 'c', t2), 'c', t2);
    expect(viewed.viewedOptionIds).toEqual(['b', 'c']);
    expect(recordJournalPrompted(viewed, t2).journalPrompted).toBe(true);
  });

  it('rejects unknown options', () => {
    expect(() => recordSelection(undefined, scenario, 'z' as never, t1, '2026-11-01')).toThrow();
  });

  it('builds a short journal starter from the follow-up question', () => {
    const text = journalStarter(scenario);
    expect(text).toContain(scenario.followUp);
    expect(text.endsWith('\n\n')).toBe(true);
  });
});
