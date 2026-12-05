# 2026-12-05 16:32 — Act → follow-through check-in

## Change

On the Reflect step of today's guided session, Wize brings back the user's most recent non-empty **Act** answer from the last three days ("Your plan from yesterday" / "Your plan from Tuesday"). It shows the proverb reference and asks, without judging: "Did you get to try it? However it went, it's worth a line."

- **Note how it went** starts today's notes with "How yesterday's plan went: " and focuses the field. On Quick days it brings the notes field into view. Existing notes are added to on a new line, never replaced, and only once.
- The suggested text is **shown, not saved**. It is saved with the user's first real edit, so a tap alone never creates an entry or marks the day as reflected. The same now applies to the Wisdom in Action "Reflect in your journal" prefill, which used to save the question straight away.
- **Open that entry** opens the original entry. **×** hides the card for this visit; nothing is stored.
- The card shows on today only. A plan written today, including one written for an earlier day's proverb, never comes back as "yesterday's". Once today's saved notes contain the follow-up line, the card stays away on later visits. After a tap it stays in place ("Started in your notes below"), so the journal doesn't jump while you type.
- New pure module `domain/followThrough.ts` with 9 unit tests. No new storage and no migration. README updated.

## Research

- vision.md §5.1 (the Review row: "yesterday's 'Act' commitment comes back as a check-in"), §7.2 G5 ("the 'Act' answer is never revisited") and §8 (Act → follow-through loop: low–medium effort, carries to iOS) all name this gap.
- Checked in a browser (Chromium via Playwright, 375×740 and 1366×900, light and dark, against `vite preview`). No horizontal overflow, no console errors, no targets under 44px in the card, and no shift in the journal's position while typing. Behaviour checked: focus lands in notes, Quick mode, append to existing notes, no card on the Read step, on past days or for plans older than 3 days, hide moves focus to the step region, and no duplicate line after switching to the one-page view and back. Not checked: a real iPhone, a screen reader, motion by eye.

## Ideas

- **Done panel:** show "You followed up on yesterday's plan" in "What you did". This would need a cheap derived flag (`hasFollowedUp`).
- **One-page view:** show the same card above the journal in `ProverbStudyView`.
- **Structured follow-through:** a small "Tried it / Not yet / Went differently" choice stored on today's entry. That would allow "commitments kept" progress (§5.1 Visible progress) without parsing notes. It needs a versioned entry field, so make it its own run.
- **Quick days:** a slimmer variant of the card (quote plus one link) to keep Quick truly quick at 375px.

## Rejected

- **Card at the top of the Read step:** tried first. At 375px it pushed today's proverb below the fold, and "Note how it went" skipped reading the proverb.
- **Hiding the card as soon as notes held the follow-up line:** autosave would have removed it about 600ms after the tap, moving the journal up 270px mid-sentence. Now it is decided once per visit.
- **Saving the starter text immediately:** a single tap marked the day reflected and ticked the week (the reviewer flagged this as overstating practice).

## Concerns

- No open PRs or unmerged branches at the time of this run.
- vision.md §13 step 11 asks runs to update the file. §17 and this run's instructions say improvement runs must not, so the proposed updates are below.
- Behaviour change outside the card: the Wisdom in Action journal prefill is now unsaved until the user types. Before, tapping "Reflect in your journal" alone created an entry and counted the day as reflected.

## Proposed vision.md updates

- §7.2 G5: mark as **partly resolved**. The Act answer now returns as a next-day check-in on the Reflect step. Resurfacing older entries and progress over time remain open.
- §10 Product: "**Act → follow-through check-in** (this PR): the most recent Act answer from the last 3 days returns on today's Reflect step. 'Note how it went' starts today's notes with a follow-up line, unsaved until the user writes. Known limitations: guided session only, not the one-page view; no structured 'tried it' state; not tested on a real iPhone or with a screen reader."
- §10 also notes that journal prefills are now saved only on the first edit.
- §7.1 Quality: 125 unit tests.
