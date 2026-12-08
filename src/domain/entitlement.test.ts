import { describe, expect, it } from 'vitest';
import { addDays } from './dates';
import {
  ALL_FEATURES,
  canUse,
  type Entitlement,
  FEATURES,
  FREE_ENTITLEMENT,
  formatPounds,
  isFeature,
  isPremium,
  PAYWALL_REASONS,
  paywallPath,
  PREMIUM_FEATURES,
  PRICES,
  sanitizeEntitlement,
  USER_OWNED,
  yearlyPerMonth,
  yearlySaving,
  yearlySavingPercent,
} from './entitlement';
import { computeStreak, maxStreakFreezes } from './habit';
import { pathLessonAllowance } from './path';
import { progressAccess } from './progress';
import { reviewAllowance } from './review';

const NOW = new Date('2026-12-08T09:00:00Z');
const PREMIUM: Entitlement = { premium: true, plan: 'monthly', source: 'mock', verifiedAt: NOW.toISOString() };

describe('canUse: every feature, free and premium', () => {
  for (const feature of ALL_FEATURES) {
    const tier = FEATURES[feature];
    it(`${feature} (${tier})`, () => {
      expect(canUse(feature, PREMIUM, NOW)).toBe(true);
      expect(canUse(feature, FREE_ENTITLEMENT, NOW)).toBe(tier === 'free');
      expect(canUse(feature, null, NOW)).toBe(tier === 'free');
      expect(canUse(feature, { ...PREMIUM, expiresAt: '2026-12-01T00:00:00Z' }, NOW)).toBe(tier === 'free');
    });
  }

  it('never gates what the user owns', () => {
    expect(USER_OWNED).toEqual(expect.arrayContaining(['journal', 'backupAndExport']));
    for (const f of USER_OWNED) {
      expect(FEATURES[f]).toBe('free');
      expect(canUse(f, FREE_ENTITLEMENT, NOW)).toBe(true);
    }
  });

  it('matches roadmap §4: exactly these are premium', () => {
    expect([...PREMIUM_FEATURES].sort()).toEqual(['allUnits', 'detailedStats', 'extraFreezes', 'topicDrills', 'unlimitedLessons', 'unlimitedReview', 'weakestFirst']);
  });

  it('gives every premium feature a paywall reason, and only those', () => {
    for (const f of ALL_FEATURES) expect(PAYWALL_REASONS[f] !== undefined).toBe(FEATURES[f] === 'premium');
    expect(PAYWALL_REASONS.unlimitedReview).toBe('Unlimited review is part of Premium');
  });
});

describe('isPremium', () => {
  it('is premium until its end, if any', () => {
    expect(isPremium(PREMIUM, NOW)).toBe(true);
    expect(isPremium({ ...PREMIUM, expiresAt: '2026-12-09T00:00:00Z' }, NOW)).toBe(true);
    expect(isPremium({ ...PREMIUM, expiresAt: NOW.toISOString() }, NOW)).toBe(false);
    expect(isPremium(FREE_ENTITLEMENT, NOW)).toBe(false);
    expect(isPremium(undefined, NOW)).toBe(false);
  });
});

describe('sanitizeEntitlement', () => {
  it('keeps a valid entitlement', () => {
    expect(sanitizeEntitlement({ ...PREMIUM, expiresAt: '2027-01-08T09:00:00Z' })).toEqual({ ...PREMIUM, expiresAt: '2027-01-08T09:00:00Z' });
  });
  it('treats anything doubtful as free', () => {
    for (const raw of [null, 'premium', [], { premium: 'yes', source: 'mock' }, { premium: true }, { premium: true, source: 'none' }, { premium: true, source: 'hack' }]) {
      expect(sanitizeEntitlement(raw)).toEqual(FREE_ENTITLEMENT);
    }
  });
  it('drops bad optional fields', () => {
    expect(sanitizeEntitlement({ premium: true, source: 'stripe', plan: 'weekly', expiresAt: 'soon', verifiedAt: 3 })).toEqual({ premium: true, source: 'stripe' });
  });
});

