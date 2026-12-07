# Done panel: what tomorrow brings

## Change

The Done panel's generic closing line ("Come back tomorrow for the next proverb." / "A new proverb arrives tomorrow.") is replaced, on today once the reflection is written, by a small **Tomorrow** note:

- "A proverb on emotions": the theme of tomorrow's proverb, not the proverb itself, so tomorrow still has something to open. When the theme is one of the user's focus areas, it adds ", one of your focus areas".
- "When you reflect, a look back at the plan you wrote today": shown only when today's entry has an Act answer, so the existing Act follow-through check-in will pick it up tomorrow.

Details:
- Pure `tomorrowPreview()` and `previewTopic()` in new `src/domain/tomorrow.ts`. The check-in promise uses the same `latestIntention()` rule Today will apply tomorrow. Tomorrow's study comes from the same `getDailyProverbId(date, focusTopics)` rotation, library editions included.
- Past days and unfinished days keep the old behaviour. Nothing new is stored; no journal text is shown or put in URLs.
- README Today bullet updated.
- 8 new unit tests (260 → 268).

## Research

- vision.md §1.1 Outcome 1: "a reason to come back tomorrow that isn't guilt … continuity with yesterday's commitment". §10 known limitation: "the tomorrow teaser is generic".
- Checked: tomorrow (2026-12-08, the first day of library edition 63) is Proverbs 12:25, topics emotions/speech/relationships, which is what the preview named on 2026-12-07.
- Screens (Playwright, Chromium, `vite preview`): Done panel after writing an Act answer, 375px light and 1366px dark. No horizontal overflow, no console errors. No "before" screenshot was taken; the old line is visible in the diff.

## Ideas

- If tomorrow's proverb is a step of the journey in progress, say so ("step 3 of Words that build").
- Show the Act check-in in the one-page view too, so the promise holds there as well.
- When there is no Act answer, a gentle optional line ("Add a plan under Act and tomorrow will look back at it") — left out to keep the panel calm.

## Rejected

- **Naming tomorrow's proverb or reference.** It removes tomorrow's small moment of opening something new.
- **Quoting the user's Act answer on the Done panel.** They just wrote it; repeating it adds length, and less journal text on screen is the safer default.
- **"Likely a proverb on…".** Reviewer suggested softening because changing focus areas tonight changes tomorrow's proverb. The note re-renders on any change, so it is never wrong at the time it is read; a hedge on every day for a rare self-made change reads as uncertain.

## Concerns

- No open PRs at the start of this run. This run resumed its own interrupted branch (last checkpoint 05:34 UTC, baseline only).
- `previewTopic` names a study's first topic when no focus area matches. That assumes the first listed topic is the primary one; the content has no stated rule for topic order. Worth a convention in CLAUDE.md or a `primaryTopic` field later.
- Edge (from review): a user on a stale cached bundle the day before a new library edition starts could see a theme from the old rotation. The edition rule (`from` ≥ deploy + 2 days) makes this unlikely; making it deploy + 3 would remove it.
- The check-in itself appears on the guided Reflect step only, which is why the copy says "When you reflect".
- vision.md §13 step 11 asks runs to edit Part B; following §17 and the run instructions, this run does not. Proposals below.

## Proposed vision.md updates

- §10 Product, guided daily session: remove the known limitation "the tomorrow teaser is generic"; add "The Done panel previews tomorrow: its proverb's theme and, after an Act answer, the check-in on it (this PR)."
- §7.1 Quality: 268 unit tests.
- Next recommended task: a written journey takeaway (needs a small storage decision), or a second exercise type (G3).

## Progress

Status: ready for PR
Resumed: 1

- [x] Baseline tests: typecheck pass, 260 tests pass, build pass
- [x] Change made
- [x] Tests added (8 in tomorrow.test.ts)
- [x] Tests pass: 268, typecheck and build pass
- [x] Review done (independent subagent: no serious issues; copy, centring, icon, capitalisation and README fixed; theme hedge declined, see Rejected)
- [x] PR opened (#19)
