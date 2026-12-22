# UX run state

- **Run:** active
- **Heartbeat (UTC):** 2026-12-22T04:16Z
- **Feature:** PR 1, 2 and 6 in final review; PR 3, 4, 5, 7 and 8 building in parallel
- **Branch:** ux/shared-styles, ux/shared-motion, ux/journal; ux/greeting, ux/lesson-finish, ux/profile, ux/explore-learn-progress, ux/settings (all five branched from ux/journal)
- **Done:** PR 0 open (#47): CI was red, a real lost-tap bug, now fixed and pushed. Stack merged up to ux/journal
- **Next step:** stack order: honest-saving, shared-styles, shared-motion, journal, greeting, lesson-finish, profile, explore-learn-progress, settings, onboarding. Finish and review each, merge each into the next, full checks, open PRs. Build onboarding (UX-047 to UX-049) last: the name also goes into greeting and Profile

## For review

PRs in merge order:

1. [#47](https://github.com/GitLukePWR/proverbs/pull/47) Honest saving (UX-001), into main. Reviewed. CI failed on 22 Dec at 00:49 (first tap on Next lost); fix pushed, CI re-running.