describe('prices', () => {
  it('are £4.99 a month and £34.99 a year', () => {
    expect(formatPounds(PRICES.monthly)).toBe('£4.99');
    expect(formatPounds(PRICES.yearly)).toBe('£34.99');
  });
  it('state the yearly saving and monthly equivalent without overstating either', () => {
    // 12 × £4.99 = £59.88; £59.88 − £34.99 = £24.89; 24.89 / 59.88 = 41.57%.
    expect(PRICES.monthly * 12).toBe(5988);
    expect(formatPounds(yearlySaving())).toBe('£24.89');
    expect(yearlySavingPercent()).toBe(41); // rounded down, never up to 42
    // £34.99 / 12 = £2.9158…: rounded up, so the yearly plan never looks cheaper than it is.
    expect(formatPounds(yearlyPerMonth())).toBe('£2.92');
    expect(yearlyPerMonth() * 12).toBeGreaterThanOrEqual(PRICES.yearly);
    expect((yearlyPerMonth() - 1) * 12).toBeLessThan(PRICES.yearly);
  });
  it('never shows a negative saving', () => {
    expect(yearlySaving({ monthly: 100, yearly: 1500 })).toBe(0);
    expect(yearlySavingPercent({ monthly: 100, yearly: 1500 })).toBe(0);
  });
  it('handles a zero price without dividing by zero', () => {
    expect(yearlySavingPercent({ monthly: 0, yearly: 0 })).toBe(0);
  });
});

describe('paywallPath', () => {
  it('carries only the feature id', () => {
    expect(paywallPath()).toBe('/premium');
    expect(paywallPath('detailedStats')).toBe('/premium?from=detailedStats');
    expect(isFeature('detailedStats')).toBe(true);
    expect(isFeature('toString')).toBe(false);
  });
});

describe('the gates follow the entitlement', () => {
  const premium = (e: Entitlement | null) => isPremium(e, NOW);
  it('review, path, freezes and stats', () => {
    for (const [e, on] of [
      [PREMIUM, true],
      [FREE_ENTITLEMENT, false],
    ] as const) {
      expect(reviewAllowance({ due: 9, reviewedToday: 5, unlimited: canUse('unlimitedReview', e, NOW) }).take).toBe(on ? 9 : 0);
      expect(pathLessonAllowance(canUse('unlimitedLessons', e, NOW), 2).canStartNew).toBe(on);
      expect(maxStreakFreezes(canUse('extraFreezes', e, NOW))).toBe(on ? 3 : 1);
      expect(progressAccess(canUse('detailedStats', e, NOW)).detailedStats).toBe(on);
      expect(premium(e)).toBe(on);
    }
  });
});

describe('downgrade', () => {
  const TODAY = '2026-12-08';
  const run = (end: string, n: number) => Array.from({ length: n }, (_, i) => addDays(end, -i));

  it('clamps held freezes to the free limit, and keeps days already covered', () => {
    // 28 days of practice: 3 freezes held with Premium.
    expect(computeStreak(run(TODAY, 28), { frozenDays: [], settledThrough: null }, TODAY, maxStreakFreezes(true)).freezesHeld).toBe(3);
    // Premium ends: the same history holds 1.
    expect(computeStreak(run(TODAY, 28), { frozenDays: [], settledThrough: null }, TODAY, maxStreakFreezes(false)).freezesHeld).toBe(1);
    // Two days covered while Premium: still covered after it ends, so the streak stands.
    const days = [...run('2026-12-05', 25), '2026-12-08'];
    const ledger = { frozenDays: ['2026-12-06', '2026-12-07'], settledThrough: '2026-12-07' };
    const after = computeStreak(days, ledger, TODAY, maxStreakFreezes(false));
    expect(after.streak).toBe(26);
    expect(after.frozenInRun).toEqual(['2026-12-06', '2026-12-07']);
  });

  it('lets a started path lesson finish and keeps the daily free review', () => {
    // The limit only stops new rounds (LearnScreen checks `roundStarted` first).
    expect(pathLessonAllowance(false, 5)).toMatchObject({ canStartNew: false, remaining: 0 });
    expect(reviewAllowance({ due: 9, reviewedToday: 0, unlimited: false }).take).toBe(5);
  });
});
