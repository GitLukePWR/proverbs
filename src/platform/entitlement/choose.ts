import { PaymentsNotConfiguredError } from './provider';

/** What the Stripe provider needs (see stripeProvider.ts). */
export interface StripeConfig {
  /** Stripe publishable key (`pk_test_…` or `pk_live_…`). Public by design, but still set by environment variable, never committed. */
  publishableKey: string;
  /** Base URL of the small Wize payments server (Checkout, webhook, entitlement, portal). */
  apiUrl: string;
}

export function isStripeConfigComplete(config: Partial<StripeConfig> | undefined): config is StripeConfig {
  return !!config && typeof config.publishableKey === 'string' && /^pk_(test|live)_\w+/.test(config.publishableKey) && typeof config.apiUrl === 'string' && /^https:\/\//.test(config.apiUrl);
}

/** The build's payments settings (Vite env vars; names only in docs, values never committed). */
export interface PaymentsEnv {
  /** `mock` (the default) or `stripe`. */
  VITE_PAYMENTS_PROVIDER?: string;
  VITE_STRIPE_PUBLISHABLE_KEY?: string;
  VITE_PAYMENTS_API_URL?: string;
}

export type ProviderChoice = { kind: 'mock' } | { kind: 'stripe'; config: StripeConfig };

/**
 * Which entitlement provider a build uses. The mock unless Stripe is asked
 * for; Stripe only with a complete config, otherwise this throws (and the
 * production build refuses to run, see `vite.config.ts`), so an
 * unconfigured Stripe can never be selected.
 */
export function choosePaymentsProvider(env: PaymentsEnv): ProviderChoice {
  const requested = (env.VITE_PAYMENTS_PROVIDER ?? 'mock').trim().toLowerCase() || 'mock';
  if (requested === 'mock') return { kind: 'mock' };
  if (requested !== 'stripe') throw new PaymentsNotConfiguredError(`unknown payments provider "${requested}"`);
  const config = { publishableKey: env.VITE_STRIPE_PUBLISHABLE_KEY, apiUrl: env.VITE_PAYMENTS_API_URL };
  if (!isStripeConfigComplete(config)) throw new PaymentsNotConfiguredError('VITE_STRIPE_PUBLISHABLE_KEY and VITE_PAYMENTS_API_URL must both be set');
  return { kind: 'stripe', config };
}
