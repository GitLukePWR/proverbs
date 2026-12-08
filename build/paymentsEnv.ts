/**
 * Payments settings for a build. The provider must be `mock` (the default)
 * or `stripe`; anything else stops the build. A build that asks for Stripe
 * must carry its whole config, so an unconfigured Stripe provider can never
 * ship (the app's own check is `choosePaymentsProvider` in
 * src/platform/entitlement/choose.ts). Values come from the environment;
 * none are ever committed.
 */
export function checkPaymentsEnv(env: Record<string, string | undefined>): 'mock' | 'stripe' {
  const provider = (env.VITE_PAYMENTS_PROVIDER ?? '').trim().toLowerCase() || 'mock';
  if (provider !== 'mock' && provider !== 'stripe') {
    throw new Error(`VITE_PAYMENTS_PROVIDER must be "mock" or "stripe", not "${provider}". See docs/payments-setup.md.`);
  }
  if (provider === 'stripe' && (!/^pk_(test|live)_\w+/.test(env.VITE_STRIPE_PUBLISHABLE_KEY ?? '') || !/^https:\/\//.test(env.VITE_PAYMENTS_API_URL ?? ''))) {
    throw new Error('VITE_PAYMENTS_PROVIDER=stripe needs VITE_STRIPE_PUBLISHABLE_KEY and VITE_PAYMENTS_API_URL. See docs/payments-setup.md.');
  }
  return provider;
}
