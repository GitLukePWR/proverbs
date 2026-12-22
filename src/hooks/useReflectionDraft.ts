import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { services } from '../app/services';
import { toDateKey } from '../domain/dates';
import { EMPTY_ANSWERS, createEntry, isEntryEmpty, mergeWords, sameWords, type EntryWords } from '../domain/journal';
import type { DateKey, JournalEntry, Proverb, PromptKey, ReflectionAnswers } from '../domain/types';

/** `unsaved`: the browser blocks storage, so the writing is held in memory only and goes with the tab. */
export type SaveStatus = 'idle' | 'pending' | 'saved' | 'unsaved' | 'error';

/** Where a successful write leaves the draft. In memory only, it is never called saved. */
const keptStatus = (): SaveStatus => (services.storageIsPersistent ? 'saved' : 'unsaved');

const wordsOf = (entry: EntryWords | undefined): EntryWords => ({ answers: entry?.answers ?? EMPTY_ANSWERS, notes: entry?.notes ?? '' });

const AUTOSAVE_DELAY_MS = 600;
const RETRY_DELAY_MS = 5000;

interface Options {
  proverb: Proverb;
  /** Existing entry to edit, if any. */
  entry: JournalEntry | undefined;
  /** Daily date this reflection belongs to (null when journaling from Explore). */
  dailyDate: DateKey | null;
}

/**
 * Local editing state for one reflection, autosaved to the journal store.
 *
 * - Nothing is stored until the user writes something.
 * - Edits are debounced, then flushed immediately on unmount, tab hide or page unload.
 * - Another tab's edits to the same entry are followed, or merged with unsaved ones; never overwritten.
 * - If the entry is deleted while its editor stays open (in another tab), words typed since are kept as an entry of their own.
 * - Clearing every field keeps the (now empty) entry; deletion is always explicit.
 */
