import { describe, expect, it } from 'vitest';
import { checkPaymentsEnv } from './paymentsEnv';

describe('checkPaymentsEnv (build-time)', () => {
  it('defaults to the mock', () => {
    expect(checkPaymentsEnv({})).toBe('mock');
    expect(checkPaymentsEnv({ VITE_PAYMENTS_PROVIDER: '' })).toBe('mock');
    expect(checkPaymentsEnv({ VITE_PAYMENTS_PROVIDER: ' Mock ' })).toBe('mock');
  });

  it('rejects any provider other than mock or stripe', () => {
    for (const value of ['paypal', 'app-store', 'stripe-live', 'none']) {
      expect(() => checkPaymentsEnv({ VITE_PAYMENTS_PROVIDER: value })).toThrow(/must be "mock" or "stripe"/);
    }
  });

  it('allows Stripe only with a complete config', () => {
    expect(() => checkPaymentsEnv({ VITE_PAYMENTS_PROVIDER: 'stripe' })).toThrow(/needs VITE_STRIPE_PUBLISHABLE_KEY/);
    expect(() => checkPaymentsEnv({ VITE_PAYMENTS_PROVIDER: 'stripe', VITE_STRIPE_PUBLISHABLE_KEY: 'sk_live_x', VITE_PAYMENTS_API_URL: 'https://p.example.org' })).toThrow();
    expect(() => checkPaymentsEnv({ VITE_PAYMENTS_PROVIDER: 'stripe', VITE_STRIPE_PUBLISHABLE_KEY: 'pk_test_x', VITE_PAYMENTS_API_URL: 'http://p.example.org' })).toThrow();
    expect(checkPaymentsEnv({ VITE_PAYMENTS_PROVIDER: 'stripe', VITE_STRIPE_PUBLISHABLE_KEY: 'pk_test_x', VITE_PAYMENTS_API_URL: 'https://p.example.org' })).toBe('stripe');
  });
});
