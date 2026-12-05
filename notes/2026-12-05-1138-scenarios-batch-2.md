# 2026-12-05 11:38 UTC — Wisdom in Action scenarios, batch 2

## Change

Appends 5 scenarios to the end of `SCENARIOS` (25 → 30). Each one is linked to a batch-1 study that had no scenario. These are the studies listed under Ideas in `notes/2026-12-05-1200-scenarios-batch-1.md`:

| ID | Study | Situation | Aligned option |
| --- | --- | --- | --- |
| `sc-cleaner-pay` | `prov-14-31` kindness to the poor | A window cleaner asks to be paid a few days early | a |
| `sc-reference-request` | `prov-21-3` justice over sacrifice | A visible churchgoer is tempted to give a lukewarm reference | a |
| `sc-good-enough-report` | `prov-22-29` skilled work | A report that would pass, at 4:30 on Friday | b |
| `sc-commission-mismatch` | `prov-28-6` integrity over riches | A plan that earns commission but doesn't fit the customer | c |
| `sc-something-not-right` | `prov-24-11-12` rescue those led to death | Signs a teenager on your street may be neglected | c |

The ID-order guard in `src/domain/scenarios.test.ts` now lists all 30 IDs. Studies without a scenario drop from 30 to 25.

**Why now.** R5 (merged) makes daily proverbs lean toward the user's focus areas. Justice, integrity, money and work had the weakest scenario coverage, so focused users met the most studies with no linked practice. These five close part of that gap (G6). The content carries unchanged to iOS (§2.1).

**Roadmap status, for folding into `vision.md` Part B** (improvement runs don't edit it): R9 content growth, scenarios batch 2 done (30 scenarios). G6: 25 of 55 studies still have no scenario.

## Research

- Verse wording in each `connection` was checked against `src/content/translations/web-proverbs.json` (WEB) for 14:31, 21:3, 22:29, 28:6 and 24:11–12.
- **Safeguarding routes (UK).** If you're worried about a child, the routes are:
  - your local council's children's services (in Scotland, social work)
  - the NSPCC helpline, which adults can contact
  - 999 when a child is in immediate danger

  Sources, checked 2026-12-05 via web search: https://www.gov.uk/report-child-abuse (contact the children's social care team at the child's local council), and https://www.nspcc.org.uk/keeping-children-safe/reporting-abuse/ (the NSPCC Helpline takes concerns from anyone worried about a child; call 999 if a child is in immediate danger). Helpline opening hours differ between NSPCC pages. The scenario gives no phone numbers, so it won't go stale if a number changes. It also says not to step in alone, and not to promise a child secrecy.
- **Previews.** All five render at 375px (`/#/wisdom/<id>`) in light and dark, with no console errors and no horizontal overflow, after choosing an option.
- **Independent review.** A subagent raised 11 points, and all of them were applied:
  - **21:3 was misapplied.** Volunteering at a food bank *is* justice, so the contrast is now with visible worship (a church welcome team). This matches the study's "religious moments".
  - **Strawman options were replaced** with realistic ones:
    - the faint-praise reference
    - "rework it all weekend", now "send it and flag the weak spots"
    - "confront the parents", now "talk to the teenager first"
  - **Right/wrong labels were removed** from feedback ("the choice the proverb warns about", "this is right"), as were preachy closing lines.
  - **The cleaner scenario no longer moralises** about paying on the agreed date. It is now a window cleaner, which more readers will recognise.
  - **The commission scenario's reasoning was fixed.** Its connection no longer promises that integrity pays.
  - **Safeguarding wording:** "gives the child the best chance of the right help" (not "protects"), Scotland's social work route added, and "asks neighbours for food" (observable) replaces "hungry".
  - **Option position:** the aligned options are now spread across a, a, b, c, c. Before this batch, b was the aligned option in 15 of 25 scenarios.

## Ideas

- **Scenarios batch 3.** Cover the 25 studies still without a scenario. Prioritise topics with the lowest scenario-per-study ratio, so focused users (R5) meet practice most days.
- **Content test for option balance.** A test could check that no single option letter is aligned in more than, say, 60% of scenarios. That would stop the position becoming predictable.
- **Safeguarding content review flag.** Scenarios touching harm (`sc-something-not-right`) could carry a metadata flag. Future edits would then require a second review.

## Rejected

- **R6 (practice exercises).** It is next on the roadmap but is a multi-file feature, too big for one reviewable run. Content work is independent of it.
- **Naming phone numbers in the safeguarding scenario.** Left out so the text can't go out of date.

## Concerns

- As in batch 1, appending scenarios changes the fallback rotation in `selectDailyScenario`. On deploy day, a user may see a different scenario than earlier that day. Their progress is kept, because it is keyed by scenario ID.
- No open PRs to conflict with.