export function useReflectionDraft({ proverb, entry, dailyDate }: Options) {
  const [answers, setAnswers] = useState<ReflectionAnswers>(entry?.answers ?? EMPTY_ANSWERS);
  const [notes, setNotes] = useState(entry?.notes ?? '');
  const [status, setStatus] = useState<SaveStatus>(() => (entry ? keptStatus() : 'idle'));
  const [savedAt, setSavedAt] = useState<string | undefined>(entry?.updatedAt);
  const [createdAt, setCreatedAt] = useState<string | undefined>(entry?.createdAt);

  const [entryId, setEntryId] = useState(entry?.id);
  // The words as last read from, or written to, the stored entry. Text that
  // differs from them is not saved yet.
  const [base, setBase] = useState<EntryWords>(() => wordsOf(entry));
  // The version last taken from the store after opening, if any.
  const [adopted, setAdopted] = useState<JournalEntry | null>(null);

  // The entry can change while this editor is open: Undo after a delete puts
  // it back, or another tab writes to it. While nothing here is unsaved the
  // editor follows it, so the day never gets a second entry and later typing
  // starts from the latest words. Unsaved words here are never replaced
  // (persist merges the two).
  const here = { answers, notes };
  const canFollow = entryId ? entry?.id === entryId && sameWords(here, base) && !sameWords(entry, base) : isEntryEmpty(here);
  if (entry && canFollow) {
    setEntryId(entry.id);
    setAdopted(entry);
    setBase(wordsOf(entry));
    setAnswers(entry.answers);
    setNotes(entry.notes);
    setStatus(keptStatus());
    setSavedAt(entry.updatedAt);
    setCreatedAt(entry.createdAt);
  }

  const entryIdRef = useRef<string | undefined>(entry?.id);
  const baseRef = useRef(base);
  const draftRef = useRef<EntryWords>({ answers, notes });
  const dirtyRef = useRef(false);
  useLayoutEffect(() => {
    if (!adopted) return;
    entryIdRef.current = adopted.id;
    baseRef.current = draftRef.current = wordsOf(adopted);
    dirtyRef.current = false;
  }, [adopted]);
  const timerRef = useRef<number | undefined>(undefined);
  const failedRef = useRef(false);
  /** Whether anything was typed after the entry had gone: those words are new, and never part of what was deleted. */
  const typedSinceGoneRef = useRef(false);
  // Latest context in a ref, so `persist` stays stable across parent re-renders
  // (otherwise the flush-on-leave listeners would be torn down and re-added).
  const contextRef = useRef({ proverb, dailyDate });
  useLayoutEffect(() => {
    contextRef.current = { proverb, dailyDate };
  }, [proverb, dailyDate]);

  /**
   * Save now. False only when the writing could not be kept (it stays on
   * screen, and saving is retried). `leaving`: the editor is closing, which
   * is also how it ends when its own entry is deleted on this screen.
   */
  const persist = useCallback(({ leaving = false }: { leaving?: boolean } = {}): boolean => {
    window.clearTimeout(timerRef.current);
    if (!dirtyRef.current) return true;
    dirtyRef.current = false;
    // Read what is really stored: another tab may have written since.
    services.journal.repository.sync();
    const existing = entryIdRef.current ? services.journal.get(entryIdRef.current) : undefined;
    if (entryIdRef.current && !existing) {
      // Deleted from the screen this editor is on: never resurrect it.
      if (leaving && !typedSinceGoneRef.current) return true;
      // Deleted in another tab, and written in since: these words start an
      // entry of their own, so Undo there can still put the old one back.
      entryIdRef.current = undefined;
      baseRef.current = wordsOf(undefined);
      setEntryId(undefined);
      setBase(wordsOf(undefined));
    }

    const typed = draftRef.current;
    const draft = existing ? mergeWords(baseRef.current, typed, existing) : typed;
    try {
      // Don't create a record until there's something to keep. Existing entries
      // that are cleared are kept (empty) rather than silently deleted; empty
      // entries are hidden from the journal and can be removed explicitly.
      if (!existing && isEntryEmpty(draft)) {
        failedRef.current = false;
        setStatus('idle');
        return true;
      }
      const now = new Date();
      const next: JournalEntry = existing
        ? { ...existing, answers: { ...draft.answers }, notes: draft.notes, updatedAt: now.toISOString() }
        : createEntry({ ...contextRef.current, writtenOn: toDateKey(now), now, answers: draft.answers, notes: draft.notes });
      services.journal.save(next);
      entryIdRef.current = next.id;
      baseRef.current = draftRef.current = wordsOf(next);
      setBase(wordsOf(next));
      if (!sameWords(draft, typed)) {
        setAnswers(next.answers);
        setNotes(next.notes);
      }
      setEntryId(next.id);
      setSavedAt(next.updatedAt);
      setCreatedAt(next.createdAt);
      failedRef.current = false;
      setStatus(keptStatus());
      return true;
    } catch {
      // Keep the draft on screen and keep trying; never pretend it saved.
      dirtyRef.current = true;
      failedRef.current = true;
      setStatus('error');
      timerRef.current = window.setTimeout(() => persistRef.current({ leaving }), RETRY_DELAY_MS);
      return false;
    }
  }, []);
  const persistRef = useRef(persist);

  const schedule = useCallback(() => {
    dirtyRef.current = true;
    typedSinceGoneRef.current = !!entryIdRef.current && !services.journal.get(entryIdRef.current);
    // In memory only, "Saving…" would be a false promise. Once a save has failed, it stays failed
    // until one succeeds, so the warning is said once and never comes and goes while you write.
    setStatus(!services.storageIsPersistent ? 'unsaved' : failedRef.current ? 'error' : 'pending');
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => persist(), AUTOSAVE_DELAY_MS);
  }, [persist]);

  // `save: false` puts suggested text (a prefill) on screen without saving it.
  // It is saved with the user's first real edit, so a tap alone never creates
  // or completes a reflection.
  const setAnswer = useCallback(
    (key: PromptKey, value: string, { save = true }: { save?: boolean } = {}) => {
      const next = { ...draftRef.current.answers, [key]: value };
      draftRef.current = { ...draftRef.current, answers: next };
      setAnswers(next);
      if (save) schedule();
    },
    [schedule],
  );

  const updateNotes = useCallback(
    (value: string, { save = true }: { save?: boolean } = {}) => {
      setNotes(value);
      draftRef.current = { ...draftRef.current, notes: value };
      if (save) schedule();
    },
    [schedule],
  );

  // Flush on unmount and when the page is hidden or closed. If saving is
  // failing, ask the browser to warn before the tab is closed.
  useEffect(() => {
    const flush = () => persist();
    const onVisibility = () => document.visibilityState === 'hidden' && flush();
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      flush();
      if (failedRef.current && dirtyRef.current) e.preventDefault();
    };
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('visibilitychange', onVisibility);
      persist({ leaving: true });
    };
  }, [persist]);

  // Takes no arguments, so it can be handed straight to an event.
  const flush = useCallback(() => persist(), [persist]);

  return { adopted: adopted !== null, answers, notes, status, savedAt, createdAt, setAnswer, setNotes: updateNotes, flush };
}
