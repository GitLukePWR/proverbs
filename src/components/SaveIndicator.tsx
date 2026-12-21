import { AlertCircle, Check, Loader } from 'lucide-react';
import { useState } from 'react';
import { services } from '../app/services';
import { formatTime } from '../domain/dates';
import type { SaveStatus } from '../hooks/useReflectionDraft';

/**
 * Where the writing stands, quietly: each change fades in, and a save that
 * has just happened settles its tick. It sits above the writing, so every
 * message fits the space it always holds and the words never move; what a
 * failed save needs to add goes below them (`SaveProblem`).
 */
export function SaveIndicator({ status, savedAt }: { status: SaveStatus; savedAt?: string }) {
  // Opening something already saved is not a change, so nothing moves then.
  const [shown, setShown] = useState({ status, changed: false });
  if (shown.status !== status) setShown({ status, changed: true });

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
        <Check size={16} className={`shrink-0 text-sage-deep ${shown.changed ? 'animate-tick' : ''}`} aria-hidden /> Saved on this device · {formatTime(savedAt)}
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
        <AlertCircle size={16} className="shrink-0 text-clay" aria-hidden /> <span className="text-clay">Not saved yet. Trying again.</span>
      </>
    );
  } else {
    // Never promise to autosave when nothing can be kept (StorageWarning says why).
    content = services.storageIsPersistent ? <>Autosaves as you write</> : null;
  }
  return (
    // On a phone it has a line of its own (two where its one message, "Not saved…", needs them).
    <p
      role="status"
      aria-live="polite"
      data-save-status={status}
      className={`flex basis-full items-start text-caption text-muted sm:basis-auto sm:items-center ${services.storageIsPersistent ? 'min-h-[1.25rem]' : 'min-h-[2.5rem] sm:min-h-[1.25rem]'}`}
    >
      <span key={status} className={`inline-flex items-center gap-1.5 ${shown.changed ? 'animate-fade' : ''}`}>
        {content}
      </span>
    </p>
  );
}

/** Below the writing while saving keeps failing: why, and what to do. */
export function SaveProblem({ status }: { status: SaveStatus }) {
  if (status !== 'error') return null;
  return (
    <p role="alert" className="mt-5 text-body-sm text-clay">
      Your browser’s storage is full or blocked. Keep this tab open: Wize saves your words as soon as it can.
    </p>
  );
}
