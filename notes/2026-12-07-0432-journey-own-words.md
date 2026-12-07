# Journey map: "In your own words"

## Change

The journey map (`#/journey/:id`) now shows the user's own words for each step they have reflected on: one line from their latest journal entry on that proverb (Act first, because a journey is about practice; then Reflect, Understand, notes), with the date, prompt label and an "Open entry" link.

- **Journey in progress:** a closed disclosure below the step list, "In your own words · N steps". Opening it shows the lines.
- **Journey complete:** the section moves up under the progress card as the journey's ending, "What you took from it", open by default and closable. The completion note now reads "What you wrote is below, and any step is here to revisit."
- Pure `journeyReflections()` in new `src/domain/journeyRecap.ts`. The "first non-empty part" logic is now one shared `entryExcerpt(entry, order)` in `domain/journal.ts`, used by both Looking back and the recap.
- Nothing new is stored. Links carry the entry ID only. No journal text in URLs, share text or logs.

## Research

- vision.md §5.1 (Journeys row): "Paths end in reflection and a personal takeaway, not a test score." Review row: "Review includes your own words." §1.1: "It becomes more valuable with use."
- Before this, a completed journey showed only a one-line "Journey complete" note (see `before-complete-*.png` in the run; checked with Playwright).
- Contrast measured from tokens: `text-muted` on `sage-wash` is 4.93:1 light and 6.30:1 dark; `sage-deep` on `sage-wash` 5.05:1 light, 7.16:1 dark.

## Ideas

- **A written journey takeaway.** One optional question on completion ("Which of these do you want to keep practising?") with somewhere to write the answer. It needs a place to store it: either a new optional field on an entry or a small store that joins the backup format. Make it its own run; an earlier draft of this PR asked the question with nowhere to answer, and review rightly flagged that.
- **Component tests.** The repo has no React Testing Library or DOM environment. If one is added later, cover JourneyRecap's heading switch, empty render and link names.
- **"Then and now" on Today** (from the Looking back notes) could reuse `entryExcerpt` too, as could #16's recall review ("What you planned then").
- **Persist the disclosure choice per session** if users find re-opening it tedious. Left out: `<details>` state resets on each visit, which errs on the private side.

## Rejected

- **Showing the lines open while a journey is in progress.** The map is reached from Explore and Today, not only the Journal, so journal text (often a Reflect answer on anger or speech) would appear unasked. The reviewer flagged this; it now starts closed.
- **Quoting only Act answers on completion.** Many users answer only Reflect or Understand; Act-only would leave those steps blank. Act-first ordering plus a closable section is the compromise.
- **Inline quotes inside the step list rows.** Rows are whole-row links to the study; the quote relates to the entry, so mixing them would confuse the link target.
- **Adding RTL/jsdom for one component test.** A new dev dependency for one test isn't justified; the logic is in the tested domain function.

## Concerns

- vision.md §13 step 11 asks runs to update Part B; this run follows the improvement-run rule (§17) and records it below instead.
- Open PR #16 (recall review) quotes the user's Act answer on Today. If both merge, consider using `entryExcerpt` there too to avoid a third copy of the excerpt logic. No file overlap with #14–#17.

## Proposed vision.md updates

- §10 Product: "**Journey recap** (PR #18): the journey map shows one line of the user's own words per reflected step; on completion it becomes the ending, 'What you took from it'. Derived from the journal; nothing stored. Known limitations: no written takeaway yet; disclosure state is not remembered."
- §7.2 G5 (review/continuity): note partial progress: Looking back (Journal), Act follow-through (Today), journey recap (journey map).
- Next recommended task: a written journey takeaway (needs a small storage decision), or a committed browser journey test for journeys (T6).

## Progress

Status: PR opened
Resumed: 0

- [x] Baseline tests: typecheck pass, 164 tests pass, build pass
- [x] Change made
- [x] Tests added (9 in journeyRecap.test.ts, 2 for entryExcerpt)
- [x] Tests pass: 175, typecheck and build pass
- [x] Review done (independent subagent; findings addressed, see PR)
- [x] PR opened (#18)
