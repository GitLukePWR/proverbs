import { describe, expect, it, vi } from 'vitest';
import { FREE_ENTITLEMENT, isPremium, trialEnd } from '../../domain/entitlement';
import { createEntitlementStore, entitlementSpec } from '../../storage/entitlementStore';
import { createMemoryStore, type KeyValueStore } from '../../storage/kv';
import { choosePaymentsProvider } from './choose';
import { createMockEntitlementProvider } from './mockProvider';
import { type EntitlementProvider, PaymentsNotConfiguredError } from './provider';
import { createLazyEntitlementProvider } from './lazy';
import { createStripeEntitlementProvider } from './stripeProvider';

const NOW = new Date('2026-12-08T09:00:00Z');
const instant = () => Promise.resolve();

function mock(kv: KeyValueStore = createMemoryStore()) {
  const store = createEntitlementStore(kv);
  return { kv, store, provider: createMockEntitlementProvider(store, { now: () => NOW, wait: instant }) };
}

/**
 * The contract every provider that can take a purchase must keep. Run
 * against the mock now; a real provider runs it against a test server.
 */
function providerContract(name: string, make: () => EntitlementProvider) {
  describe(`${name}: the EntitlementProvider contract`, () => {
    it('starts free, with a stable entitlement between changes', () => {
      const p = make();
      expect(p.getEntitlement()).toEqual(FREE_ENTITLEMENT);
      expect(p.getEntitlement()).toBe(p.getEntitlement());
    });

    it('purchase grants Premium for the plan and tells subscribers', async () => {
      const p = make();
      const listener = vi.fn();
      const off = p.subscribe(listener);
      const outcome = await p.purchase('yearly');
      expect(outcome.status).toBe('purchased');
      expect(listener).toHaveBeenCalled();
      expect(isPremium(p.getEntitlement(), NOW)).toBe(true);
      expect(p.getEntitlement().plan).toBe('yearly');
      off();
      listener.mockClear();
      await p.purchase('monthly');
      expect(listener).not.toHaveBeenCalled();
    });

    it('restore finds nothing before any purchase', async () => {
      expect((await make().restore()).status).toBe('nothing');
    });

    it('manage resolves with an outcome rather than throwing', async () => {
      const outcome = await make().manage();
      expect(['opened', 'unavailable', 'failed']).toContain(outcome.status);
    });
  });
}

providerContract('mock', () => mock().provider);

