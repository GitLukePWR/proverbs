# 2026-12-06 03:34 — "Where it needs judgement": a nuance note on studies

## Change

Adds an optional `judgement` field to studies: a short note on a common misreading or the limits of the proverb, shown under "In Today's Words" as **Where it needs judgement** (sage left rule, scale icon, eyebrow heading). The interpretation label below it changes to the plural ("Modern explanations written for Wize — interpretation, not Scripture.") when the note is present. The note is included in study search.

This slice writes notes for 19 studies, chosen because they are the ones most easily misread in a harmful way (gentle answers and abuse, poverty and laziness, illness and envy, a crushed spirit, debt, honesty as cruelty, overlooking harm) plus studies due soon in the rotation.

Content guards (`src/content/judgement.test.ts`): 120–340 characters, ends in punctuation, no doubled spaces, anything in double quotes must be word-for-word from the study's own WEB verses, and no sentence may repeat a sentence of the meaning.

Run history: started 2026-12-06 03:34 and interrupted after the change was committed. Resumed 2026-12-07 by a later scheduled run, which validated, screenshotted, reviewed and opened the PR.

## Research

- vision.md §4 principle 5 ("Do not present every proverb as universally applicable. Show where judgement is needed.") and §5 ("Explanations go beyond restating the verse: … common misreadings, limits, and situations that need judgement") ask for exactly this; §8 lists "Deeper interpretations: common misreading / when this doesn't apply" as a differentiation opportunity.
- Proverbs as a genre states general tendencies, not guarantees; the existing `context` on 10:4 already makes this point (13:23, 16:8). The notes keep to that reading and make no clinical claims (14:30 and 17:22 say explicitly that they are not medical claims).

## Ideas

- Write notes for the remaining studies, a batch per run, starting with those due next in the rotation.
- A Practise exercise "spot the misreading" could reuse these notes once most studies have one (§5.1).
- Journal entries snapshot meaning; consider whether to snapshot `judgement` too (currently the live study is shown on the entry screen, which is fine).

## Rejected

- A separate collapsible "Nuance" section: hides the note on the one screen where it matters most; a short always-visible note is calmer and cheaper to read.
- Notes on every study in one PR: too much editorial text to review well at once.

## Review

An independent reviewer (no access to this run's reasoning) read the vision, diff, screenshots and every note beside its verse. No serious problems. Fixed: 13:11 wrongly called a "ranking" saying (rewritten as tendency, one hedge cut); 17:22 note reworded so it no longer reads as contradicting the meaning, and opens with an observation not an instruction; 31:8–9 rebuilt around a real limit (speaking for, not over; verse 9 ties it to judging fairly); 6:6–8 "not shame" overstated, softened; 22:7 dropped product examples and UK-specific wording; 3:27 sharpened to the misreading (guilt over every need) instead of restating the meaning; 22:1 vague clause made concrete; 14:12 no longer downplays "death"; note text now scales with the reading-size setting; search test made robust to future content. Kept as is: 24:16 and 19:11 (the reviewer felt they overlap their meanings; they add points the meanings don't make: no verdict on people still down, and harm to others or patterns of harm). Not done: screenshots of the daily-session and journal-entry surfaces (same component, so same rendering). The no-repeat test is exact-sentence only; near-paraphrases rely on review.

## Concerns

- vision.md §13 step 11 asks runs to edit vision.md; per §17 and the run instructions this run records status here instead.
- No overlap with open PRs #14, #15, #16 (none touch `studies.ts`, `StudySections.tsx`, `search.ts` or `types.ts`).

## Proposed vision.md updates

- §10 Content: "Where it needs judgement" notes on 19 studies (this PR); optional `judgement` field, search includes it. Known limitations: most studies still have no note; not snapshotted into journal entries.
- §7.1 Quality: test count 223.
- §8: mark "Deeper interpretations" as started.

## Progress

Status: ready for PR
Resumed: 1

- [x] Baseline tests: `npm ci` OK; typecheck pass; 164 tests pass; build pass.
- [x] Change made
- [x] Tests added (59 new cases)
- [x] Tests pass: typecheck pass; 223 tests pass; build pass.
- [x] Visual check: Playwright screenshots of `#/proverb/prov-20-5` and `#/proverb/prov-31-8-9` (longest note) at 375px light and dark and 1366px light; no horizontal overflow, no console errors.
- [x] Review done
- [x] PR opened (#17)
