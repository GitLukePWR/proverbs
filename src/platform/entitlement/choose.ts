import { PaymentsNotConfiguredError } from './provider';
import { isStripeConfigComplete, type StripeConfig } from './stripeProvider';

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
