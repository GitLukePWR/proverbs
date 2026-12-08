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

| Slice | Status |
| --- | --- |
| S1. Quality gates | done in `feat/s1-quality-gates`. Font scaling at 200% (part of X6) is left to S13 as planned. |
| S3. Exercise content | done in `feat/s3-exercise-content` (PR #21) |
| S2. Learning data model | done in this branch (`feat/s2-learning-model`). Nothing writes attempts yet: lessons (S4/S5) and review (S6) will. The existing recall card still does not record answers, as S6 replaces it. |
| S4. Exercise engine | done in this branch (`feat/s4-exercise-engine`): `domain/exercises.ts`, `content/lessons.ts` and a `misreading` for all 35 studies with a judgement note. Item types follow the plan; one addition is a "which proverb says this?" variant of `meaning` that pads short lessons to five items and is always included at difficulty 3. Nothing on screen yet: S5 builds the lesson UI. |
| S5. Lesson UI and feel | done in this branch (`feat/s5-lesson-ui`): lesson screen on Today › Practise (every item type, feedback sheet, Continue rhythm, finish with a slot for S7's XP), motion tokens and transitions, synthesised sounds with a Settings toggle (off by default). Deferred: review items in the daily lesson (S6 must fix them when the lesson starts, so it never changes mid-way) and difficulty above standard (S10). The one-page view keeps Wisdom in Action and does not include the lesson. |
| S6. Review and mastery | done in this branch (`feat/s6-review`): Review screen and session (one item per due proverb, fixed when it starts, resumable), review card on Today › Practise, Done and the one-page view, a link in Explore, the free limit of 5 a day behind `reviewAllowance` (calm limit message), mastery shown on study pages, study cards and in "Your proverbs". The recall card is removed. Deferred to S11: the UI for unlimited review, "weakest first" and topic drills (their pure selection functions and tests are done; `TODO(S11)` marks the hooks). Still deferred from S5: review items inside the daily lesson, since the separate review session covers due proverbs. |
| S7. Habit system | done in this branch (`feat/s7-habit`). XP, levels and the streak are derived from the journal, the learning record and Wisdom in Action, so S5's lessons count with no extra wiring (`xpForAttempts` in `domain/habit.ts` gives a lesson's XP). The free freeze limit (1) sits behind `maxStreakFreezes(premium)` for S11. Merged with S1–S6 and S14 in `feat/s12-reminders`: the lesson-complete screen shows the lesson's XP, lesson and review answers count toward XP and the goal ring (tested), and the welcome-back catch-up opens the S6 review session. |
| S8. Path | done in this branch (`feat/s8-path`): a Learn tab (second in the tab bar) with a path of 18 units (the 12 journeys, then 6 curated themes; every study exactly once), a lesson per proverb in the lesson player with stable path seeds and attempt ids, mastery on every node, the lesson’s XP on its finish screen, unit progress, an Up next card, the free rule behind one pure `canOpen` (first unit, today's unit, today's proverb; premium opens all), 2 path lessons a day free through one pure `pathLessonAllowance` (a started lesson can always be finished; premium unlimited), XP shown within the daily cap, today's proverb pinned per date, access checked only when a lesson opens, calm locked units folded after the first two, and 7 new journeys (5 → 12). Deferred to S11: the paywall itself (`TODO(S11)` marks where locked units and the Up next card open it, and where `LearnScreen` takes the `premium` flag). |
| S12. Reminders | done in this branch (`feat/s12-reminders`, built on `feat/s7-habit`, merged with `main`). Local notifications while Wize is open or installed (permission asked only from Settings or the offer after a finished day), a daily `.ics` calendar reminder, and Settings › Reminders. **Deferred:** web push and email reminders (H5), which need a server, a push or email provider and the collection of addresses. Reminders stay quiet once the day has any practice. |
| S9. Progress screen | done in this branch (`feat/s9-progress`): `/progress` with a free summary (level and XP, streak, freezes, proverbs practised and mastered, this week), 11 free achievements celebrated once (finish-screen moment or toast) with a device-only `wize.achievements` log, and the premium detailed stats (XP over 30 days, mastery by topic, accuracy by week, a 12-week practice calendar, reflection themes) behind `progressAccess(premium)`, free until S11 (`TODO(S11)` where the paywall opens). Decided: "a scenario in every topic" counts the 11 topics the scenario library covers (no scenario is tagged Trust in God yet); "first review" is a finished review session. Reached from the goal-ring panel and Settings; merged with S8, so Learn path lessons celebrate achievements on their finish screen too. |
| S10. Onboarding quiz and adaptive difficulty | done in this branch (`feat/s10-onboarding`): a compact welcome on Today (fixes UX issue 12) opening a four-step onboarding at `/welcome` (goal + familiarity, focus suggested from the goal, daily time + goal, optional three-question placement); `chooseDifficulty` in `domain/difficulty.ts` with hysteresis, wired into the daily lesson and review sessions; a started lesson keeps its difficulty (read back from its attempt ids); Settings › Your level and `/level`. S8's node lessons adopt it with `useLessonDifficulty(proverbId, seed)`. Placement answers are not recorded as attempts (they would schedule reviews of unstudied proverbs and award XP). Review answers don't move the level (they measure memory across days, and their ids carry no difficulty). |
| S11. Premium | done (merged). One `EntitlementProvider` interface (`platform/entitlement/`), with a **mock provider** that grants Premium **for free** on the device and is labelled "Demo" in the app. There is also a Stripe skeleton that throws "not configured" and can't be selected without config. `domain/entitlement.ts` holds the `features` map and `canUse`, and `usePremium` exposes them. Every `TODO(S11)` gate is wired: review (unlimited, plus "weakest first" and topic drills UI), path units and the lesson allowance, streak freezes, and detailed stats. The `/premium` paywall is reached from each locked point, and Settings › Premium shows the plan, Restore and (with a real provider) Manage. Owner decision: the web app is a build and test bed for iOS, so the labelled demo purchase stays in the deployed build. `docs/payments-setup.md` covers Stripe. Decided: when Premium ends, held freezes are clamped to 1 (they are derived from history) and days already covered stay covered. Deferred: the real Stripe provider and its server (owner setup). Journeys in Explore stay free to read and only Learn path practice is gated (§4 amended). |
| S13. Polish pass | done in this branch (`feat/s13-polish`): designed layouts from 64rem (Today with the proverb beside the session, a split-view journal, a Progress grid, a side column on study pages; Learn already had its unit list beside the path), a branded splash for cold deep links and skeletons for slow screens, an empty/loading/error audit of every route at phone, tablet and desktop with axe (`docs/UX-AUDIT.md`, `e2e/routes.spec.ts`), rem type tokens tested at a 32px default text size, 200% zoom and 320 CSS px (`e2e/text-scaling.spec.ts`), "Read alongside" related proverbs (`domain/related.ts`), and clearer review start errors. Deferred: 32px text on a 320px screen (400% text on the narrowest phone) still overflows slightly in the header and Learn path; tablet portrait keeps the one-column layout. |
| S14. Content growth | batch 1 merged: 20 new studies (63 → 83), library edition of 83 from 2026-12-14. Batch 2 done in this branch (`feat/s14-content-2`): 25 new studies (83 → 108) from chapters 1–31 and every collection except Lemuel's (whose practical sayings, 31:4–5 and 31:8–9, are already in), each with gist, keyword, context where it helps, and a judgement note and misreading; 6 new Wisdom in Action scenarios (44 → 50), so those studies get an apply item; four new Learn themes (`th-foresight`, `th-fairness`, `th-honesty`, `th-steady`) and additions to existing ones, so every study sits in a journey or theme; a library edition of 108 from 2026-12-21. More batches to follow, toward 150+. |
