# 2026-12-05 10:00 UTC — Review queue check and R4 research (notes only)

## Change

No code change. Three improvement PRs are open and unreviewed (#1, #2, #3), so this run opens a notes-only PR, as the improvement-run rules require.

This run does two things:
- It re-checks the open queue against the **updated** `vision.md` (commit `2c437fe`). All three PRs were branched from `9666edc`, before the owner changed direction.
- It prepares research and a build slice for the next code task, **R4: guided daily session**.

## Queue check against the updated vision

`vision.md` §2.1 (new) says to prioritise usability, features, content and domain logic that carry to iOS. Web-only infrastructure is not roadmap work unless it fixes a real problem.

| PR | What it does | Fit with the updated vision | Recommendation |
| --- | --- | --- | --- |
| #3 Studies batch 1 (+10 studies, 45 → 55) | Content, plus an append-only ID guard test | **Strong.** This is R9 (content growth) and addresses gap G6. Content carries to iOS unchanged. | **Review and merge first.** |
| #1 First-run welcome | A one-panel, skippable welcome on Today; a `welcomeDismissed` preference | **Partial.** It was written as the *old* R4. The new roadmap makes onboarding R5 (focus areas and daily time), built on the R4 guided session. The panel's copy (Read → Try → Reflect) already matches the planned session steps. | Merge as an interim first-run explanation, and treat it as the start of R5 rather than as finished onboarding. Or close it and fold the copy into R5. Owner's call. |
| #2 Bundle split | Lazy routes, a vendor chunk, an in-shell error screen | **Weak.** It is mostly web-only (T4: "address only if load time becomes a measured problem"). Its own notes measure the first-paint saving at about 8.6 kB gzip. One part has product value: route errors now show an in-shell "Something went wrong" screen instead of React Router's developer error page, and NotFound gets an h1. | Consider asking for a smaller PR with only the error screen and the NotFound h1, and dropping the chunking. If merged as is, record it as T4 done. |

**Merge check (evidence):**
- In a scratch worktree I merged all three branches onto current `main` (`2c437fe`) in the order #3 → #1 → #2. There were no conflicts.
- Typecheck: 0 errors. Tests: 97 passed across 13 files (83 on `main`). The build succeeded with no chunk-size warning; main chunk 148 kB.
- The PRs touch no file in common except that #1 and #2 both add notes files. They can be merged in any order.

## Research for R4 (guided daily session)

- **Ending a session with a daily-habit message improves return visits.** Duolingo tested the screen shown after the first lesson: copy framed as building a daily habit brought more learners back than copy framed as "keep your streak going". Wize's Done step should use calm, habit-framed wording, not streak pressure. Source: [How the Duolingo streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit). Company blog; methods and effect sizes are not published.
- **Lower the bar for "done".** Duolingo found that requiring a daily goal was a barrier to the habit. It changed things so that finishing a single lesson extends the streak, with goal progress shown separately. For Wize, a session should count as done after the **Read step plus one reflection answer**. Practice and the other prompts stay optional. Source: [Improving the streak](https://blog.duolingo.com/improving-the-streak).
- **Total time spent matters more than the number of sessions.** Duolingo reports that time spent learning tracks with learning better than counting sessions. Keep the "read the full study" path for people who want depth, instead of capping the experience. Source: [Time spent learning well](https://blog.duolingo.com/time-spent-learning-well).
- **A consistent context builds habits, and missing one day doesn't undo them.** Lally et al. (2010) followed 96 people doing a daily behaviour in a consistent context for 12 weeks. Automaticity rose along an asymptotic curve with repetition, and a single missed opportunity did not materially affect habit formation. This supports Wize's "rest days don't break anything" rule (§5.1) over strict streaks. Sources: [Lally et al., *European Journal of Social Psychology*, DOI 10.1002/ejsp.674](https://api.crossref.org/works/10.1002/ejsp.674); [BPS Research Digest summary](https://bps.org.uk/research-digest/how-form-habit). The widely quoted "66 days" figure was not confirmed from these sources, so don't cite it without checking the full text.

## Ideas (for the next code run, once the queue has room)

**R4, first slice** (aim for under about 300 lines, excluding tests):
1. `domain/session.ts`, pure and tested:
   - Steps: `read`, `practise`, `reflect`, `done`.
   - `sessionComplete(day)` returns true when the day's entry has at least one non-empty answer. Read is implied by reaching Reflect. No new storage is needed: completion is derived from the journal, as the Today shortcuts already are.
   - `resumeStep(day)` gives the step to reopen on.
2. A `DailySession` component that wraps the existing pieces:
   - Steps: proverb card and meaning; Wisdom in Action or Live It Today; `ReflectionJournal`, which keeps autosave unchanged; a Done panel.
   - A step indicator, Back and Next. Focus moves to each step's heading; respect reduced motion.
3. A Done panel:
   - "Done for today" with what was completed and days reflected this week.
   - A habit-framed line ("Come back tomorrow for the next proverb"), with no streak warning.
   - "Read the full study" opens the current full page.
4. Today shows the session by default. A "Full page" toggle, or the existing `/proverb/:id` link, keeps depth one tap away.
5. One committed browser journey test for the session (T6).

**Later slices:** a "2-minute" variant once R5 adds a daily-time preference; a tomorrow teaser (topic only, not the proverb, to keep some surprise).

## Rejected

- **A code change in this run.** With three unreviewed improvement PRs, the run rules forbid opening another code PR.
- **Updating `vision.md` Part B with PR status.** The improvement-run rules forbid editing `vision.md`, but `vision.md` §13 step 11 asks every session to update Part B. See Concerns.

## Concerns

- **Rule clash.** `vision.md` §13 (step 11) and §17 tell sessions to update `vision.md` Part B. The improvement-run rules say never to edit it. Improvement runs will therefore leave the roadmap status stale; this run records status here instead. Suggested fix, for the owner: add a line to §17 saying that improvement runs record status in `notes/` and that the owner, or an interactive session, folds it into Part B.
- **Stale numbering in #1.** #1's PR text and notes call themselves "R4" and suggest "R5 (close the Act loop) or R8 (bundle split) next". Those refer to the old roadmap. In the current `vision.md`, R4 is the guided session, R5 is onboarding and the bundle split is T4.
- **Possible duplication in #1.** If #1 merges and R4 is then built, the welcome panel sits above the session on Today. R4 or R5 should place or replace it deliberately, so there are not two different introductions.
