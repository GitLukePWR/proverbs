/**
 * Wize Premium: what a user is entitled to, which features that opens, and
 * the prices. Pure, so the same rules serve the web app now and a native
 * app later (where App Store purchases would be one more `source`).
 *
 * The free/premium line (roadmap §4, `vision.md` §3) is drawn in ONE place,
 * `FEATURES`. Everything a user owns (journal, reflections, backup, export,
 * their own data) is listed as free and can never be gated: a test checks it.
 */

export type Plan = 'monthly' | 'yearly';
export const PLANS: readonly Plan[] = ['monthly', 'yearly'];
export const isPlan = (v: unknown): v is Plan => v === 'monthly' || v === 'yearly';

/** Where an entitlement came from. `none` is the free plan. */
export type EntitlementSource = 'none' | 'mock' | 'stripe' | 'app-store';
const SOURCES: readonly EntitlementSource[] = ['none', 'mock', 'stripe', 'app-store'];

export interface Entitlement {
  premium: boolean;
  plan?: Plan;
  source: EntitlementSource;
  /** ISO time Premium ends, if known (a cancelled subscription runs to the end of its period). */
  expiresAt?: string;
  /** True during a free trial: Premium stops at `expiresAt` unless it becomes a paid plan. */
  trial?: true;
  /** ISO time the entitlement was last confirmed by its source. */
  verifiedAt?: string;
}

export const FREE_ENTITLEMENT: Entitlement = Object.freeze({ premium: false, source: 'none' }) as Entitlement;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isIsoTime = (v: unknown): v is string => typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v));

/** Coerce anything into a valid entitlement; anything doubtful is the free plan. */
export function sanitizeEntitlement(raw: unknown): Entitlement {
  if (!isObject(raw) || raw.premium !== true) return FREE_ENTITLEMENT;
  const source = SOURCES.includes(raw.source as EntitlementSource) ? (raw.source as EntitlementSource) : 'none';
  if (source === 'none') return FREE_ENTITLEMENT;
  const out: Entitlement = { premium: true, source };
  if (isPlan(raw.plan)) out.plan = raw.plan;
  if (isIsoTime(raw.expiresAt)) out.expiresAt = raw.expiresAt;
  // A trial always has an end: without one it is not a trial.
  if (raw.trial === true && out.expiresAt) out.trial = true;
  if (isIsoTime(raw.verifiedAt)) out.verifiedAt = raw.verifiedAt;
  return out;
}

/** Whether an entitlement gives Premium at `now`: premium, and not past its end. */
export function isPremium(entitlement: Entitlement | null | undefined, now: Date = new Date()): boolean {
  if (!entitlement || entitlement.premium !== true) return false;
  if (entitlement.expiresAt && Date.parse(entitlement.expiresAt) <= now.getTime()) return false;
  return true;
}

/* ------------------------------------------------------------------ */
/* The free trial                                                      */
/* ------------------------------------------------------------------ */

export const TRIAL_DAYS = 14;
export const TRIAL_ENDED_MESSAGE = 'Your free trial has ended. You’re on Free, and everything you’ve done is kept.';
/** A paid trial is followed by a payment, so a reminder goes out this many days before it ends. */
export const TRIAL_REMINDER_DAYS = 3;

/** What the offer in onboarding is: a preview with no payment, or a trial that becomes a paid plan. */
export type OfferForm = 'preview' | 'paid';

/** The app's own addresses for the pages a paid trial must link to. */
export interface OfferLinks {
  terms: string;
  privacy: string;
}

/**
 * The switch for the paid trial. Null until those pages exist and everything
 * under "Free trial" in docs/payments-setup.md is done. While it is null a
 * real provider offers no trial at all, whatever it says it can do.
 */
export const OFFER_LINKS: OfferLinks | null = null;

export const offerForm = (demo: boolean, links: OfferLinks | null = OFFER_LINKS): OfferForm | null => (demo ? 'preview' : links ? 'paid' : null);

/** When a trial started now ends: the same time of day, `TRIAL_DAYS` later. */
export function trialEnd(start: Date): Date {
  const end = new Date(start);
  end.setDate(end.getDate() + TRIAL_DAYS);
  return end;
}

/** When the reminder for a trial goes out. */
export function trialReminder(start: Date): Date {
  const day = trialEnd(start);
  day.setDate(day.getDate() - TRIAL_REMINDER_DAYS);
  return day;
}

/** The price line for a plan, e.g. "£4.99 a month". */
export const planPrice = (plan: Plan) => `${formatPounds(PRICES[plan])} a ${plan === 'monthly' ? 'month' : 'year'}`;

/** Whether this is a trial whose time is up. */
export const trialExpired = (e: Entitlement, now: Date = new Date()): boolean => e.trial === true && !isPremium(e, now);

/* ------------------------------------------------------------------ */
/* Features                                                            */
/* ------------------------------------------------------------------ */

export type Feature =
  // Premium (roadmap §4)
  | 'unlimitedLessons'
  | 'allUnits'
  | 'unlimitedReview'
  | 'weakestFirst'
  | 'topicDrills'
  | 'extraFreezes'
  | 'detailedStats'
  // Free, always: listed so the rule is explicit and tested
  | 'todaysSession'
  | 'journal'
  | 'backupAndExport'
  | 'dailyReview'
  | 'streakAndGoal'
  | 'progressSummary'
  | 'achievements'
  | 'chaptersAndSearch';

