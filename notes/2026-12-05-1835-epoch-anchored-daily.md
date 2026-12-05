# 2026-12-05 18:35 UTC — Daily selection that survives library growth (editions)

## Change

Adding studies used to reshuffle the daily proverb for **every** date. The cycle length is the library size, so a new size moved every cycle boundary and seed. Effects on deploy: today's proverb changed for anyone who hadn't written yet, and about a month of short-gap repeats followed. PR #8 modelled 17 of 30 days repeating a study seen in the previous 54, with gaps as short as 8 days.

This PR makes library growth explicit and safe:

- **`LibraryEdition { size, from }`** (`domain/daily.ts`). `LIBRARY_EDITIONS` in `content/library.ts` currently holds one edition: 55 studies from 1970-01-01.
- **When a new edition starts on `from`**, a *transition cycle* begins. It is the studies the in-progress cycle had not yet shown, plus the new studies, shuffled. Full cycles of the larger library follow.
  - Every study is still shown once per cycle.
  - No date before `from` changes.
  - No proverb shows on two consecutive days: the swap guard covers both seams.
  - New content arrives on a known date.
- **Focus pools** (`domain/personalise.ts`) grow on the same date through the same mechanism.
- **Studies beyond the last edition** stay out of the daily rotation (they are in Explore). `editions.test.ts` fails until an edition covers them.
- **Pinning:** `editions.test.ts` pins merged editions (`MERGED_EDITIONS`), so an existing edition can't be edited or removed by accident.
- **CLAUDE.md:** the content convention now says to append an edition with every content batch.
- **No user-visible change today.** A throwaway test compared this branch with main's original `daily.ts`/`personalise.ts` and the picks were identical:
  - no focus: every date 2020-01-01 to 2030-12-13;
  - every 1- and 2-topic focus: every 7th date over the same range;
  - 48,616 picks in total.

## Research

- PR #8's notes measured the reshuffle cost and recommended this before any further content batch.
- First design: a new edition waited for the next cycle boundary. The reviewer showed this could delay new studies by up to a full cycle: PR #8's studies would first appear on 2027-01-27. It also cut focus-pool cycles short. I replaced it with the transition-cycle design, which fixes both.
- I checked the worry that a library or focus pool divisible by 3 would hide studies, because non-focus days are `day % 3 === 2`. It doesn't: each cycle reshuffles, so positions map to different studies. For example, the money pool of 9 covers all 9 on focus days over two years.

## Ideas

- **README "Daily selection" paragraph** (README.md:65) should mention editions and transition cycles. I didn't change it because open PR #7 edits README.md.
- **Scenarios for the batch-2 studies** (see PR #8's notes).
- **Deploy-date guard:** `from` must be chosen at merge time. A future run could add a lightweight check, for example a `scripts/` command that prints each edition's start and warns when one is within 2 days of today.

## Rejected

- **Boundary-aligned activation** (first version): new studies could wait up to one full cycle (about 2 months), and focus cycles were cut short.
- **Fixed-epoch cycles keyed only on study IDs (no dates):** impossible. A pure function can't know which dates were already shown without a date for the change.
- **Making the guard lenient** (silently leaving new studies out of the rotation): new content could vanish from daily use unnoticed. A failing test with a fix-it message is safer.

## Concerns

- **Interaction with PR #8** (studies 55 → 63). Whichever PR merges second must make one small addition:
  - In `LIBRARY_EDITIONS`: `{ size: 63, from: '<at least 2 days after deploy>' }`.
  - In `MERGED_EDITIONS` in `editions.test.ts`: the same entry.
  - **If this PR merges first and #8 follows unchanged**, the main deploy fails its tests and the site stays on the previous version. Nothing breaks for users, but #8 needs that addition first.
  - **If #8 merges first**, this branch's guard test fails until the same addition is made here.
  - Either way, after both are in, PR #8's reshuffle concern disappears.
- **`from` must be in the future at deploy.** If it is already in the past when the deploy lands, dates from `from` up to the deploy reshuffle. This is the old bug, but bounded to those few days. Pick a date at least 2 days after the expected merge.
- **README.md** is stale on selection (see Ideas) and on counts (PR #8 noted "45 studies / 20 scenarios").
- **vision.md:** §13 step 11 asks runs to update Part B. This run's instructions and §17 forbid it, so the proposals are below.

## Proposed vision.md updates

- **§7.1 Today:** "deterministic daily proverb (seeded shuffle per cycle, no consecutive repeats, pinned by existing entries; the library grows by editions, so adding studies never changes an earlier date)".
- **§7.1 Quality:** 125 unit tests (main had 116; PRs #7 and #8 change this count too).
- **§10 Product:** "**Library editions** (this PR): new studies join the daily rotation on a set date through a transition cycle (the unshown rest of the current cycle plus the new studies), so earlier dates never change and cycles stay complete. Known limitation: the edition date must be chosen at merge time."
- **§7.2 G6:** remove "growing the library reshuffles daily selection" if PR #8's proposed text added it.
- **Next recommended task** (for the notes, not a roadmap): scenarios for the 25+ studies without one, starting with batch 2's strongest candidates.
