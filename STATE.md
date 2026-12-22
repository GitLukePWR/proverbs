# UX run state

- **Run:** active (taken over by an interactive session; the 04:01 run hit the usage limit)
- **Heartbeat (UTC):** 2026-12-22T09:21Z
- **Feature:** PR 3, 4, 5, 7 and 8 building and in review, in parallel
- **Branch:** ux/greeting, ux/lesson-finish, ux/profile, ux/explore-learn-progress, ux/settings (all branched from ux/journal at 070f39c)
- **Done:** PR 0 (#47), PR 1 (#48), PR 2 (#49), PR 6 (#50) open. The handed-over findings on shared styles are all fixed
- **Next step:** stack order: honest-saving, shared-styles, shared-motion, journal, greeting, lesson-finish, profile, explore-learn-progress, settings, onboarding. Finish and review each, merge each into the next, full checks, open PRs. Build onboarding (UX-047 to UX-049) last: the name also goes into greeting and Profile

## For review

PRs in merge order:

1. [#47](https://github.com/GitLukePWR/proverbs/pull/47) Honest saving (UX-001), into main. Reviewed. CI green on 0073901, after fixing a lost tap on Next that CI caught.
2. [#48](https://github.com/GitLukePWR/proverbs/pull/48) Shared styles, based on #47.
3. [#49](https://github.com/GitLukePWR/proverbs/pull/49) Shared motion, based on #48.
4. [#50](https://github.com/GitLukePWR/proverbs/pull/50) Journal, based on #49.
