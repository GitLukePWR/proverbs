# UX-023 to UX-027: Profile is about the person

- **Problem:** Profile repeated Progress (level, XP, streak, freezes), opened with a figure rather than the user, showed nothing they had written, and kept a paragraph of XP rules mid-page.
- **Change:**
  - The header leads with the character, "Reflecting since" and focus areas (`ProfileHeader`). The date is the day the first saved reflection was written (`reflectingSince`); with none, there is no line. `title` is a prop, ready for a name (UX-048).
  - "In your words" (`OwnWords`): the latest plan, what the user said about it, and counts that open Journal and Saved. An unanswered plan asks "How did it go?" and opens the entry, where the answer is given. With only saved proverbs the heading is "Kept by you".
  - "What's next" (`WhatsNext`): the journey in progress reflected in most recently, and one achievement (`nextAchievement`): a counted one from half way, else the first still ahead. A run of days that has ended is never called close.
  - Streak, freezes and level are one card that opens Progress. A figure at zero is left out.
  - XP rules are behind "How XP works". The freeze explanation and its Premium link moved to Progress, under the freeze figure.
- **Privacy:** plan text is on this screen only. Links carry entry ids.
- **Also:** an entry opened from Profile has "Back", not "Journal", because that is where it goes. "Change" beside focus areas lands on them in Settings.
- **Tests:** `ProfileScreen.test.tsx`, `ProgressScreen.test.tsx`, `achievements.test.ts`, `followThrough.test.ts`, `journal.test.ts`, `journeys.test.ts`, `e2e/profile.spec.ts`. The old tile, level and freeze checks on Profile now expect the single row; `character.spec.ts` finds the character row by its new marker.
