import { AlertCircle, Check, Loader } from 'lucide-react';
import { services } from '../app/services';
import { formatTime } from '../domain/dates';
import { useChanged } from '../hooks/useChanged';
import type { SaveStatus } from '../hooks/useReflectionDraft';

/**
 * Where the writing stands, quietly: each change fades in, and a save that
 * has just happened settles its tick. It sits above the writing, so every
 * message fits the space it always holds and the words never move. A failed
 * save says what to do here, and why below the words (`SaveProblem`).
 *
 * It has its own line until its container (the journal's card) is wide
 * enough to hold the longest message beside the heading, so no message
 * changes where it sits.
 */
export function SaveIndicator({ status, savedAt }: { status: SaveStatus; savedAt?: string }) {
  // Opening something already saved is not a change, so nothing moves then.
  const changed = useChanged(status);

  let content;
  if (status === 'pending') {
    content = (
      <>
        <Loader size={16} className="shrink-0 animate-spin motion-reduce:animate-none" aria-hidden /> Saving…
      </>
    );
  } else if (status === 'saved' && savedAt) {
    content = (
      <>
        <Check size={16} className={`shrink-0 text-sage-deep ${changed ? 'animate-tick' : ''}`} aria-hidden /> Saved on this device · {formatTime(savedAt)}
      </>
    );
  } else if (status === 'unsaved') {
    content = (
      <>
        <AlertCircle size={16} className="shrink-0 text-clay" aria-hidden /> <span className="text-clay">Not saved. Kept only while this tab is open.</span>
      </>
    );
  } else if (status === 'error') {
    content = (
      <>
        <AlertCircle size={16} className="shrink-0 text-clay" aria-hidden /> <span className="text-clay">Not saved yet. Keep this tab open.</span>
      </>
    );
  } else {
    // Never promise to autosave when nothing can be kept (StorageWarning says why).
    content = services.storageIsPersistent ? <>Autosaves as you write</> : null;
  }
  return (
    // On a phone, "Not saved. Kept only…" needs two lines, so they are held from the start.
    <p
      role="status"
      aria-live="polite"
      data-save-status={status}
      className={`flex shrink-0 items-start text-caption text-muted ${services.storageIsPersistent ? 'min-h-[1.25rem]' : 'min-h-[2.5rem] @sm:min-h-[1.25rem]'}`}
    >
      <span key={status} className={`inline-flex items-center gap-1.5 ${changed ? 'animate-fade' : ''}`}>
        {content}
      </span>
    </p>
  );
}

/**
 * Below the writing, from the first failed save until one succeeds: why. It
 * sits in the gap that is always there and takes no room of its own, so the
 * button you are reaching for as you leave the field never moves.
 */
export function SaveProblem({ status }: { status: SaveStatus }) {
  if (status !== 'error') return null;
  return (
    <div className="relative">
      <p role="alert" className="absolute inset-x-0 top-1.5 text-caption text-clay">
        Browser storage is full or blocked.
      </p>
    </div>
  );
}
