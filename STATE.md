# UX run state

- **Run:** finishing (waiting for CI on the last six PRs)
- **Heartbeat (UTC):** 2026-12-22T09:51Z
- **Feature:** all ten groups built, reviewed and open as PRs
- **Branch:** one stack, each based on the one before: #47 > #48 > #49 > #50 > #51 > #52 > #53 > #54 > #55 > #56
- **Done:** every item in BACKLOG.md (UX-001 to UX-049)
- **Next step:** confirm CI on #51 to #56, then the owner reviews and merges in order

## For review

PRs in merge order:

1. [#47](https://github.com/GitLukePWR/proverbs/pull/47) Honest saving (UX-001), into main. Reviewed. CI green on 0073901, after fixing a lost tap on Next that CI caught.
2. [#48](https://github.com/GitLukePWR/proverbs/pull/48) Shared styles, based on #47.
3. [#49](https://github.com/GitLukePWR/proverbs/pull/49) Shared motion, based on #48.
4. [#50](https://github.com/GitLukePWR/proverbs/pull/50) Journal, based on #49.
5. [#51](https://github.com/GitLukePWR/proverbs/pull/51) Greeting and a short welcome back, based on #50.
6. [#52](https://github.com/GitLukePWR/proverbs/pull/52) Lesson finish and Done: calmer, with one celebration, based on #51.
7. [#53](https://github.com/GitLukePWR/proverbs/pull/53) Profile leads with you, in your own words, based on #52.
8. [#54](https://github.com/GitLukePWR/proverbs/pull/54) Explore, Learn and Progress: shorter lists, clearer next steps, based on #53.
9. [#55](https://github.com/GitLukePWR/proverbs/pull/55) Settings as a menu of short pages, based on #54.
10. [#56](https://github.com/GitLukePWR/proverbs/pull/56) Onboarding: an optional name, a short arrival, and why this proverb, based on #55.

### How to merge

Merge in this order, with "Create a merge commit". Delete each branch after its merge, so GitHub points the next PR at `main`. Each merge to `main` deploys.

### Reviews of #51 to #56

Three independent agents used the finished app and found nothing blocking. Their small findings are fixed on the branch each belongs to. The fixes have tests, but no second independent review.

### Not verified

- A real iPhone, Safari, the on-screen keyboard and a screen reader.
- Midnight passing with the app open, and two tabs finishing the day together.

### Known and left

- #53: Wize keeps no date for a plan added later to an old reflection, so a newer reflection's plan still comes first on Profile.
- #54: a lesson started from Up next returns to the top of Learn, so the step it fills waits until you scroll down.
- Premium scrolls 10px sideways at 320px wide with 200% text. It did before this work too.

### New ideas

None yet. Every backlog item is built, so the next run starts by scouting for ideas.
