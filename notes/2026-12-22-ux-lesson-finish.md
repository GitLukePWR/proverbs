# UX-019 to UX-022: a calmer lesson finish, a warmer Done

- **Problem:** the lesson finish showed an accuracy percentage and played the ring of light, while finishing the day got nothing. Done stacked up to eight blocks, and an achievement toast covered “This week”.
- **Change:**
  - The lesson and review finish show what was practised and answered well, as counts, under a small tick. The line under the heading still says what comes back.
  - The ring of light plays at Done (`DoneMark`), about 840ms in all, only as today is completed. `dayDoneOn` in the device-only achievement log remembers it, so a reload, an edit or a return never plays it again. A past day caught up on is quiet: one celebration a day.
  - The Done card holds the finish, your plan, this week and tomorrow. The checklist went, because the steps above already tick off the same three things. Below the card: the lesson if it was skipped, a review, the journey, the reminder offer, then your reflection and journal.
  - An achievement reached by writing shows inside the Done card. Reflect holds the toast (`useCelebrationHold`), because tapping Finish leaves the editor before Done appears. Leaving Reflect for any other screen still brings the toast, once.
- **Not changed:** an outfit unlocked while writing is still a toast, and accuracy by week stays in the Premium stats.
- **Tests:** `DailySession.test.tsx`, `achievementStore.test.ts`, `LessonPlayer.test.tsx`, `e2e/motion.spec.ts`, `e2e/progress.spec.ts`. `progress.spec.ts` now expects the first reflection in the Done card; `first-day.spec.ts` reads the finished lesson from the steps.
- **Found on the way:** the header could stay hidden after Done jumped to its top (`useHideOnScroll`), and turning a tablet rebuilt the session, which would have lost an achievement shown on Done. Both fixed. The journal test in `motion.spec.ts` now presses Edit first, as entries open for reading.
