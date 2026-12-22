# UX-028 to UX-033: the journal reads like a journal

- **Problem:** previews ran answers together, past entries opened as a form with a line meant for new writing, a deleted entry was gone for good, filters showed over a handful of entries, and a search with no matches was a dead end.
- **Change:**
  - Previews show one answer in serif, then the plan on its own line with the footprints icon (`entryPreview`, `EntryCard`).
  - Entries opened from the Journal are for reading (`EntryReading`): only what was written, headed "What you wrote". Edit opens the usual autosaving editor; Done leaves it only once the words are kept. Today's Reflect step is still an editor, and says "What you wrote" when there is writing to come back to.
  - Delete offers Undo for ten seconds, on any screen, held while pointed at or focused. After a delete by keyboard, focus goes to Undo. `journalStore.restore` puts back the identical entry and never writes over one with the same id. A blank editor open for that day takes the restored entry up; words typed since stay as their own entry.
  - One entry open in two tabs: an editor with nothing unsaved follows the other tab; unsaved words are merged on save (`mergeWords`), so neither tab overwrites the other. Words typed after the other tab deletes the entry are kept as an entry of their own, and Undo there still works.
  - Search treats curly and straight quotes alike.
  - An open editor survives turning a tablet, tapping its own card and clearing every answer (`journalVisit.ts`).
  - Each filter shows from 8 entries, when it has more than one choice, or while in use.
  - No matches: the message says what to clear and does it.
- **Other data:** XP is credited once per entry id and achievements stay once noticed, so delete and Undo change neither. Learning is not tied to entries after its first seed.
- **Tests:** `Journal.test.tsx`, `journal.test.ts`, `storage.test.ts`, `Toast.test.tsx`, `e2e/journal.spec.ts`. `first-day.spec.ts` now expects the desktop pane to read, not edit; the preview tests expect the plan apart.
