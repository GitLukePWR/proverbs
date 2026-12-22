import type { Entitlement, Plan } from '../../domain/entitlement';

/**
 * The one interface every way of paying for Wize Premium sits behind: the
 * mock (now), Stripe on the web (once the owner sets it up, see
 * docs/payments-setup.md) and, later, App Store purchases in the iOS app.
 * Only `app/services.ts` chooses which one is used; screens reach it through
 * `usePremium()`.
 *
 * `getEntitlement` is synchronous: it returns the last known entitlement
 * (cached on the device), so the app never waits on a network to draw a
 * screen. Providers that verify with a server refresh it in the background
 * and tell subscribers.
 */
export interface EntitlementProvider {
  readonly kind: 'mock' | 'stripe';
  /**
   * True when Premium is granted without any payment (the mock). The
   * paywall says so plainly, and it must be false before Wize charges anyone.
   */
  readonly demo: boolean;
  /** The current entitlement. A stable reference between changes. */
  getEntitlement(): Entitlement;
  /** Called whenever the entitlement changes (in this tab or another). Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
  /** Buy a plan. Resolves with the outcome; never throws for an ordinary cancel or decline. */
  purchase(plan: Plan): Promise<PurchaseOutcome>;
  /**
   * Whether a free trial can be offered now: this provider has trials, and
   * this buyer hasn't had one. False hides the offer in onboarding. A real
   * provider may say yes only once every item under "Free trial" in
   * docs/payments-setup.md is done.
   */
  canStartTrial(): boolean;
  /** Start the free trial. `plan` is what a paid trial becomes; the demo's trial becomes nothing. */
  startTrial(plan: Plan): Promise<PurchaseOutcome>;
  /** Restore a purchase made before (on this device or another). */
  restore(): Promise<RestoreOutcome>;
  /** Manage the subscription (change plan, cancel, update card): the provider's own page. */
  manage(): Promise<ManageOutcome>;
}

export type PurchaseOutcome =
  | { status: 'purchased'; entitlement: Entitlement }
  | { status: 'cancelled' }
  | { status: 'failed'; message: string };

export type RestoreOutcome =
  | { status: 'restored'; entitlement: Entitlement }
  /** Nothing to restore: no purchase found, or the subscription has ended. */
  | { status: 'nothing' }
  | { status: 'failed'; message: string };

export type ManageOutcome =
  /** The provider's page was opened (for Stripe, the customer portal). */
  | { status: 'opened' }
  /** There is nowhere to manage it (the demo has no real subscription). */
  | { status: 'unavailable'; message: string }
  | { status: 'failed'; message: string };

/** Thrown by a provider that has not been set up (missing keys or server). */
export class PaymentsNotConfiguredError extends Error {
  constructor(detail: string) {
    super(`Payments are not configured: ${detail}. See docs/payments-setup.md.`);
    this.name = 'PaymentsNotConfiguredError';
  }
}

/** A short, calm line for a failure, whatever was thrown. */
export const PURCHASE_FAILED = 'Something went wrong and nothing was charged. Please try again in a moment.';
export const RESTORE_FAILED = 'Couldn’t check for a purchase just now. Please try again in a moment.';
export const TRIAL_FAILED = 'Couldn’t start the trial just now, and nothing was charged. You can try again, or continue with Free.';
export const TRIAL_USED = 'This device has already had its Premium trial. You can continue with Free.';
