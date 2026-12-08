import { useSyncExternalStore } from 'react';
import { isWide, subscribeToWide } from '../platform/layout';

/**
 * True on a wide screen (desktop or landscape tablet), where screens use two
 * columns. Use it only where the two layouts need different content (so an
 * element is never rendered twice); otherwise prefer the `lg:` CSS variants.
 */
export function useWideLayout(): boolean {
  return useSyncExternalStore(subscribeToWide, isWide, () => false);
}
