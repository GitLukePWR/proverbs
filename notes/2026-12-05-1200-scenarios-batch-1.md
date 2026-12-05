# 2026-12-05 12:00 UTC — Wisdom in Action scenarios, batch 1

## Change

This run appends 5 Wisdom in Action scenarios to the end of `SCENARIOS`, taking the library from 20 to 25. Each one is linked to a study from content batch 1 (PR #3) that had no scenario:

| ID | Study | Situation | Aligned option |
| --- | --- | --- | --- |
| `sc-rounding-hours` | `prov-11-1` honest weights | A freelance timesheet: round up, bill accurately, or over-deduct | b |
| `sc-sure-thing` | `prov-14-12` a way that seems right | Putting your savings into a café that "feels right" | a |
| `sc-after-the-rejection` | `prov-24-16` falls seven times | The third job rejection this month | c |
| `sc-loan-request` | `prov-11-24-25` generosity | A friend asks to borrow £600 | none (depends on context) |
| `sc-difficult-neighbour` | `prov-25-21-22` feed your enemy | A hostile neighbour is unwell | b |

Studies without a scenario drop from 35 to 30. The library now has 4 context-dependent scenarios.

The run also adds two content tests to `src/domain/scenarios.test.ts`:
- **ID order guard.** The 25 shipped scenario IDs must stay in their original order. Progress records reference these IDs, and daily selection depends on their order. Future batches append their IDs to the list.
- **Follow-ups are questions.** Every follow-up must end with a question mark. This locks in an existing convention; all 25 already comply.

**Roadmap status, for folding into `vision.md` Part B** (improvement runs don't edit it):
- R9 content growth: scenarios batch 1 is done.
- Gap G6: 30 of 55 studies still have no scenario.

## Research

- Every verse cited in `connection` was checked against `src/content/translations/web-proverbs.json` (WEB): 11:1, 14:12, 24:16, 11:24–25 and 25:21–22.
- Previews: all five scenarios render at 375px (`/#/wisdom/<id>`) with no console errors and no horizontal overflow. The screenshot was checked after choosing an option in `sc-loan-request`.
- **Independent review.** A subagent reviewed the diff against `vision.md` and raised 10 points. All the wording and accuracy fixes were applied:
  - Dropped a misapplied 17:18 citation; that verse is about acting as guarantor, not lending.
  - Reworded the loan scenario so its "wiser way through" and option c no longer lean against saying no, since the scenario has no aligned answer.
  - Clarified the timesheet situation and the label of option c.
  - Removed an unsupported claim about how clients behave.
  - Restored "Yahweh" in the 11:1 connection and "lead to death" in the 14:12 connection.
  - Changed the 24:16 connection so that getting back up isn't framed as willpower.
  - Fixed an ambiguous "They" in the neighbour scenario.

  It also asked that the PR description mention the daily-selection shift; the PR does. It said this was the 5th context-dependent scenario; it is actually the 4th.

## Ideas

- **Scenarios batch 2.** Cover the remaining batch-1 studies: `prov-14-31` (the poor), `prov-21-3` (justice over ritual), `prov-22-29` (skilled work), `prov-28-6` (integrity over riches) and `prov-24-11-12` (rescue those led to death). 24:11–12 needs careful safeguarding wording, like the study's own practice text.
- **Practice exercises (R6).** Each scenario's `followUp` and `wiserPath` could feed a lightweight "apply it to your week" exercise once R4/R6 exist.
- **Stable daily selection.** A content test could pin a few known dates to the scenario they show, making any future change to selection deliberate. If day-of-deploy changes matter, selection could be keyed by a frozen list version.

## Rejected

- **R4 (guided daily session).** It is the top roadmap item, but the owner said to hold it. This run chose independent content work instead.
- **More than 5 scenarios.** A 5-scenario batch keeps the PR reviewable at about 300 lines.

## Concerns

- **The daily scenario can change on deploy day.** Appending scenarios changes the length of the rotation used when the day's proverb has no linked scenario (`selectDailyScenario`, `src/domain/scenarios.ts`). After this deploys, a user may see a different scenario than they saw earlier that day. Their earlier progress is kept, because it is keyed by scenario ID. Earlier content changes had the same property.
