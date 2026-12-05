# 2026-12-05 01:58 UTC — First-run welcome (R4)

## Change
Implements vision.md R4. A new visitor sees one inline, skippable panel on Today, below the date heading and above the proverb card. It covers the daily ritual (Read → Try → Reflect), privacy ("stays in this browser, on this device; no account, no tracking") and backups. It has two actions: "Start with today's proverb" (dismisses it and moves focus to the proverb card) and "Backup settings" (goes to Settings and leaves the panel open). The × button also dismisses it.

- `Preferences.welcomeDismissed` is sanitised so that only an explicit `true` counts. Older documents load as `false`, with no schema bump (same pattern as `theme`).
- `domain/welcome.ts` holds the pure `shouldShowWelcome`. It shows the panel only on today's page, only if it hasn't been dismissed, and only if the person hasn't used Wize yet (no written reflection, bookmark or scenario progress).
- The visibility decision is made once, when Today mounts. That way the panel never disappears from above the journal while someone types their first reflection. This was checked: after typing, the panel stays until reload.
- Restore OR-merges the flag, so an older backup can't bring the panel back. The flag doesn't count as a "settings changed" item in the restore preview.

## Research
- The browser checks used Playwright and Chromium against `vite preview`, at 375×812 and 1366×900, in light and dark:
  - No horizontal overflow and no console errors.
  - Heading order is h1 (date), then h2 (welcome), then h2 (proverb).
  - The close button and both action buttons are at least 44px tall.
  - The close button can be reached and used from the keyboard.
  - Dismissing persists `welcomeDismissed: true` and focuses `proverb-<id>`. The panel is gone after reload.
  - A user who has written an entry doesn't see the panel after reload.
- Not checked on real iOS Safari or with a real screen reader.
- An independent reviewer subagent read vision.md, the diff, the PR text and the screenshots. Its findings and what was done about them are listed in the PR.

## Ideas
- A "Show the welcome again" or "About Wize" entry in Settings. It needs a state other than "has used Wize" so returning users can reopen the panel.
- An even more compact mobile variant. At 375px the panel still pushes the proverb card below the first screen, because the date header and shortcuts already take about 270px. One option is to collapse the three steps into a single line on narrow screens. Judge this on a real phone.
- R5 (close the Act loop) or R8 (bundle split) next, as §12 suggests. The main JS chunk is 589 kB, up 3 kB from this change.
- A committed Playwright journey for the welcome would fit R9.

## Rejected
- **A modal or multi-screen onboarding.** It would block the proverb and conflicts with "never blocks the daily proverb".
- **Hiding the panel as soon as the first entry is saved.** Content above the editor would disappear mid-typing and cause a scroll jump, and Safari has no scroll anchoring.
- **Placing the panel above the h1.** That breaks heading order.
- **Placing the panel after the proverb card.** First-time users would read the day without the framing.
- **"one verse" copy.** Some studies cover verse ranges, so the copy now says "a short passage". The reviewer caught this.
- **"so you never lose them".** It overpromised and was softened.

## Concerns
- vision.md §13 step 11 asks every run to update Part B (roadmap status, §7, §12). This run's instructions treat vision.md as read-only, so parallel PRs don't conflict. The proposed text is below for Luke to apply.
- No other open PRs or in-flight branches existed at the time of this run, apart from `claude/*` branches, which are ignored.

## Proposed vision.md updates
- §7.2 W4: "~~No onboarding or first-run explanation.~~ **Resolved by R4.** `components/WelcomePanel.tsx`, `domain/welcome.ts`."
- §7.1 Quality: 89 unit tests.
- §10 R4: `done (PR "Add first-run welcome")`. Delivered: one inline panel below the date on Today, dismissible for good, hidden for anyone with entries, bookmarks or scenario progress, and restore can't reopen it. Checked in Chromium at 375px and 1366px, light and dark. Follow-ups: a "show again" control in Settings; a more compact mobile layout after a real-device check.
- §12: Recently completed R1–R4. The next recommended task is **R5 (close the Act loop)**. It directly serves reflection and application, and it is low–medium effort with pure date logic in `domain/`. After that comes R8 (bundle split).
