import { type Entitlement, FREE_ENTITLEMENT } from '../../domain/entitlement';
import type { EntitlementProvider } from './provider';

/**
 * A provider whose code is fetched only when it is first needed, so a build
 * that never uses it (the mock build never uses Stripe) doesn't load it.
 * Free until it has loaded; then it delegates everything and tells
 * subscribers. A failed load leaves it free, and the next call tries again.
 */
export function createLazyEntitlementProvider(kind: EntitlementProvider['kind'], load: () => Promise<EntitlementProvider>): EntitlementProvider {
  let inner: EntitlementProvider | null = null;
  let loading: Promise<EntitlementProvider> | null = null;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((l) => l());

  const ready = (): Promise<EntitlementProvider> => {
    if (inner) return Promise.resolve(inner);
    loading ??= load().then(
      (provider) => {
        inner = provider;
        provider.subscribe(notify);
        notify();
        return provider;
      },
      (error: unknown) => {
        loading = null;
        throw error;
      },
    );
    return loading;
  };

  return {
    kind,
    demo: false,
    getEntitlement: (): Entitlement => inner?.getEntitlement() ?? FREE_ENTITLEMENT,
    subscribe(listener) {
      listeners.add(listener);
      // Start loading as soon as anything listens, so the entitlement is fresh soon after start.
      ready().catch(() => undefined);
      return () => void listeners.delete(listener);
    },
    canStartTrial: () => inner?.canStartTrial() ?? false,
    startTrial: async (plan) => (await ready()).startTrial(plan),
    purchase: async (plan) => (await ready()).purchase(plan),
    restore: async () => (await ready()).restore(),
    manage: async () => (await ready()).manage(),
  };
}
