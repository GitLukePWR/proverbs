# 2026-12-07 09:30 — "Where it needs judgement": batch 2 (16 studies due next)

## Change

Writes "Where it needs judgement" notes for the 16 studies that reach the default daily rotation next without one. Content only: `src/content/studies.ts` gains a `judgement` field on each, and `src/content/judgement.test.ts` raises its floor from 19 to 35 notes and adds one guard: no sentence may appear in two notes. No UI or logic change. The field and how it renders shipped in PR #17.

Studies, in rotation order with no focus areas set: 22:6 (14 Dec), 25:21–22, 21:3, 14:23, 14:31, 16:32, 22:29, 27:1, 11:24–25, 28:13, 27:23–24, 20:22, 16:3, 21:5, 24:11–12 and 18:13 (9 Jan). After this PR, every proverb in the default rotation up to 9 Jan 2027 has a note.

## Research

- Rotation checked by running `getDailyProverbId` for each day from 7 Dec 2026 to 14 Feb 2027 (a throwaway test, not committed). Before this PR, the first day without a note was 14 Dec (22:6), and from 27 Dec most days had none.
- Each note targets a misreading that does real harm, or a limit the meaning doesn't cover:
  - turning a proverb against people who are poor (14:23, 11:24–25);
  - giving up on adult change (22:6);
  - kindness as a weapon (25:21–22);
  - generosity as cover for exploitation (14:31);
  - suppressing all anger (16:32);
  - refusing revenge read as refusing to report harm (20:22);
  - failure read as weak faith (16:3);
  - haste forced on people by others (21:5);
  - unsafe or paralysing rescue (24:11–12);
  - unsafe or public confession, and trust demanded back at once (28:13).
- Cross-references were checked against the WEB text in `src/content/translations`: 11:1 (honest weights), 18:5 (fair courts), 3:27 (paying what is due), 22:1 (a good name above great riches), and 15:22, 20:18 and 21:5 (planning and advice).

## Ideas

- **Remaining notes.** 19 studies still have none. The next ones due are 16:9, 17:17, 27:17, 24:27, 15:16–17, 30:8–9 and 4:23 (mid to late Jan 2027).
- **Scenarios.** 19 studies still have no Wisdom in Action scenario. The first one due is 14:23 on 28 Dec; then 16:32, 27:23–24, 16:3, 21:5, 14:29, 17:17 and 27:17. On those days the Practise step falls back to a scenario about a different proverb. This is the most time-sensitive content gap now.
- **Overlap check.** The guards catch exact repeated sentences only. A word-overlap ratio check between the note and the meaning, context and practice could catch close paraphrase. Review caught several here.
- **"Spot the misreading" exercise** (§5.1). With 35 notes, enough material may now exist for a Practise exercise built on them.

## Rejected

- **Notes that restate the meaning.** 22:6 (the meaning and context already say it is no guarantee and no verdict on parents) and 27:1 (the meaning already says it is "not against planning") were rewritten to find a different limit.
- **"Adults raised badly often find their way"** (first draft of 22:6). It is an empirical claim, and it could read as a judgement on readers who had hard childhoods.
- **Claiming the poor are honoured for "dignity, not pity"** (first draft of 14:31). It overstated the existing context, which says "not in pity alone".
- **A 21:5 note on speed and over-preparation.** It nearly duplicated the 19:2 note, which 21:5's own context cites. Replaced with haste that other people push on you.
- **Skipping 24:11–12 and 22:6**, whose practice and context already carry safety wording. Kept, with points those don't make: no demand to carry every tragedy, the real risk of speaking up, and adult change.

## Concerns

- Open PR #19 (tomorrow preview) changes no file this PR touches. This PR does not change what the preview shows.
- vision.md §13 step 11 asks runs to edit Part B. Following §17 and the run instructions, this run does not. Proposals are below.

## Proposed vision.md updates

- §10 Content: "35 studies have a 'Where it needs judgement' note (19 in PR #17; 16 more, due 14 Dec – 9 Jan, in this PR)."
- §7.1 Quality: 309 unit tests.
- Next recommended task: Wisdom in Action scenarios for the studies due from 28 Dec that have none (14:23, 16:32, 27:23–24, 16:3, 21:5, 14:29, 17:17, 27:17).

## Progress

Status: ready for PR
Resumed: 0

- [x] Baseline tests: typecheck pass, 260 tests pass, build pass
- [x] Change made (16 notes, 189–321 characters each)
- [x] Tests added (floor raised 19 → 35; a new cross-note no-repeat guard; each note gets the 3 existing per-note guards)
- [x] Tests pass: typecheck pass, 309 tests pass, build pass
- [x] Review done. An independent subagent found 3 serious and 10 minor issues. All were fixed except 28:13, where saying whose mercy was optional and the verse is ambiguous.
- [x] PR opened
