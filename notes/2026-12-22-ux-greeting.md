# UX-016 to UX-018: a greeting that fits the moment

- **Problem:** every visit opened the same way, at 07:10 or 23:10. After a missed day a tall card pushed the Scripture to 1,236px down an 812px screen, and said the same after one day or thirty.
- **Change:**
  - One greeting on Today, chosen by `greetingFor` (`src/domain/greeting.ts`). First match wins: day finished, lesson part-done, a return after missed days, a plan written yesterday, then the time of day. Missing facts are left out. It never shows plan or journal text.
  - The line takes the place of the "Today" label above the date. On a phone the second sentence has its own row, so the day's arrows never move.
  - A return is one short card in the same place, once a day: covered by a freeze, 1–2, 3–13, or 14 or more whole days missed. The Scripture now starts about 500px down. Closing the card (or moving on) brings back the everyday line, which does not welcome you again.
  - The review list and both buttons left the card: the proverb is right below it, and Practise offers Review.
  - `useDayPart` follows the clock as `useToday` does. What the greeting says about your progress is taken when you arrive and held while a step, or the one-page view, stays open, so the first saved word never turns it into "That's today done." mid-sentence or takes the welcome back card away. Only the time of day moves on. The one-page view says the day is done on the next arrival: a reload, or coming back from another tab, day or view.
  - Welcome back is also decided when the app wakes on a later day, not only when Today opens.
- **Beyond the message table:** afternoon says "Good afternoon. Here's today's proverb."; midnight to 5 says "Hello."; with part of the session done and nothing else to say, only the hello.
- **For the name (UX-048):** `Greeting.opening` is separate from `detail`, so a name can join the opening.
- **Tests:** `greeting.test.ts`, `TodayScreen.test.tsx`, `HabitSettings.test.tsx`, `e2e/habit.spec.ts`. The welcome back tests now expect the short card, with no catch-up list or "Start review".
