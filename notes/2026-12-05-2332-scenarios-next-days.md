# 2026-12-05 23:32 UTC: Wisdom in Action scenarios for the next fortnight (batch 4)

## Change

Adds 8 scenarios to the end of `SCENARIOS`, taking it from 36 to 44. Each one links to a study on main that had no scenario. Studies without a scenario drop from 27 of 63 to 19 of 63.

**How the studies were chosen.** I chose them by date rather than by topic. I ran the daily rotation (`getDailyProverbId`, no focus areas) from 5 December 2026. On 7 of the next 13 days, the day's proverb had no scenario, so the Practise step would show a scenario about a *different* proverb (`matchesProverb: false`). This batch covers all seven of those days, plus today's proverb (25:11) for its next cycle.

| ID | Study | Due | Situation | Aligned (data) |
| --- | --- | --- | --- | --- |
| `sc-night-before-interview` | `prov-12-25` kind word / anxiety | 8 Dec | Brother messages the night before an interview | c |
| `sc-car-with-a-fault` | `prov-16-8` a little with righteousness | 9 Dec | Selling a car with a cold-start gearbox fault | null |
| `sc-going-fine` | `prov-20-5` drawing out counsel | 11 Dec | Colleague says her part is "going fine"; deadlines slipped | b |
| `sc-birthday-money` | `prov-22-6` train up a child | 14 Dec | Niece wants to spend all her birthday money in a game | c |
| `sc-overdue-thank-you` | `prov-3-27` don't withhold good | 15 Dec | Neighbour fed your cat; thanks a month overdue | b |
| `sc-two-clients` | `prov-22-1` a good name | 16 Dec | Self-employed: a promise to a small client vs a bigger job | a |
| `sc-friday-night-invite` | `prov-17-22` a cheerful heart | 17 Dec | Invited out after draining weeks | null |
| `sc-chores-conversation` | `prov-25-11` a word fitly spoken | next cycle | Raising chores when a flatmate has had an awful day | c |

**New test.** In `scenarios.test.ts`, any text in “double quotes” inside a scenario's `connection` must appear, as whole words, in the linked verse's translation text. An ellipsis can join separate fragments. It passes for all 44 scenarios. I also checked that it fails when a quote is altered, including a partial word ("good nam").

**Craft choice.** The scenario screen already shows the full verse under "In Scripture", directly above the connection. So these connections don't repeat the verse. They quote a phrase at most and add a line of interpretation.

## Research

- **Rotation evidence:** a temporary Vitest script, deleted afterwards, printed `getDailyProverbId` for 40 days from 2026-12-05. Days with no linked scenario: 5, 8, 9, 11, 14, 15, 16 and 17 Dec, then 28 and 30 Dec, and 4, 6, 7, 10 and 11 Jan. Users with focus areas follow a different order, so for them this is a proxy.
- **Scripture:** every quoted phrase matches `web-proverbs.json`. The new test checks this, and the reviewer checked it too.
- **Previews** (Playwright + Chromium on `vite preview`, `#/wisdom/<id>`):
  - all 8 at 375×740 light and 1366×900 dark;
  - one h1, no horizontal overflow and no page errors on all 16 loads.
  - I viewed `sc-two-clients` at 1366 dark after choosing an option. The layout was correct. The sticky nav shows mid-page in full-page screenshots, which is a screenshot artefact.
- **Balance:** the displayed position of the aligned option across the library is 16 / 10 / 13, under the test's 50% line.

## Ideas

- **Batch 5, by date:**
  - `prov-14-23` (28 Dec)
  - `prov-16-32` (30 Dec)
  - `prov-27-23-24` (4 Jan)
  - `prov-16-3` (6 Jan)
  - `prov-21-5` (7 Jan)
  - `prov-14-29` (10 Jan)
  - `prov-17-17` (11 Jan)
- **Stabilise the fallback scenario.** Appending scenarios still reshuffles the fallback pick on unmatched days, including today. One option is to pin the fallback to the scenario the user already answered on that date, since progress records `completedOn`. A domain-only change.
- **Extend the quote test** to `wiserPath` and `feedback` if those ever start quoting Scripture. Today only `connection` does.
- **Tone check across the library.** The reviewer noted that the considered option's wording can give it away. A future editorial pass could make the tempting options more tempting.

## Rejected

- **Second exercise type (G3) and journey-completion takeaway.** Both touch `DailySession` or `domain/journeys.ts`, which open PR #14 changes.
- **Choosing studies by topic gap** (batch 3's method). Date order fixes the days users will actually meet next.
- **Quoting the whole verse in each connection.** It repeats the Scripture block directly above it.

## Concerns

- **Today's fallback scenario.** As with batches 1–3, appending scenarios changes the fallback scenario on days whose proverb has none. Today (5 Dec, 25:11) is one of those days. A user who already answered today's fallback may see a different one after deploy. Their progress is kept, because it is keyed by scenario ID. Merging after 5 Dec avoids it for today, but any later unmatched day can shift too.
- **vision.md.** §13 step 11 asks runs to edit vision.md, but §17 and the run rules forbid improvement runs from doing so. Proposed text is below.
- **No conflict with #14.** It changes no files this PR touches.

## Proposed vision.md updates

- **§7.1 Content:** "44 Wisdom in Action scenarios linked to 44 studies; 19 of 63 studies have none."
- **§7.1 Quality:** test count +1 (165 on main with this PR alone; #14 adds 8).
- **§7.2 G6 evidence:** "44 scenarios cover 44 of 63 studies; the next unmatched day in the default rotation is 28 Dec 2026."
- **§10 Content:** "44 Wisdom in Action scenarios: 20 original, plus PRs #5, #6, #11 and batch 4. Batch 4 covered the studies due 8–17 Dec. A content test checks that Scripture quoted in a connection matches the translation."
- **Next recommended task (notes only):** scenarios batch 5 for the dates listed under Ideas, or stabilising the fallback scenario.

## Progress

Status: PR opened
Resumed: 0

- [x] Baseline: `npm ci` OK; typecheck pass; 164 tests pass; build pass.
- [x] Change made (8 scenarios)
- [x] Tests added (connection quote test; shipped-ID list)
- [x] Tests pass (165), typecheck and build pass
- [x] Review done (11 points; see PR)
- [x] PR opened (#15)
