import { AlertCircle, Check, Loader } from 'lucide-react';
import { services } from '../app/services';
import { formatTime } from '../domain/dates';
import type { SaveStatus } from '../hooks/useReflectionDraft';

export function SaveIndicator({ status, savedAt }: { status: SaveStatus; savedAt?: string }) {
  let content;
  if (status === 'pending') {
    content = (
      <>
        <Loader size={16} className="animate-spin motion-reduce:animate-none" aria-hidden /> Saving…
      </>
    );
  } else if (status === 'saved' && savedAt) {
    content = (
      <>
        <Check size={16} className="text-sage-deep" aria-hidden /> Saved on this device · {formatTime(savedAt)}
      </>
    );
  } else if (status === 'unsaved') {
    content = (
      <span className="inline-flex items-center gap-1.5 text-clay">
        <AlertCircle size={16} className="shrink-0" aria-hidden /> Not saved. Kept only while this tab is open.
      </span>
    );
  } else if (status === 'error') {
    content = (
      <span className="inline-flex items-center gap-1.5 text-clay">
        <AlertCircle size={16} aria-hidden /> Not saved yet — browser storage is full or blocked. Retrying; keep this tab open.
      </span>
    );
  } else {
    // Never promise to autosave when nothing can be kept (StorageWarning says why).
    content = services.storageIsPersistent ? <>Autosaves as you write</> : null;
  }
  return (
    <p role="status" aria-live="polite" className="inline-flex items-center gap-1.5 text-caption text-muted">
      {content}
    </p>
  );
}
