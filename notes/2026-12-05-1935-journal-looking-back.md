# Looking back on the Journal (2026-12-05 19:35)

## Change

- **`src/domain/lookBack.ts`** (pure, tested). `pickLookBack(entries, today)` picks one past reflection that is at least 7 days old and not empty:
  1. An exact whole-year anniversary, 1–10 years back, nearest first ("A year ago today"). Days that don't exist are skipped (29 February).
  2. Otherwise a deterministic daily rotation over older entries, labelled by age ("5 weeks ago", "3 months ago"). It avoids showing the same entry two days running when there is a choice.
  - It shows one answer: Reflect first (where the proverb touched their life), then Act, Understand, then notes.
- **`src/components/LookingBack.tsx`**: a sage-wash card at the top of the Journal, above search. It has:
  - the label;
  - the reference, date and which answer is shown;
  - the user's words, clamped to 3 lines;
  - "Read the whole entry" (links by entry ID only);
  - "Not now", which hides the card until tomorrow. This is kept in memory for the session only, so nothing is stored.
- **`JournalScreen`**: renders the card, plus an `sr-only` "All entries" h2, so the search and list aren't nested under "Looking back" in heading navigation. After "Not now", focus moves to that heading, not the search box, so no on-screen keyboard pops up.
- 20 new unit tests (116 → 136).

## Research

- **vision.md:**
  - §1.1 Outcome 1: "It becomes more valuable with use"; "a review that uses their own words".
  - §7.2 G5: no resurfacing of past entries.
  - §8: "On this day / resurfacing", rated low complexity and carries to iOS.
- **The app, walked in Chromium at 375px and 1366px, light and dark:**
  - The Journal was a flat list.
  - Past entries come back only on the proverb's own page ("Your earlier reflections on…").
- **Contrast on `sage-wash`:**
  - muted: 4.93:1 (light), 6.3:1 (dark);
  - sage-deep eyebrow: 5.05:1 (light), 7.16:1 (dark);
  - ink: 12.6:1 (light).
- **Measured checks:**
  - no horizontal overflow at 375px;
  - every new control is ≥44px tall;
  - no console errors;
  - "Not now" hides the card, stays hidden after navigating away and back, and moves focus to the "All entries" heading;
  - the URL holds no journal text.

## Ideas

- **Move or mirror the card on Today's Done panel** once PR #7 (which edits `DailySession`/`TodayScreen`) has merged. Finishing the day is where "Looking back" would be felt most.
- **A Settings switch for "Looking back".** It would also give a persistent off, for people whose journal holds painful material. "Not now" is session-only by design.
- **A per-entry "Don't show this again".** It needs a small stored list of entry IDs. That list would have to go into the backup format and be removed when an entry is deleted, so it was left out of this slice.
- **A short fade/collapse when the card is dismissed.** At the moment it disappears instantly and the search moves up.
- **"Then and now":** when today's proverb was reflected on before, show the earlier answer beside today's Reflect prompt. That is part of the session, so it waits for #7 too.

## Rejected

- **Month and week anniversaries** ("A month ago today"). The reviewer pointed out that a daily writer would hit one every day, so "today" would stop meaning anything. Only whole years count now. Tested with one entry per day for 400 days.
- **Hiding the card while searching.** It would shift the search field as the user types, which §6.1 forbids. Instead the card stays above the search and is clamped to 3 lines.
- **Putting it on Today now.** It would conflict with open PR #7's changes to `TodayScreen.tsx` and `DailySession.tsx`.

## Concerns

- No file overlap with open PRs #7, #8 or #9.
- #7 resurfaces Act answers from the last 3 days. This PR uses entries ≥7 days old, so the two never show the same entry for the same reason.
- vision.md §13 step 11 asks runs to update Part B. This run did not (improvement runs must not edit vision.md, per §17); the proposed text is below.

## Proposed vision.md updates

- **§10 What has shipped → Product:**
  - "**Looking back** (PR #<n>): the Journal opens with one past reflection in the user's own words. Whole-year anniversaries come first ('A year ago today'); otherwise a daily rotation over entries at least a week old. 'Not now' hides it for the day."
  - Known limitations: Journal only, not Today; no persistent off switch; no dismiss animation.
- **§7.1 Journal:** add "a 'Looking back' card resurfacing one past entry".
- **§7.2 G5:** "Partly addressed: Looking back on the Journal; Act follow-through in #7."
- **§7.4:** remove "On this day resurfacing" from inferred opportunities once merged.