describe('mock provider', () => {
  it('gives one 14-day trial with no plan, and Restore keeps its end date', async () => {
    const { provider, store } = mock();
    expect(provider.canStartTrial()).toBe(true);
    const outcome = await provider.startTrial('yearly');
    const ends = trialEnd(NOW).toISOString();
    expect(outcome).toMatchObject({ status: 'purchased', entitlement: { premium: true, trial: true, expiresAt: ends } });
    expect(provider.getEntitlement().plan).toBeUndefined();
    expect(provider.canStartTrial()).toBe(false);
    expect(await provider.startTrial('yearly')).toMatchObject({ status: 'failed' });
    expect((await provider.restore()).status).toBe('restored');
    expect(provider.getEntitlement().expiresAt).toBe(ends);
    // Read back from storage, it is the same trial.
    expect(entitlementSpec.sanitize(JSON.parse(JSON.stringify(store.repository.getSnapshot())))).toEqual(store.repository.getSnapshot());
    provider.end();
    expect((await provider.restore()).status).toBe('nothing');
    expect(provider.canStartTrial()).toBe(false);
  });

  it('offers no trial to someone with demo Premium, and leaves theirs without an end', async () => {
    const { provider } = mock();
    await provider.purchase('monthly');
    expect(provider.canStartTrial()).toBe(false);
    expect(provider.endTrialIfOver()).toBe(false);
    expect(provider.getEntitlement().expiresAt).toBeUndefined();
  });

  it('says it is a demo', () => {
    const { provider } = mock();
    expect(provider.kind).toBe('mock');
    expect(provider.demo).toBe(true);
  });

  it('waits before "purchasing", so the pending state is real', async () => {
    const wait = vi.fn(instant);
    const store = createEntitlementStore(createMemoryStore());
    await createMockEntitlementProvider(store, { wait, delayMs: 700 }).purchase('monthly');
    expect(wait).toHaveBeenCalledWith(700);
  });

  it('stores a versioned, sanitised document, readable after a restart', async () => {
    const { kv, provider } = mock();
    await provider.purchase('monthly');
    const raw = JSON.parse(kv.get(entitlementSpec.key)!);
    expect(raw.version).toBe(1);
    expect(raw.data.entitlement).toMatchObject({ premium: true, plan: 'monthly', source: 'mock' });
    expect(raw.data.account).toMatchObject({ plan: 'monthly', purchasedAt: NOW.toISOString() });
    expect(mock(kv).provider.getEntitlement()).toMatchObject({ premium: true, plan: 'monthly' });
  });

  it('simulates a cancel and a failure, once each, changing nothing', async () => {
    const { provider } = mock();
    provider.setNextOutcome('cancel');
    expect(await provider.purchase('monthly')).toEqual({ status: 'cancelled' });
    provider.setNextOutcome('fail');
    expect((await provider.purchase('monthly')).status).toBe('failed');
    expect(provider.getEntitlement()).toEqual(FREE_ENTITLEMENT);
    expect(provider.nextOutcome).toBe('success');
    expect((await provider.purchase('monthly')).status).toBe('purchased');
  });

  it('restores from the purchase record after the device forgets', async () => {
    const { kv, store, provider } = mock();
    await provider.purchase('yearly');
    store.write({ ...store.repository.getSnapshot(), entitlement: FREE_ENTITLEMENT });
    const fresh = mock(kv).provider;
    expect(fresh.getEntitlement()).toEqual(FREE_ENTITLEMENT);
    const outcome = await fresh.restore();
    expect(outcome).toMatchObject({ status: 'restored', entitlement: { premium: true, plan: 'yearly' } });
  });

  it('ending the demo is a downgrade: free again, and Restore finds nothing', async () => {
    const { store, provider } = mock();
    await provider.purchase('monthly');
    provider.end();
    expect(provider.getEntitlement()).toEqual(FREE_ENTITLEMENT);
    expect(store.repository.getSnapshot().account?.endedAt).toBe(NOW.toISOString());
    expect((await provider.restore()).status).toBe('nothing');
  });

  it('follows another tab', async () => {
    const kv = createMemoryStore();
    const a = mock(kv);
    const b = mock(kv);
    await a.provider.purchase('monthly');
    expect(b.provider.getEntitlement()).toEqual(FREE_ENTITLEMENT);
    const listener = vi.fn();
    b.provider.subscribe(listener);
    b.store.repository.reload(); // what the app's storage listener does
    expect(listener).toHaveBeenCalled();
    expect(b.provider.getEntitlement().premium).toBe(true);
  });

  it('reports a failed write as a failed purchase', async () => {
    const kv = createMemoryStore();
    const { provider } = mock({ ...kv, set: () => { throw new Error('QuotaExceededError'); } });
    expect((await provider.purchase('monthly')).status).toBe('failed');
  });

  it('rejects a plan it does not know', async () => {
    expect((await mock().provider.purchase('weekly' as never)).status).toBe('failed');
  });

  it('reads anything odd as free, and never trusts a non-mock source here', () => {
    const odd = [
      'not json',
      JSON.stringify({ version: 1, data: { entitlement: { premium: true, source: 'stripe' } } }),
      JSON.stringify({ version: 1, data: { entitlement: 'premium', account: { plan: 'forever' } } }),
    ];
    for (const raw of odd) {
      const { provider, store } = mock(createMemoryStore({ [entitlementSpec.key]: raw }));
      expect(provider.getEntitlement()).toEqual(FREE_ENTITLEMENT);
      expect(store.repository.getSnapshot().account).toBeNull();
    }
  });

  it('never overwrites a document from a newer version of Wize', async () => {
    const kv = createMemoryStore({ [entitlementSpec.key]: JSON.stringify({ version: 99, data: {} }) });
    const { provider } = mock(kv);
    expect((await provider.purchase('monthly')).status).toBe('failed');
    expect(JSON.parse(kv.get(entitlementSpec.key)!).version).toBe(99);
  });
});

