import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { services } from '../app/services';
import { canUse as canUseFeature, type Entitlement, type Feature, isPremium } from '../domain/entitlement';

export interface PremiumState {
  entitlement: Entitlement;
  /** Whether Premium is active now. */
  premium: boolean;
  /** True while the provider is the demo (Premium without payment). */
  demo: boolean;
  canUse(feature: Feature): boolean;
}

/**
 * The user's entitlement, kept current (other tabs included), and whether a
 * feature may be used. Every gate in the app reads Premium through here.
 */
export function usePremium(): PremiumState {
  const provider = services.entitlement;
  const entitlement = useSyncExternalStore(provider.subscribe, provider.getEntitlement, provider.getEntitlement);
  const premium = isPremium(entitlement);
  const canUse = useCallback((feature: Feature) => canUseFeature(feature, entitlement), [entitlement]);
  return useMemo(() => ({ entitlement, premium, demo: provider.demo, canUse }), [entitlement, premium, provider.demo, canUse]);
}
