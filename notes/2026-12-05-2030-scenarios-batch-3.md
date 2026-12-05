# 2026-12-05 20:30 UTC: Wisdom in Action scenarios, batch 3

## Change

Adds 6 scenarios to the end of `SCENARIOS`, taking it from 30 to 36. Each one links to a study on main that had no scenario. Studies without a scenario drop from 25 of 55 to 19 of 55.

| ID | Study | Situation | Aligned option (data) |
| --- | --- | --- | --- |
| `sc-nobody-checking` | `prov-6-6-8` the ant | A quiet afternoon with a report due in three weeks | a |
| `sc-rushed-repairs` | `prov-10-4` the diligent hand | Weekend bike repairs where standards have slipped | b |
| `sc-late-night-scroll` | `prov-25-28` the city without walls | Still scrolling at 11:30pm | c |
| `sc-joke-that-stung` | `prov-12-18` words that pierce or heal | A joke at a sister's expense at a family dinner | a |
| `sc-new-rota` | `prov-12-15` the wise listen to counsel | The old rota's long-time organiser offers to review your new one | c |
| `sc-offer-not-signed` | `prov-27-1` don't boast about tomorrow | A hinted job offer, not yet in writing | a |

**How the studies were chosen.** I picked the topics with the lowest share of studies that have a linked scenario on main:

| Topic | Studies with a scenario |
| --- | --- |
| discipline | 4 of 10 |
| work | 4 of 8 |
| wisdom | 8 of 16 |
| emotions | 8 of 14 |

Users who choose those focus areas met the most Practise steps showing an unrelated scenario. This batch adds 3 discipline scenarios and 2 work scenarios.

**New test.** A content test in `scenarios.test.ts` checks where the most aligned option is *displayed*. No single position may hold more than half of them; the split today is 14 / 9 / 10. This was the "option balance" idea from batch 2. It checks display order, not data letters, because `displayOptions` reorders the options for each scenario.

## Research

- Every phrase quoted in the `connection` fields matches `web-proverbs.json` (WEB) exactly: 12:15, 12:18 and 27:1. The reviewer checked them again on its own.
- The wording follows each study's own framing. 10:4 is described as "a general pattern, not a promise", as the study says, so there is no prosperity framing. 27:1 is "not against planning", as the study says.
- **Previews** (Playwright + Chromium on `vite preview`, `#/wisdom/<id>`, after choosing an option):
  - all 6 at 375×740 light and 1366×900 dark;
  - no horizontal overflow, one h1 and no console errors;
  - I viewed the screenshots of `sc-late-night-scroll` (375 light) and `sc-new-rota` (1366 dark).
- **Independent review.** A subagent raised 10 points, and all of them were applied:
  - **Conditional apology (serious).** "If the joke hurt, you are sorry" is now an apology for the joke itself, which matches the study's "acknowledge it plainly, without excuses".
  - **Health and willpower claims (serious).** Sleep-hygiene and willpower claims were removed from the late-night scenario.
  - **Duplicate situation.** The first 12:15 draft (a kitchen renovation) repeated `sc-sure-thing`, where a friend reviews a big plan you are sure about. It also assumed the user owns a home. It was replaced with a volunteer-rota situation.
  - **Strawman option.** "Tonight is a write-off" was rewritten as a tempting option.
  - **6:8 paraphrase.** "Provides in summer, gathers at harvest" now follows the verse.
  - **Certainty about outcomes.** "Usually bring customers back" replaces a certain claim.
  - **Answer given away by length.** The aligned options' details were trimmed so they are no longer the longest.
  - **Quote style.** Curly double quotes became straight ones, to match the existing file.
  - **Test.** The position test now asserts a valid index.

## Ideas

- **Scenarios batch 4.** It would cover the 19 studies still without a scenario, plus the 8 studies in PR #8 once that merges. The best candidates are:
  - `prov-16-32` and `prov-14-29` (anger, emotions)
  - `prov-20-5` (drawing someone out)
  - `prov-17-17` (a friend in a hard season)
  - `prov-22-1` (reputation versus money)
  - `prov-3-27` (paying what you owe)
- **Missing h1 on "proverb not found".** `#/proverb/<unknown id>` still renders no h1. This was first noted in the bundle-split notes. The fix is one line: `headingLevel={1}` on its `EmptyState`. It is small enough to fold into any run that touches `ProverbScreen`.
- **A second exercise type (G3).** This would touch `DailySession`, which open PR #7 changes, so it should wait until #7 merges.

## Rejected

- **Exercise types and Done-panel work.** Both need `DailySession` or `TodayScreen`, which PR #7 edits.
- **Service-worker cache versioning (T5).** It is web-only infrastructure (§2.1).
- **A context-dependent (`alignedOptionId: null`) scenario in this batch.** None of these six situations genuinely depends on context, and forcing one would weaken it.

## Concerns

- As in batches 1 and 2, appending scenarios changes the fallback rotation in `selectDailyScenario`. On deploy day, a user may see a different scenario on a day whose proverb has no linked scenario. Progress is keyed by scenario ID, so nothing is lost.
- PR #9 (library editions) stabilises the daily *proverb* but not the scenario fallback rotation. A similar edition approach for scenarios could follow once #9 merges.
- vision.md §13 step 11 asks runs to edit Part B. Following the run instructions and §17, this run records its updates below instead.
- I found no problems with open PRs #7–#10. None of them touch `scenarios.ts` or `scenarios.test.ts`.

## Proposed vision.md updates

- **§7.1 Content:** "36 Wisdom in Action scenarios linked to 36 studies (PRs #5, #6 and this PR)."
- **§7.1 Quality:** the test count rises by 1 (117 on main with this PR alone).
- **§7.2 G6 evidence:** "36 scenarios cover 36 of 55 studies; 19 have none" (more if PR #8 merges first, since its 8 studies have no scenarios).
- **§10 Content:** "36 Wisdom in Action scenarios: 20 original, plus PRs #5, #6 and batch 3 (discipline, work, speech, decisions). 19 studies still have no scenario. A content test keeps the aligned option's displayed position balanced."
