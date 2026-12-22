import type { EntryPart } from '../../domain/journal';

/** Where the caret was: which answer, and the selection in it. */
export interface CaretPlace {
  part: EntryPart;
  start: number;
  end: number;
}

/**
 * What the journal remembers while the app is open. Its list and entry are
 * mounted afresh when the address changes or a tablet is turned, so this
 * lives outside them. Memory only: search words can reveal private writing.
 */
export const journalVisit: {
  query: string;
  /** Filters that have been offered, which then stay in place. */
  filters: { month: boolean; proverb: boolean };
  /** The entry open in the editor now (see `holdEditing`). */
  editing: { entryId: string; place: CaretPlace | null } | null;
} = { query: '', filters: { month: false, proverb: false }, editing: null };

/** Start again, as on a fresh load. */
export function resetJournalVisit() {
  journalVisit.query = '';
  journalVisit.filters = { month: false, proverb: false };
  journalVisit.editing = null;
}

function caretPlace(): CaretPlace | null {
  const field = document.activeElement;
  if (!(field instanceof HTMLTextAreaElement) || !field.dataset.answer) return null;
  return { part: field.dataset.answer as EntryPart, start: field.selectionStart, end: field.selectionEnd };
}

/**
 * Mark an entry as being edited until the returned function is called. An
 * editor for it that replaces this one straight away carries on where it was;
 * otherwise editing is over, and the entry next opens for reading.
 */
export function holdEditing(entryId: string): () => void {
  const before = journalVisit.editing;
  const mine = { entryId, place: before?.entryId === entryId ? before.place : null };
  journalVisit.editing = mine;
  return () => {
    mine.place = caretPlace();
    window.setTimeout(() => {
      if (journalVisit.editing === mine) journalVisit.editing = null;
    });
  };
}

/** Keep the editing just held for a screen that is still on its way. */
export function carryEditing(entryId: string) {
  const { editing } = journalVisit;
  journalVisit.editing = { entryId, place: editing?.entryId === entryId ? editing.place : null };
}
