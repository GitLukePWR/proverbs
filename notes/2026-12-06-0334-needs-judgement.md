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

## Concerns

- vision.md §13 step 11 asks runs to edit vision.md; per §17 and the run instructions this run records status here instead.
- No overlap with open PRs #14, #15, #16 (none touch `studies.ts`, `StudySections.tsx`, `search.ts` or `types.ts`).

## Proposed vision.md updates

- §10 Content: "Where it needs judgement" notes on 19 studies (this PR); optional `judgement` field, search includes it. Known limitations: most studies still have no note; not snapshotted into journal entries.
- §7.1 Quality: test count 223.
- §8: mark "Deeper interpretations" as started.

## Progress

Status: in progress
Resumed: 1

- [x] Baseline tests: `npm ci` OK; typecheck pass; 164 tests pass; build pass.
- [x] Change made
- [x] Tests added (59 new cases)
- [x] Tests pass: typecheck pass; 223 tests pass; build pass.
- [x] Visual check: Playwright screenshots of `#/proverb/prov-20-5` at 375px light and dark and 1366px light; no horizontal overflow, no console errors.
- [ ] Review done
- [ ] PR opened
