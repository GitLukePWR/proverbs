# Wize roadmap: making £4.99/month a fair price

Status: **proposed, awaiting owner approval** (Phase 1). Nothing in Phase 2 starts until this plan is approved.
Inputs: `docs/audit.md` (Phase 0), `vision.md`, the owner's brief of 2026-12-07.

## 1. The target

**A user should pay £4.99/month for Wize because:**
- it teaches them, in a few minutes a day, to understand and *use* the wisdom of Proverbs;
- they can see themselves getting better at it;
- it keeps them coming back without nagging;
- it is a pleasure to use.

Duolingo is the benchmark for the learning loop, the habit and the polish. Wize adapts each idea to its own subject, which is understanding and applying wisdom rather than memorising vocabulary. It does not copy Duolingo's branding, characters, art or wording.

**What "fair at £4.99" needs, in one sentence:**
- daily lessons with varied, well-explained exercises;
- memory that adapts to the user (spaced review and mastery);
- a visible path with progress;
- a healthy habit system;
- enough content to last months;
- a free tier that is still genuinely good.

## 2. Where Wize stands against a Duolingo-class app

Value and Effort are scored 1–5. **Priority = Value ÷ Effort.** Higher is better.

| # | Gap | Today | Value | Effort | Priority |
| --- | --- | --- | --- | --- | --- |
| **Learning loop** |
| L1 | Short lessons: 5–8 exercises per proverb, a clear number of steps, a finish | Read → Practise → Reflect; no lesson unit | 5 | 3 | 1.7 |
| L2 | Mixed exercise types: meaning MCQ, match the meaning, complete the proverb, origin/background, apply it (scenario), spot the misreading | 2 types (scenario choice, recall ending) | 5 | 3 | 1.7 |
| L3 | Instant feedback with explanations | Scenario feedback only | 5 | 1 | 5.0 |
| **Retention** |
| R1 | Spaced repetition of missed and fading items, with mastery per proverb | One recall card a day, fixed intervals, no record of answers | 5 | 3 | 1.7 |
| **Habit** |
| H1 | Daily goal (choose 1, 2 or 3 lessons, or an XP target) | None | 4 | 2 | 2.0 |
| H2 | Streak with streak freeze, gentle wording | Header count only, no freeze | 4 | 2 | 2.0 |
| H3 | Re-engagement after a missed day: welcome back, a short catch-up, freeze used | None | 4 | 2 | 2.0 |
| H4 | Reminders: browser notifications plus a calendar fallback | None ("not available" note) | 4 | 3 | 1.3 |
| H5 | True web push (works when the app is closed) and email | — | 3 | 5 (needs server) | 0.6 |
| **Progress** |
| P1 | XP and levels tied to real practice | None | 4 | 2 | 2.0 |
| P2 | Path / unit map: units = themes, lessons = proverbs | Journeys (5) as lists | 5 | 3 | 1.7 |
| P3 | Mastery per proverb (visible) | None | 4 | 1 (comes with R1) | 4.0 |
| P4 | Stats screen | None | 3 | 2 | 1.5 |
| P5 | Achievements | None | 3 | 2 | 1.5 |
| **Personalisation** |
| PE1 | Onboarding quiz: goal, level, themes, daily goal | Focus areas plus daily time | 4 | 2 | 2.0 |
| PE2 | Adaptive difficulty | None | 3 | 3 | 1.0 |
| **Content depth** |
| C1 | Short "gist" line and "keyword" per study (feeds exercises) | None | 5 | 2 | 2.5 |
| C2 | Related proverbs | None | 3 | 1 | 3.0 |
| C3 | Origins of Proverbs (Solomon, Agur, Lemuel, Hezekiah's men, the ancient Near East) as lessons and background | Some `context` notes | 3 | 2 | 1.5 |
| C4 | Usage examples | Scenarios (44) cover part of this | 3 | 3 | 1.0 |
| C5 | More collections / journeys (5 → 12) | 5 journeys | 4 | 2 | 2.0 |
| C6 | More studies (63 → 150+), so a year passes without heavy repeats | 63 | 5 | 5 | 1.0 |
| C7 | Daily proverb | Exists | — | — | done |
| **Polish** |
| X1 | Motion system: step and screen transitions, feedback animations, celebration moments | Minimal | 5 | 3 | 1.7 |
| X2 | Sound effects, toggleable (synthesised, no licensed assets) | None | 3 | 1 | 3.0 |
| X3 | Responsive tablet / desktop layouts designed, not just centred | Centred column | 3 | 2 | 1.5 |
| X4 | PWA: versioned precache, update prompt, offline guaranteed | Partial (audit bug 2) | 3 | 2 | 1.5 |
| X5 | Loading skeletons, branded splash; empty and error states on every screen | Mostly present | 3 | 2 | 1.5 |
| X6 | Accessibility: fix the axe `listitem` violation, check font scaling at 200% zoom, automated axe in CI | 1 violation, no CI check | 5 | 2 | 2.5 |
| X7 | Lint (ESLint) and component, integration and end-to-end tests in CI | None | 4 | 2 | 2.0 |
| **Monetisation** |
| M1 | Entitlement layer (`isPremium`, gates, paywall, restore) behind one interface, mock provider | None | 5 | 3 | 1.7 |
| M2 | Stripe on the web | — | 5 | 5 (needs server and account) | — (owner setup) |

## 3. Adapting the brief to Wize (please confirm)

These points change or limit the brief, either to fit the subject and `vision.md`, or because the app has no backend.

1. **Streaks.** These are real streaks with a **streak freeze**, but the wording never shames:
   - no "streak lost";
   - after a break the copy says "Welcome back", and a freeze is applied automatically if one is owned;
   - freezes are earned through practice, never bought.
   - *Conflicts with* `vision.md` §5.1 ("no streak to lose"). I recommend this softened version.
2. **XP and levels.** XP is earned only for real practice: exercises answered, reflections written and reviews done. Answering *faster* earns nothing. Levels have calm names.
   - *Conflicts with* `vision.md` "no meaningless points". This version keeps points tied to real practice.
3. **Achievements** mark real milestones, for example "First journey complete" and "30 proverbs mastered". There are no leaderboards. Leagues are **cut**: they conflict with the privacy and calm principles, and need a server.
4. **"Cultures of origin"** becomes **"Where it comes from"**: the origins of the Book of Proverbs itself. This keeps to the content foundation (`vision.md` §1). Proverbs from other cultures are **cut** unless you decide otherwise.
5. **Reminders.** Without a server, a web app can't reliably notify someone whose browser is closed. The plan:
   - (a) local notifications while the installed app or a tab is open (Notification API, permission asked at a sensible moment);
   - (b) **"Add a daily reminder to your calendar"** (.ics download), which works on every device with no server;
   - real web push and email are **deferred**: they need a push server, an email provider and the collection of addresses. Native iOS notifications will solve this properly.
6. **Payments.** Built behind one `EntitlementProvider` interface with a **mock provider**. Stripe needs a small backend (Checkout, webhook, customer portal) and a way to identify the buyer on another device (an account or licence key). That setup is yours to do, and I'll document it in `docs/payments-setup.md`. Until then, premium status lives on the device and can't be verified; that is acceptable only while it is a mock.
7. **Premium ideas from the brief:**
   - **"No ads": cut.** Wize has no ads and should never add them.
   - **"Offline packs": cut.** All content is already bundled and works offline.
8. **The roadmap file.** `vision.md` currently says there is no roadmap. I'll add one line to `vision.md` §12 saying `docs/roadmap.md` governs this programme until it is complete.

## 4. Free vs premium (proposed)

Principle (`vision.md` §3): **free must be genuinely excellent.** A user's own data (journal, export, backup) is never paywalled.

| Free | Premium (£4.99/month, or around £34.99/year) |
| --- | --- |
| Today's guided session, every day, including today's lesson | **Unlimited lessons:** practise any proverb, any time, beyond today's |
| Journal, reflection, follow-through, backup and export | **Every lesson on the Learn path** (free: the first unit, plus whichever unit today's proverb belongs to). Journeys in Explore stay free to read. |
| Review of items due today (up to 5 a day) | **Advanced review:** unlimited, plus "weakest first" and topic drills |
| Streak, one streak freeze at a time, daily goal | Up to 3 streak freezes held at once |
| Level, XP and a basic progress summary | **Detailed stats:** mastery by topic, accuracy trends, history calendar, reflection themes |
| Achievements | — (all achievements are free) |
| All 31 chapters, every journey to read, search, saved | — |

*Amended in S11:* Premium gates practice on the Learn path, not reading. Journeys are Scripture and commentary, and reading them free keeps the free tier generous (`vision.md` §3).

## 5. The build plan (Phase 2)

Each slice is one branch and one PR, and is complete on its own. Every slice includes:
- unit and integration tests, and a full suite run;
- screenshots of every new screen at phone and desktop widths, in light and dark;
- an independent reviewer agent before the PR is opened.

Slices are ordered by priority and dependency. Independent slices run in parallel agents.

| Slice | Contents | Gaps | Depends on |
| --- | --- | --- | --- |
| **S1. Quality gates** | ESLint (flat config, typescript-eslint, react-hooks); `npm run lint` in CI; Playwright end-to-end tests with axe in CI; Testing Library with jsdom for component tests; fix the `listitem` violation; fix the service-worker versioning | X6, X7, X4 (part) | — |
| **S2. Learning data model** | New versioned document `wize.learning` (exercise attempts, mastery per proverb, review schedule) with sanitise rules and tests; added to backup (backup v2, still reads v1); a migration that seeds mastery from existing journal entries and scenario progress, so no progress is lost | R1, P3 | S1 |
| **S3. Exercise content** | `gist` (one line) and `keyword` (+ curated distractors) for all 63 studies; "where it comes from" notes by section; content integrity tests | C1, C3 | — (parallel with S2) |
| **S4. Exercise engine** | Pure `domain/exercises.ts` builds a lesson of 5–8 items from content: meaning MCQ, match the meaning (pairs), complete the proverb (word bank), where it comes from, spot the misreading (from judgement notes), apply it (scenario). Seeded, so it is deterministic; graded, with explanations | L1, L2, L3 | S2, S3 |
| **S5. Lesson UI and feel** | Lesson screen: progress bar, one exercise per screen, instant feedback sheet with explanation, a "continue" rhythm, a lesson-complete screen. Today's Practise step becomes the day's lesson; Reflect and Done stay. Motion tokens, transitions, celebration moment. Sound effects (Web Audio, synthesised) with a toggle | L1, L3, X1, X2 | S4 |
| **S6. Review and mastery** | Spaced repetition (Leitner/SM-2-lite) over exercise results; a "Review" session of missed and fading items; mastery shown on studies and the path; replaces the fixed-interval recall card | R1, P3 | S4 |
| **S7. Habit system** | XP and levels; daily goal (set in onboarding and Settings); streak with earned freezes; "welcome back" flow with a short catch-up; goal ring in the header | H1, H2, H3, P1 | S2 |
| **S8. Path** | A "Learn" tab with a unit map: units = journeys and themes, nodes = lessons, with mastery shown; Explore stays for browsing. 7 new journeys (5 → 12) | P2, C5 | S5, S6 |
| **S9. Progress screen** | Stats (XP over time, mastery by topic, accuracy, history calendar) and achievements | P4, P5 | S6, S7 |
| **S10. Onboarding quiz and adaptive difficulty** | Extend onboarding: goal, familiarity, themes, daily goal, and an optional 3-question placement. Difficulty tiers for exercises, chosen from level and mastery | PE1, PE2 | S4, S7 |
| **S11. Premium** | `EntitlementProvider` interface, mock provider, `isPremium` and feature gates per §4, paywall screen, restore purchases, Settings › Subscription; `docs/payments-setup.md` for Stripe | M1, M2 (docs) | S6, S8, S9 |
| **S12. Reminders** | Notification permission at the right moment; local reminder while the app is open or installed; .ics calendar fallback; Settings › Reminders | H4 | S7 |
| **S13. Polish pass** | Tablet and desktop layouts; skeletons and a branded splash; empty, loading and error audit on every screen; font scaling at 200%; related proverbs | X3, X5, C2 | after S5 |
| **S14+. Content growth** | Batches of about 10 studies with gist, keyword, scenario and judgement note, toward 150+; new library editions per the `CLAUDE.md` rule | C6, C4 | S3 |

**Not in this programme (deferred, with reasons):**
- **Real web push and email reminders (H5):** need a server, a provider and data collection; revisit with iOS or a backend decision.
- **Live Stripe:** owner setup, account and backend.
- **Accounts and sync:** owner decision (`vision.md` §12).
- **Leagues and leaderboards:** cut, as above.

## 6. Is the plan enough for £4.99/month?

Yes, **once S1–S11 and at least two content batches have shipped**. At that point:
- **A daily lesson:** six exercise types with explanations.
- **Adaptive review:** remembers what each user forgets.
- **Visible progress:** a path, mastery, stats and achievements.
- **A healthy habit system:** daily goal, streaks with freezes, welcome back, reminders.
- **Personalisation:** from the first minute.
- **Polish:** the Duolingo class of motion, sound and feedback.

Two honest caveats:
1. **Content is the long pole.** With 63 studies, a daily user meets every proverb within about two months. That is fine for lessons and review, but at £4.99 users expect fresh material for a year. Plan for about 150 studies within 3–4 months of launch (S14 batches).
2. **The price is only credible once payments work.** Until Stripe or App Store billing is set up, the paywall is a mock.

## 7. What I need from you before Phase 2

1. Approve the plan, or say which slices to change or drop.
2. Confirm the adaptations in §3 (streak wording, XP rules, no leaderboards, origins = Book of Proverbs, reminders without a server).
3. Confirm the free/premium split in §4.
4. Confirm that I may add dev dependencies for S1: ESLint and typescript-eslint, `@playwright/test`, `@axe-core/playwright`, Testing Library and jsdom. There are no new runtime dependencies.

## Status

Programme complete on 2026-12-08. Every slice is merged into `main`.

| Item | Status |
| --- | --- |
| S1. Quality gates | **Done** (PR #22): ESLint, component tests, Playwright e2e with axe in CI, versioned service worker with an update notice, the `listitem` accessibility fix. |
| S2. Learning data model | **Done** (PR #23): Leitner learning record, cross-tab safe, in backups (format version 1, forward-readable). |
| S3. Exercise content | **Done** (PR #21): gist and keyword for every study, "Where it comes from" origins, confusable gists. |
| S4. Exercise engine | **Done** (PR #24): six item types plus "which proverb says this?", three difficulty levels, a misreading for every study with a judgement note. |
| S5. Lesson UI and feel | **Done** (PR #25): lesson player, feedback sheet, motion tokens, celebration, synthesised sounds (off by default). |
| S6. Review and mastery | **Done** (PR #29): review sessions, mastery levels, free limit of 5 a day. Replaces the recall card. |
| S7. Habit system | **Done** (PR #26, via #28): XP and calm levels, daily goal ring, earned streak freezes, welcome back. |
| S8. Path | **Done** (PR #30): Learn tab, every study on the path exactly once, 12 journeys (7 new), free allowance of 2 extra lessons a day. |
| S9. Progress screen | **Done** (PR #31): free summary, premium detailed stats, 11 free achievements. |
| S10. Onboarding and adaptive difficulty | **Done** (PR #32): four-step onboarding with optional placement, adaptive difficulty with hysteresis. |
| S11. Premium | **Done** (PR #33): one `EntitlementProvider` interface, every gate wired, `/premium` paywall, restore, `docs/payments-setup.md`. The provider is a labelled demo that grants Premium free, by owner decision: the web app is a test bed, not a public product. |
| S12. Reminders | **Done** (PR #28): local notifications while Wize is open or installed, a daily `.ics` calendar reminder, Settings › Reminders. |
| S13. Polish pass | **Done** (PR #35): designed layouts from 1024px, splash with a load-failure state, skeletons, rem type scale and 200% text, related proverbs, an every-route and every-state axe audit. |
| S14. Content growth | **Done for this programme** (PRs #27 and #34): 63 → 108 studies, 44 → 50 scenarios, editions from 2026-12-14 and 2026-12-21. Growth toward 150+ continues in later runs. |

**Deferred (with reason)**

| Item | Reason |
| --- | --- |
| Real payments (Stripe on web, StoreKit on iOS) | Needs the owner's accounts and a small server. The steps are in `docs/payments-setup.md`. The app's single entitlement interface is ready for either. |
| Web push and email reminders | Need a push server, an email provider and the collection of addresses. Native iOS notifications will solve this properly. |
| Restore purchases across devices | Needs an account or licence key, which arrives with real payments. |
| Two-column layout on portrait tablets (768px) | One column reads well there. Two columns start at 1024px. |
| 400% effective text on the narrowest phones (32px base at 320px width) | Overflows by up to 23px in the header and on Learn. Every other tested combination passes. |
| Settings control for the onboarding "goal" | It only pre-fills focus areas, which are editable in Settings. |
| Privacy policy and terms pages | Needed before any public launch or payment. Owner decision (vision.md §12). |

**Cut**

| Item | Reason |
| --- | --- |
| Leagues and leaderboards | They conflict with the privacy and calm principles (vision.md §4, §5.1) and need a server. |
| Proverbs from other cultures | They change the content foundation (vision.md §1). "Where it comes from" covers the Book of Proverbs' own origins instead. |
| "No ads" as a premium perk | Wize has no ads and should never add them. |
| Offline packs | All content is already bundled and works offline. |
