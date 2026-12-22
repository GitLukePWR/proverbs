import { useCallback } from 'react';
import { useLocation, useNavigate, type Location } from 'react-router';
import { GOING_BACK } from '../domain/navigation';
import { setReturnFocus } from '../platform/returnFocus';

/** Location state for a screen that took a direct link's place: nothing in Wize lies behind it. */
export const VIA_FALLBACK = { viaFallback: true } as const;

/** Opened directly, or by an earlier fallback: there is nothing in Wize to go back to. */
export const openedDirectly = (location: Location): boolean =>
  location.key === 'default' || (location.state as { viaFallback?: boolean } | null)?.viaFallback === true;

/**
 * Back for a full page, and for anything on it that means the same (the
 * paywall's Not now): to wherever the user came from or, opened directly, to
 * `fallback`. `returnFocus` is the id of the control focused there.
 */
export function useGoBack(fallback: string, returnFocus?: string): () => void {
  const navigate = useNavigate();
  const location = useLocation();
  const direct = openedDirectly(location);
  return useCallback(() => {
    setReturnFocus(returnFocus ?? null);
    if (!direct) void navigate(-1);
    // In the direct link's place, so Back never cycles between two full pages.
    else void navigate(fallback, { replace: true, state: { ...VIA_FALLBACK, ...GOING_BACK } });
  }, [navigate, direct, fallback, returnFocus]);
}