export type Tier = 'free' | 'premium';

/** The one map of what each feature needs. */
export const FEATURES: Readonly<Record<Feature, Tier>> = {
  unlimitedLessons: 'premium',
  allUnits: 'premium',
  unlimitedReview: 'premium',
  weakestFirst: 'premium',
  topicDrills: 'premium',
  extraFreezes: 'premium',
  detailedStats: 'premium',
  todaysSession: 'free',
  journal: 'free',
  backupAndExport: 'free',
  dailyReview: 'free',
  streakAndGoal: 'free',
  progressSummary: 'free',
  achievements: 'free',
  chaptersAndSearch: 'free',
};

export const ALL_FEATURES = Object.keys(FEATURES) as Feature[];
export const PREMIUM_FEATURES = ALL_FEATURES.filter((f) => FEATURES[f] === 'premium');
/** What a user owns. Never gated, whatever the map says. */
export const USER_OWNED: readonly Feature[] = ['journal', 'backupAndExport'];

export const isFeature = (v: unknown): v is Feature => typeof v === 'string' && Object.prototype.hasOwnProperty.call(FEATURES, v);

/** Whether this entitlement may use a feature. */
export function canUse(feature: Feature, entitlement: Entitlement | null | undefined, now: Date = new Date()): boolean {
  if (USER_OWNED.includes(feature)) return true;
  if (FEATURES[feature] === 'free') return true;
  return isPremium(entitlement, now);
}

/* ------------------------------------------------------------------ */
/* Prices and copy                                                     */
/* ------------------------------------------------------------------ */

/** Prices in pence (GBP, VAT included as UK consumer prices are). */
export const PRICES: Readonly<Record<Plan, number>> = { monthly: 499, yearly: 3499 };

export const formatPounds = (pence: number): string => `£${(pence / 100).toFixed(2)}`;

/** What the yearly plan saves against twelve monthly payments, in pence (never negative). */
export function yearlySaving(prices: Readonly<Record<Plan, number>> = PRICES): number {
  return Math.max(0, prices.monthly * 12 - prices.yearly);
}

/**
 * The yearly saving as a whole percentage, rounded DOWN so it is never
 * overstated (£34.99 against £59.88 is 41.57%, so 41).
 */
export function yearlySavingPercent(prices: Readonly<Record<Plan, number>> = PRICES): number {
  const twelve = prices.monthly * 12;
  if (twelve <= 0) return 0;
  return Math.floor((yearlySaving(prices) / twelve) * 100);
}

/**
 * The yearly plan per month, rounded UP to the penny, so the monthly
 * equivalent is never understated (£34.99 / 12 = £2.9158…, so £2.92).
 */
export const yearlyPerMonth = (prices: Readonly<Record<Plan, number>> = PRICES): number => Math.ceil(prices.yearly / 12);

export const PLAN_LABELS: Readonly<Record<Plan, string>> = { monthly: 'Monthly', yearly: 'Yearly' };

/** What Premium adds, in the order the paywall lists it (roadmap §4). */
export const PREMIUM_BENEFITS: readonly { title: string; detail: string }[] = [
  { title: 'Unlimited lessons', detail: 'Practise any proverb, any time, beyond today’s lesson.' },
  { title: 'Every lesson on the path, whenever you like', detail: 'Practise every unit in Learn, not just today’s. Journeys in Explore stay free to read.' },
  { title: 'Advanced review', detail: 'Review as much as you like, weakest first, or drill one topic.' },
  { title: 'Up to 3 streak freezes', detail: 'Hold three at once, so a busy week doesn’t break your run.' },
  { title: 'Detailed stats', detail: 'XP over time, mastery by topic, accuracy, a practice calendar and your reflection themes.' },
];

/** What stays free, always. */
export const FREE_FOREVER: readonly string[] = [
  'Today’s guided session, every day, including its lesson',
  'Your journal, reflections, backup and export',
  'Review of up to 5 proverbs a day',
  'Your streak, one streak freeze and your daily goal',
  'Level, XP, a progress summary and every achievement',
  'All 31 chapters, every journey to read, search and saved proverbs',
];

/** Why the paywall was opened: one line naming the feature, shown at the top. */
export const PAYWALL_REASONS: Readonly<Partial<Record<Feature, string>>> = {
  unlimitedLessons: 'Unlimited lessons are part of Premium',
  allUnits: 'Every lesson on the path is part of Premium',
  unlimitedReview: 'Unlimited review is part of Premium',
  weakestFirst: 'Weakest-first review is part of Premium',
  topicDrills: 'Topic drills are part of Premium',
  extraFreezes: 'Holding up to 3 streak freezes is part of Premium',
  detailedStats: 'Detailed stats are part of Premium',
};

/** The address of the paywall, opened from a locked feature. Holds only the feature's id. */
export const paywallPath = (from?: Feature): string => (from ? `/premium?from=${from}` : '/premium');

/**
 * What happens when Premium ends (decided for S11): nothing is deleted and
 * nothing already done is undone. The free limits apply again from the next
 * thing started: a lesson or review already started can be finished, days
 * a streak freeze already covered stay covered, and the freezes held are
 * clamped to the free limit (1), because freezes are worked out from
 * practice history with the current limit, never stored as a balance.
 */
export const DOWNGRADE_NOTE =
  'If Premium ends, nothing is deleted. Anything you’ve started can be finished, days already covered by a freeze stay covered, and the free limits simply apply again, with one streak freeze held at a time.';
