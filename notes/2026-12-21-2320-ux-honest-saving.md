# UX-001: honest saving

- **Problem:** with browser storage blocked, Wize showed a tick and "Saved on this device" for writing held in memory only.
- **Change:** a draft written to memory ends as `unsaved`, never `saved`. The reflection editor (Today and Journal entries) carries the same warning as Settings, from one component (`StorageWarning`). The Journal intro, the welcome card and Settings › Your data stop claiming the writing is stored.
- **Unchanged:** normal saving, and the "storage is full" error with its retry.
- **Tests:** `ReflectionJournal.test.tsx`, `e2e/blocked-storage.spec.ts`.
- **Lost tap:** the first save added a "Started" line under the writing as the tap on Next left the field. At times of day long enough to wrap that line, the button moved and the tap was lost. This was there before, and CI runs just after midnight caught it. The line now shows only for a reflection that was already started when it opened. `sprint-five.spec.ts` pins the time.
