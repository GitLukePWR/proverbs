# UX-011 to UX-015: shared motion

- **Problem:** going back looked like going forward and some screens snapped in; a tapped tab stayed dark on a slow load; saving a proverb moved nothing; the autosave message swapped abruptly, and a failed save pushed the writing down; messages vanished in one step.
- **Screens (UX-011):** `screenMotion` in `domain/navigation.ts` decides from the navigation alone: tabs fade (160ms), deeper slides from the right, back from the left (240ms). `useScreenMotion` plays it on one element around the screen, without remounting it. The attribute is removed when it ends, so nothing pinned sits in a transformed element. Days and chapters move the way they run. On a wide screen the journal's list stays still and only the open reflection fades. After a loading placeholder the screen fades in. A swipe the browser animates itself is not animated twice, where the browser reports it. The old per-screen rises are gone.
- **Tabs (UX-012):** the lit tab follows the router's pending location. Tapping the tab you came from cancels the load.
- **Saving a proverb (UX-013):** the bookmark fills and pops, only for a save made there.
- **Autosave (UX-014):** each change fades in, with a soft tick on a save. Every message fits the space held for it, so the words never move. Why a save failed now shows below the writing.
- **Messages (UX-015):** a 160ms fade out, within the time a message was already up.
- **Reduced motion:** screens show at once.
- **Tests:** `navigation.test.ts`, `Toast.test.tsx`, `BookmarkButton.test.tsx`, `SaveIndicator.test.tsx`, `e2e/motion.spec.ts`. `UpdateNotice.test.tsx` now waits for the notice to fade before it checks that it has gone.
- **Found on the way:** the first save added a "Started" line under the writing as you left the field, which moved Next from under your finger and lost the tap (`sprint-five.spec.ts` caught it). That line now appears only for a reflection that already had one when it opened.
