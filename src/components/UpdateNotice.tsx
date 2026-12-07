import { useEffect } from 'react';
import { onUpdateReady } from '../platform/serviceWorker';
import { useToast } from './Toast';

export const UPDATE_MESSAGE = 'A new version of Wize is ready';

/**
 * When a new release has downloaded in the background, say so calmly and
 * offer a Refresh. Nothing reloads by itself, so nobody loses their place
 * mid-sentence. Dismissing it is fine: the new version starts once every Wize
 * tab has been closed, and the notice comes back on reload until then.
 */
export function UpdateNotice() {
  const toast = useToast();
  useEffect(() => onUpdateReady((apply) => toast(UPDATE_MESSAGE, { label: 'Refresh', onClick: apply }, { persistent: true, icon: 'update' })), [toast]);
  return null;
}