describe('Stripe skeleton', () => {
  const config = { publishableKey: 'pk_test_abc123', apiUrl: 'https://pay.example.org' };

  it('cannot be created without a complete config', () => {
    expect(() => createStripeEntitlementProvider(undefined)).toThrow(PaymentsNotConfiguredError);
    expect(() => createStripeEntitlementProvider({ publishableKey: 'sk_live_secret', apiUrl: config.apiUrl })).toThrow(PaymentsNotConfiguredError);
    expect(() => createStripeEntitlementProvider({ ...config, apiUrl: 'http://insecure' })).toThrow(PaymentsNotConfiguredError);
  });

  it('is free and says clearly that purchasing is not configured, with no network call', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const p = createStripeEntitlementProvider(config);
    expect(p.demo).toBe(false);
    expect(p.getEntitlement()).toEqual(FREE_ENTITLEMENT);
    await expect(p.purchase('monthly')).rejects.toThrow(/not configured/);
    await expect(p.restore()).rejects.toThrow(PaymentsNotConfiguredError);
    await expect(p.manage()).rejects.toThrow(PaymentsNotConfiguredError);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});

describe('choosePaymentsProvider', () => {
  it('uses the mock by default', () => {
    expect(choosePaymentsProvider({})).toEqual({ kind: 'mock' });
    expect(choosePaymentsProvider({ VITE_PAYMENTS_PROVIDER: ' Mock ' })).toEqual({ kind: 'mock' });
  });
  it('chooses Stripe only with a complete config', () => {
    expect(() => choosePaymentsProvider({ VITE_PAYMENTS_PROVIDER: 'stripe' })).toThrow(PaymentsNotConfiguredError);
    expect(() => choosePaymentsProvider({ VITE_PAYMENTS_PROVIDER: 'stripe', VITE_STRIPE_PUBLISHABLE_KEY: 'pk_test_x1' })).toThrow(PaymentsNotConfiguredError);
    expect(choosePaymentsProvider({ VITE_PAYMENTS_PROVIDER: 'stripe', VITE_STRIPE_PUBLISHABLE_KEY: 'pk_test_x1', VITE_PAYMENTS_API_URL: 'https://pay.example.org' })).toEqual({
      kind: 'stripe',
      config: { publishableKey: 'pk_test_x1', apiUrl: 'https://pay.example.org' },
    });
  });
  it('refuses an unknown provider', () => {
    expect(() => choosePaymentsProvider({ VITE_PAYMENTS_PROVIDER: 'paypal' })).toThrow(/unknown payments provider/);
  });
});

describe('lazy provider', () => {
  it('is free until loaded, loads once, then delegates and tells subscribers', async () => {
    const { provider } = mock();
    const load = vi.fn(async () => provider);
    const lazy = createLazyEntitlementProvider('stripe', load);
    expect(load).not.toHaveBeenCalled();
    expect(lazy.getEntitlement()).toEqual(FREE_ENTITLEMENT);
    const listener = vi.fn();
    lazy.subscribe(listener);
    expect(load).toHaveBeenCalledTimes(1);
    expect((await lazy.purchase('monthly')).status).toBe('purchased');
    expect(load).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalled();
    expect(lazy.getEntitlement().premium).toBe(true);
  });

  it('stays free after a failed load and tries again next time', async () => {
    const { provider } = mock();
    const load = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(provider);
    const lazy = createLazyEntitlementProvider('stripe', load);
    await expect(lazy.restore()).rejects.toThrow('offline');
    expect(lazy.getEntitlement()).toEqual(FREE_ENTITLEMENT);
    expect((await lazy.restore()).status).toBe('nothing');
    expect(load).toHaveBeenCalledTimes(2);
  });
});
