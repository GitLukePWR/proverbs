import { useEffect } from 'react';
import { services } from '../app/services';
import { usePremium } from './usePremium';

/**
 * Turns the free trial off when its time is up, in an app left open as well
 * as on the next visit, and says so once (mounted once, in the app shell).
 * A real provider ends its own trials.
 */
export function useTrialEnd(onEnded: () => void) {
  const { entitlement } = usePremium();
  const endsAt = entitlement.trial ? entitlement.expiresAt : undefined;
  useEffect(() => {
    if (!endsAt) return;
    const check = () => {
      try {
        if (!services.demoPayments?.endTrialIfOver()) return;
      } catch {
        return; // Storage unavailable: `isPremium` already says no.
      }
      services.setupLog.add({ name: 'trial_ended', how: 'expired' });
      onEnded();
    };
    const left = Date.parse(endsAt) - Date.now();
    // The longest wait a browser timer can hold is about 24 days, longer than any trial.
    const timer = window.setTimeout(check, Math.min(Math.max(left, 0) + 500, 2 ** 31 - 1));
    // A device asleep past the end wakes with a late timer.
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [endsAt, onEnded]);
}
