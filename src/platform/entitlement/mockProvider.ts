import { type Entitlement, FREE_ENTITLEMENT, isPlan, type Plan, trialEnd, trialExpired } from '../../domain/entitlement';
import type { EntitlementStore } from '../../storage/entitlementStore';
import { type EntitlementProvider, PURCHASE_FAILED, RESTORE_FAILED, TRIAL_FAILED, TRIAL_USED } from './provider';

/** What the next demo purchase does. Changing it is a development-only control. */
export type DemoOutcome = 'success' | 'cancel' | 'fail';

/** Controls that exist only for the mock: never part of `EntitlementProvider`. */
export interface DemoControls {
  /** Make the next purchase succeed, be cancelled or fail (development builds only expose this in the UI). */
  setNextOutcome(outcome: DemoOutcome): void;
  readonly nextOutcome: DemoOutcome;
  /** End the demo subscription: Premium stops on this device and Restore finds nothing. Nothing else changes. */
  end(): void;
  /** Turn Premium off if the free trial's time is up. True for the one call (in one tab) that did it. */
  endTrialIfOver(): boolean;
}

export interface MockProviderOptions {
  /** How long a "purchase" takes, so the pending state is real. */
  delayMs?: number;
  now?: () => Date;
  wait?: (ms: number) => Promise<void>;
}

const defaultWait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * The mock provider: Premium for free, on this device only. It takes no
 * payment and talks to no server. Its state is a versioned, sanitised
 * document (`wize.entitlement`, see `storage/entitlementStore.ts`) that
 * other tabs follow through the app's storage listener.
 *
 * It must be replaced before Wize charges anyone (docs/payments-setup.md).
 */
export function createMockEntitlementProvider(store: EntitlementStore, options: MockProviderOptions = {}): EntitlementProvider & DemoControls {
  const { delayMs = 700, now = () => new Date(), wait = defaultWait } = options;
  let nextOutcome: DemoOutcome = 'success';

  const grant = (plan: Plan): Entitlement => ({ premium: true, plan, source: 'mock', verifiedAt: now().toISOString() });

  const grantTrial = (expiresAt: string): Entitlement => ({ premium: true, source: 'mock', expiresAt, trial: true, verifiedAt: now().toISOString() });

  return {
    kind: 'mock',
    demo: true,
    getEntitlement: () => store.repository.getSnapshot().entitlement,
    subscribe: (listener) => store.repository.subscribe(listener),

    async purchase(plan) {
      if (!isPlan(plan)) return { status: 'failed', message: PURCHASE_FAILED };
      await wait(delayMs);
      const outcome = nextOutcome;
      nextOutcome = 'success';
      if (outcome === 'cancel') return { status: 'cancelled' };
      if (outcome === 'fail') return { status: 'failed', message: PURCHASE_FAILED };
      try {
        store.repository.sync();
        const entitlement = grant(plan);
        store.write({ entitlement, account: { plan, purchasedAt: now().toISOString() } });
        return { status: 'purchased', entitlement };
      } catch {
        return { status: 'failed', message: PURCHASE_FAILED };
      }
    },

    // One trial per device, and none for someone who has already had demo Premium.
    canStartTrial: () => store.repository.getSnapshot().account === null,

    async startTrial() {
      await wait(delayMs);
      const outcome = nextOutcome;
      nextOutcome = 'success';
      if (outcome === 'cancel') return { status: 'cancelled' };
      if (outcome === 'fail') return { status: 'failed', message: TRIAL_FAILED };
      try {
        // Another tab may have started one: this never gives a second.
        if (store.repository.sync().account !== null) return { status: 'failed', message: TRIAL_USED };
        const start = now();
        const trialEndsAt = trialEnd(start).toISOString();
        const entitlement = grantTrial(trialEndsAt);
        store.write({ entitlement, account: { purchasedAt: start.toISOString(), trialEndsAt } });
        return { status: 'purchased', entitlement };
      } catch {
        return { status: 'failed', message: TRIAL_FAILED };
      }
    },

    async restore() {
      await wait(Math.round(delayMs / 2));
      try {
        const { account } = store.repository.sync();
        if (!account || account.endedAt) return { status: 'nothing' };
        if (account.trialEndsAt && Date.parse(account.trialEndsAt) <= now().getTime()) return { status: 'nothing' };
        const entitlement = account.trialEndsAt ? grantTrial(account.trialEndsAt) : grant(account.plan ?? 'monthly');
        store.write({ entitlement, account });
        return { status: 'restored', entitlement };
      } catch {
        return { status: 'failed', message: RESTORE_FAILED };
      }
    },

    async manage() {
      return { status: 'unavailable', message: 'Payments aren’t set up yet, so there’s no subscription to manage. This is a demo of Premium.' };
    },

    setNextOutcome(outcome) {
      nextOutcome = outcome;
    },
    get nextOutcome() {
      return nextOutcome;
    },
    endTrialIfOver() {
      const { entitlement, account } = store.repository.sync();
      if (!trialExpired(entitlement, now())) return false;
      store.write({ entitlement: FREE_ENTITLEMENT, account: account && { ...account, endedAt: entitlement.expiresAt } });
      return true;
    },
    end() {
      const { account } = store.repository.sync();
      store.write({ entitlement: FREE_ENTITLEMENT, account: account ? { ...account, endedAt: now().toISOString() } : null });
    },
  };
}
