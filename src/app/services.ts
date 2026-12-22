import { createAchievementStore } from '../storage/achievementStore';
import { createBookmarkStore } from '../storage/bookmarkStore';
import { createEntitlementStore } from '../storage/entitlementStore';
import { createHabitStore } from '../storage/habitStore';
import { createJournalStore } from '../storage/journalStore';
import { createWebStorageStore } from '../storage/kv';
import { createLearningStore } from '../storage/learningStore';
import { createOnboardingStore } from '../storage/onboardingStore';
import { createPreferencesStore } from '../storage/preferencesStore';
import { createReminderLogStore } from '../storage/reminderLogStore';
import { createReviewStore } from '../storage/reviewStore';
import { createScenarioProgressStore } from '../storage/scenarioProgressStore';
import { createSetupLogStore } from '../storage/setupLogStore';
import { choosePaymentsProvider } from '../platform/entitlement/choose';
import { createMockEntitlementProvider, type DemoControls } from '../platform/entitlement/mockProvider';
import { type EntitlementProvider, PaymentsNotConfiguredError } from '../platform/entitlement/provider';
import { createLazyEntitlementProvider } from '../platform/entitlement/lazy';

/**
 * Composition root: the only place that knows persistence is localStorage.
 * Swap `kv` (or the stores) here to move to native storage or a sync service.
 */
const kv = createWebStorageStore(() => (typeof window !== 'undefined' ? window.localStorage : undefined));

const entitlementStore = createEntitlementStore(kv);

/**
 * Premium: the one place the entitlement provider is chosen. The mock
 * (Premium for free, on this device, clearly marked as a demo) until
 * payments are set up; see docs/payments-setup.md for switching to Stripe.
 * An unconfigured Stripe can't be chosen: `choosePaymentsProvider` throws,
 * and a production build stops before it starts (`vite.config.ts`).
 */
const paymentsChoice = choosePaymentsProvider({
  VITE_PAYMENTS_PROVIDER: import.meta.env.VITE_PAYMENTS_PROVIDER as string | undefined,
  VITE_STRIPE_PUBLISHABLE_KEY: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined,
  VITE_PAYMENTS_API_URL: import.meta.env.VITE_PAYMENTS_API_URL as string | undefined,
});
const mockEntitlement = paymentsChoice.kind === 'mock' ? createMockEntitlementProvider(entitlementStore) : null;
// Stripe's code is fetched only by a build that chooses it. Vite replaces
// `import.meta.env.VITE_PAYMENTS_PROVIDER` at build time, so a build without
// it (the mock) drops the Stripe import, and its file, altogether.
const loadStripe = import.meta.env.VITE_PAYMENTS_PROVIDER
  ? () => import('../platform/entitlement/stripeProvider').then((m) => m.createStripeEntitlementProvider(paymentsChoice.kind === 'stripe' ? paymentsChoice.config : undefined))
  : () => Promise.reject(new PaymentsNotConfiguredError('this build has no Stripe provider'));
const entitlement: EntitlementProvider = mockEntitlement ?? createLazyEntitlementProvider('stripe', loadStripe);

export const services = {
  storageIsPersistent: kv.persistent,
  journal: createJournalStore(kv),
  bookmarks: createBookmarkStore(kv),
  preferences: createPreferencesStore(kv),
  scenarioProgress: createScenarioProgressStore(kv),
  learning: createLearningStore(kv),
  review: createReviewStore(kv),
  habit: createHabitStore(kv),
  reminderLog: createReminderLogStore(kv),
  achievements: createAchievementStore(kv),
  /** Setup part-way through. */
  onboarding: createOnboardingStore(kv),
  /** How setup went: on this device only, never sent, never what was answered. */
  setupLog: createSetupLogStore(kv),
  entitlement,
  /** Demo-only controls (end the demo subscription, simulate a failed purchase). Null with a real provider. */
  demoPayments: mockEntitlement as DemoControls | null,
};

const userStores = [services.journal, services.bookmarks, services.preferences, services.scenarioProgress, services.learning, services.habit];
// Device bookkeeping, the demo entitlement and the short-lived review session: kept in step across
// tabs, but never worth a warning if they had to be reset.
const stores = [...userStores, services.review, services.reminderLog, services.achievements, { repository: services.preferences.worn }, services.onboarding, services.setupLog, entitlementStore];

export const storageRecoveredFromError = userStores.some((s) => s.repository.readStatus === 'recovered' || s.repository.readStatus === 'newer');

// The first time the learning record exists, seed it from the journal and
// Wisdom in Action, so progress made before it existed is kept. Runs once.
services.learning.seedIfNeeded(() => ({
  journal: services.journal.list(),
  scenarioProgress: Object.values(services.scenarioProgress.repository.getSnapshot()),
}));

// Keep multiple open tabs in step.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    for (const store of stores) {
      if (event.key === null || event.key === store.repository.key) store.repository.reload();
    }
  });
}
