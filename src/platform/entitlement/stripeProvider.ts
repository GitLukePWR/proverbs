import { type Entitlement, FREE_ENTITLEMENT } from '../../domain/entitlement';
import { type EntitlementProvider, PaymentsNotConfiguredError } from './provider';

/**
 * Stripe on the web: a SKELETON. It holds no keys, makes no network calls
 * and cannot take a payment yet. Every method that would need Stripe or the
 * small Wize server throws `PaymentsNotConfiguredError`. The full checklist
 * is in docs/payments-setup.md; the intended flow is:
 *
 * 1. **Purchase.** `purchase(plan)` asks the Wize server
 *    (`POST {apiUrl}/checkout` with the plan) for a Stripe Checkout Session
 *    and sends the browser to its URL. (Payment Links are the no-code
 *    alternative: a fixed URL per plan, with `client_reference_id` set to a
 *    licence key generated here.) Stripe returns to `/#/premium?checkout=done`.
 * 2. **Webhook.** Stripe calls the server's webhook
 *    (`checkout.session.completed`, `customer.subscription.updated`,
 *    `customer.subscription.deleted`, `invoice.payment_failed`). The server
 *    verifies the signature and writes the entitlement (plan, status,
 *    current period end) keyed by the buyer's email and a licence key.
 *    The browser never decides it has paid.
 * 3. **Entitlement.** On start and on return from Checkout, the app asks
 *    the server (`GET {apiUrl}/entitlement` with the licence key) and caches
 *    the answer on the device, so `getEntitlement()` stays synchronous and
 *    Wize works offline. `expiresAt` is the period end, so a lapsed
 *    subscription ends by itself even offline.
 * 4. **Restore.** On a new device: enter the email used to buy, receive a
 *    magic link (or paste the licence key from the receipt email), and the
 *    server returns the entitlement for it.
 * 5. **Manage.** `manage()` asks the server for a Stripe customer portal
 *    session and opens it: change plan, update card, cancel, invoices.
 *
 * Only the publishable key ever reaches the browser. The secret key and the
 * webhook signing secret live on the server.
 */
export interface StripeConfig {
  /** Stripe publishable key (`pk_test_…` or `pk_live_…`). Public by design, but still set by environment variable, never committed. */
  publishableKey: string;
  /** Base URL of the small Wize payments server (Checkout, webhook, entitlement, portal). */
  apiUrl: string;
}

export function isStripeConfigComplete(config: Partial<StripeConfig> | undefined): config is StripeConfig {
  return !!config && typeof config.publishableKey === 'string' && /^pk_(test|live)_\w+/.test(config.publishableKey) && typeof config.apiUrl === 'string' && /^https:\/\//.test(config.apiUrl);
}

export function createStripeEntitlementProvider(config: Partial<StripeConfig> | undefined): EntitlementProvider {
  if (!isStripeConfigComplete(config)) throw new PaymentsNotConfiguredError('a Stripe publishable key and the payments server URL are required');
  // The last entitlement the server confirmed, cached on the device. Not built yet: free until it is.
  const entitlement: Entitlement = FREE_ENTITLEMENT;
  const listeners = new Set<() => void>();
  const notBuilt = (what: string) => {
    throw new PaymentsNotConfiguredError(`${what} needs the Wize payments server, which is not built yet`);
  };
  return {
    kind: 'stripe',
    demo: false,
    getEntitlement: () => entitlement,
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    purchase: async () => notBuilt('Checkout'),
    restore: async () => notBuilt('Restore'),
    manage: async () => notBuilt('The customer portal'),
  };
}
