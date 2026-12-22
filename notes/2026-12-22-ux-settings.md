# UX-044 to UX-046: Settings is a menu, Premium is a full page

- **Problem:** Settings was one page over 6,000px high on a phone, the paywall mixed a floating close button with the header and tab bar, and the translation menu had one, disabled choice.
- **Change:**
  - `/settings` is a menu of eight short pages in three cards. Each row says how it is set now ("Steady goal, 20 XP a day"). Pages are at `/settings/<page>`; `domain/settings.ts` lists them.
  - Links to one setting keep their old form (`/settings#daily-goal`, `#reminders`, `#premium`, `#level`, `#appearance`). `SettingsScreen` turns its own history entry into the plain menu, then opens the page, so Back (Wize's or the browser's) goes to the menu, then to where the link was. Opened directly, the menu goes back to Profile, then Today. `#daily-goal` still scrolls to and focuses the goal.
  - Back lands on the row the page was opened from. An unknown page shows the menu.
  - Premium uses `FullPage`: Back at the top, no header or tab bar. Not now and Continue leave the same way (`useGoBack`). Opened directly, Back still goes to Today.
  - The translation is a line of text while there is one, and a menu once there are two (`TranslationSetting`).
  - The level check, opened directly, no longer leaves a Back that goes round in a circle.
- **Unchanged:** `DataSettings` (backup, restore, delete) is the same component on its own page, with the Wisdom in Action progress under it. No stored data changes.
- **Cost:** a link to one setting now takes two Backs to return, not one: the menu comes between.
- **Tests:** `settings.test.ts`, `SettingsScreen.test.tsx`, `e2e/profile.spec.ts`. Existing tests open the page they mean; the paywall tests look for Back instead of Close.
