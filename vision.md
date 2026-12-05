# Wize — Product Vision & Autonomous Development Strategy

> **How to use this file.** Read it at the start of every development session. Part A holds enduring principles and changes rarely. Part B holds the current state, roadmap and next action, and **must be updated** whenever work is completed or priorities change. Part C is the operating mandate: how to choose, build, validate and report work.
>
> Last reviewed: 2026-12-05 (commit `066bdc4`, after R5 and PR #6). Direction updated by the owner: every run moves Wize toward **two outcomes** — a product worth paying for, and a world-class experience (§1.1). Claude chooses how.

> **North star in one line:** a daily wisdom app people open because it genuinely helps them, would pay for without hesitation, and admire for its craft.

---

## Contents

**Part A — Enduring vision**
1. Product vision
   1.1 The two outcomes and their success criteria
2. Platform strategy: web first, iOS later
3. Business model and value proposition
4. Product principles
5. Core user journeys and intended outcomes
6. Quality bar
   6.1 Premium design and motion standard

**Part B — Current state and plan (update every session)**
7. Current-state assessment
8. Differentiation opportunities
9. Free and premium hypothesis
10. Roadmap
11. Future iOS direction
12. Current priorities, blockers and next action

**Part C — Operating mandate**
13. Autonomous, branch-based workflow
14. Guardrails
15. Prioritisation framework
16. Definition of done
17. Maintaining this document

---

# Part A — Enduring vision

## 1. Product vision

**Build the best proverbs-based wisdom, reflection and journaling app on the App Store.**

Wize should match or exceed Duolingo and Headspace in design quality, usability, engagement, personalisation and perceived value. Those products are quality benchmarks, not templates. Wize must have its own identity, purpose and advantage.

The core loop:

1. **One meaningful proverb each day.**
2. **A clear explanation** of what it means in modern life ("In Today's Words").
3. **Practical guidance** for applying it to a real situation ("Live It Today", Wisdom in Action).
4. **Private journaling** that connects the proverb to the user's own life (Understand → Reflect → Act).
5. **Lessons and exercises** that deepen understanding and encourage practice.

Wize does not exist to help people consume quotations. It exists to help people become more thoughtful, self-aware and intentional, and to apply wisdom to everyday decisions.

**Measure of success:** the value users get, and whether Wize helps them build a meaningful, lasting reflection habit. Every significant decision should serve that outcome.

**Content foundation (current, confirmed in code):** the Book of Proverbs, public-domain World English Bible text, with original Wize commentary clearly labelled as interpretation. Some commentary is explicitly faith-based (e.g. the "Trust in God" topic). *Assumption to validate with the owner:* whether Wize's audience is primarily Christian readers, a broader "wisdom" audience, or both, and whether other wisdom traditions are ever in scope. Do not change the content foundation without an explicit decision.

### 1.1 The two outcomes and their success criteria (owner direction, 2026-12-05)

Every autonomous run must move Wize measurably toward **both** of these outcomes, or toward one without harming the other. They are the test of whether work was worth doing.

#### Outcome 1 — A genuinely valuable product

Features that give real value, earn a daily return and make a premium subscription an easy decision.

Wize is succeeding when:

- **The daily session is worth the time.** A user finishes in 2–10 minutes with one idea understood better and one concrete thing to try. They would notice its absence.
- **There is a reason to come back tomorrow** that isn't guilt. Examples: continuity with yesterday's commitment, a journey in progress, a review that uses their own words, visible personal progress.
- **Learning is active.** Most sessions ask the user to do something (choose, recall, apply, write), with feedback that explains why.
- **It becomes more valuable with use.** The user's archive, themes, takeaways and progress grow into something they would not want to lose.
- **Premium has obvious, recurring worth.** Users can name what they would pay for, for example depth (journeys, deeper studies), continuity (review, insights, history) and personal tools. Meanwhile free remains excellent (§3, §9).
- **Substance over quantity.** One feature that changes the daily experience beats five that add options. Every feature must earn its place on the screen.

#### Outcome 2 — A world-class user experience

The polish of an app built by a well-funded design team: beautiful, calm, fluid and precise. The bar is apps like Headspace, Calm, Duolingo, Things and Linear: users feel the care in every detail. Copy their standard of craft, not their look.

Wize is succeeding when:

- **First impression:** within five seconds on a phone, a new user thinks "this is beautiful and well made".
- **Every screen feels designed.** Typography, spacing, colour and imagery follow one system. Nothing looks default, cramped, misaligned or unfinished, at 375px or on desktop, light or dark.
- **Motion has purpose.** Transitions explain where things come from and go to. Feedback is immediate. Completion moments feel rewarding. Nothing janks, flickers, jumps or shifts layout.
- **Interactions are effortless.** Every interaction has a clear primary action, responds instantly, gives visible feedback, and recovers gracefully from errors.
- **Every state is crafted:** empty, loading, saving, success, error, first-run and returning. Each gets the same care as the hero screen.
- **Accessible by default.** Polish never costs contrast, keyboard use, screen-reader clarity or reduced-motion support.

The concrete standard for design and motion is §6.1.

#### How the outcomes work together

- **Polish over complexity.** Refining an existing journey until it is excellent usually beats adding a new one. Prefer fewer, finished, beautiful things.
- **Value and craft reinforce each other.** A valuable feature shipped rough does not meet the bar. Nor does a beautiful screen with no reason to exist.
- **Claude decides the path.** This document defines the destination and the standard. Each run independently finds the highest-impact opportunity against these outcomes (§13, §15). It may recommend changing the roadmap in Part B when the evidence says so.

## 2. Platform strategy: web first, iOS later

The existing web app is the product and the source of truth. Make it exceptional before any native build.

Rules until the owner explicitly starts iOS development:

- Build new features in the existing web app, on its current stack (React 19, TypeScript, Vite, Tailwind 4, React Router hash routing, localStorage via adapters). Change the stack only with a compelling, documented reason.
- Do not pause or defer valuable work because iOS is planned.
- Treat **mobile web** as a first-class target. Core journeys (Today, journaling, Wisdom in Action, Explore, Settings, onboarding) must feel intentional and app-like on a 375px screen, and polished on desktop.
- Make cheap decisions that reduce future iOS friction (pure `domain/` logic, stable data models, storage behind adapters). Do not add speculative cross-platform abstractions.
- Do not add dependencies or patterns that would block a native app later.
- Do not start the iOS app, migrate frameworks, or rewrite architecture "to make iOS easier".

**Default decision rule:** if an improvement can be delivered well in the web app, build it there now.

Starting native iOS is a separate milestone. It begins only when the owner explicitly decides. At that point, the validated web product, content, data model and design principles become the foundation for the native implementation.

### 2.1 Build what carries to iOS (owner direction, 2026-12-05)

The web app is where the product is designed and proven. It is not the end product. **Spend effort on what the future iOS app will inherit:**

- **User experience, visual design and motion** — flows, screens, layout, typography, transitions, feedback, delight. The CSS is web-only, but the design decisions behind it carry directly to iOS, so craft on the web counts as product work.
- **Features and mechanics** — the daily session, exercises, journeys, progress, review, personalisation.
- **Content** — studies, explanations, scenarios, exercises, prompts, journeys.
- **Domain logic and data models** — the pure rules in `domain/` and `content/`.

**Web-only infrastructure** (PWA install, icons, service worker, bundle size, browser-storage workarounds, web CI tooling) is **not** roadmap work. Do it only when it fixes a real bug, data loss or a broken journey, or when a product feature needs it. Keep it small.

The first three completed items (R1–R3: backup/restore, PNG icons, branch CI) were mostly web-only. They are useful, but they must not set the pattern. Ask of every task: *"Will an iPhone user of Wize feel this?"* If not, it is not the next task.

## 3. Business model and value proposition

**Working assumption:** a subscription of about **£5/month**. This is a hypothesis, not a decision.

- **Premium must deliver substantial recurring value.** Users must understand what they pay for and why it is worth keeping.
- **Free must be genuinely excellent.** It should stand alongside paid personal-development apps on its own, not act as a crippled demo.

Balance three outcomes together:

1. **User value** — meaningful, lasting benefit.
2. **Sustainable monetisation** — compelling reasons to subscribe, with no manipulative paywalls and no withheld essentials.
3. **Long-term retention** — legitimate reasons to return for months and years.

More features do not equal more value. Prefer features that improve outcomes, encourage healthy engagement or create a defensible advantage.

## 4. Product principles

These govern every change. When two conflict, prefer the one higher in the list.

1. **Privacy and trust.** Journal entries are sensitive. Minimise data collection. Keep storage secure. Support export, restore and deletion. Be transparent. No AI processing of personal reflections without explicit consent, a clear cost model and real user value.
2. **Wisdom over content consumption.** No endless feeds. Each proverb has a purpose within the experience.
3. **Reflection over passive engagement.** Prompts and exercises connect the proverb to the user's decisions, relationships and goals. Reflection should feel approachable, not like homework. A two-line entry and a long session are both valid.
4. **Practical application over abstract knowledge.** Users should know what a proverb means, why it matters, and one concrete thing to try.
5. **Nuance and honesty.** Do not present every proverb as universally applicable. Show where judgement is needed. Do not overstate attribution or history. Make no clinical or psychological claims.
6. **Meaningful daily engagement.** Use value, continuity and visible progress. No guilt, anxiety, "streak lost" messaging, or noise notifications. (The current streak is deliberately gentle; keep it that way.)
7. **Personal growth over vanity metrics.** Help users see how their thinking and habits evolve, without reducing growth to a score.
8. **Accessibility and simplicity.** WCAG AA contrast, keyboard and screen-reader support, 44px touch targets, reduced-motion support, clear feedback. Advanced features must not clutter the daily experience.
9. **Exceptional, consistent design.** One coherent product. Reuse tokens (`src/index.css`), shared components and interaction patterns. Empty, loading, success and error states matter as much as the hero screen.
10. **Sustainable engineering.** Maintainable, tested, minimal dependencies, no premature abstraction, no duplication.

## 5. Core user journeys and intended outcomes

These are target outcomes, not a rebuild list.

| Journey | Intended outcome |
| --- | --- |
| **Discover the daily proverb** | Within seconds the user knows today's proverb, what it means, why it matters and how to act on it. It feels like a calm daily ritual, not a content screen. |
| **Interpret in a modern context** | Explanations go beyond restating the verse: modern examples, common misreadings, limits, and situations that need judgement. |
| **Journal** | Starting is effortless; saving is invisible and reliable; past entries are easy to find, revisit and connect; insights can become actions; data can be exported, **restored** and deleted. |
| **Learn through lessons and exercises** | Studies, Wisdom in Action scenarios and chapter reading work together with clear outcomes, rather than as separate collections. |
| **Continuity and growth** | Users can revisit past insights, notice recurring themes, return to saved proverbs and see progress over months — with no invented assessments or personality conclusions. |
| **First run** | A new user understands what Wize is, why it is worth returning to, and where their data lives, in under a minute. |

### 5.1 What "better than Duolingo" means for Wize

Duolingo is the benchmark for turning learning into a daily habit people enjoy. Learn from what it does well; do not copy its look, characters or language-learning mechanics. Where Duolingo pushes engagement, Wize pushes understanding and application.

| Duolingo does well | Wize's version | Wize does differently |
| --- | --- | --- |
| **A short daily session with a clear finish.** Users know how long it takes and when they're done. | A guided **daily session** of 3–5 minutes: read → understand → practise → reflect → done. A satisfying completion moment that shows what you did and what comes tomorrow. | The full study stays available for people who want depth. No timer pressure. |
| **Active learning, not reading.** Every screen asks you to do something, with instant feedback. | **Practice exercises** built on each proverb: Wisdom in Action choices, "which proverb fits this situation?", recall the key phrase, spot the misreading, apply it to your week. | Feedback explains *why*; answers that depend on judgement are not marked right or wrong. |
| **A visible path.** A map of units shows where you are and what's next. | **Journeys**: themed paths (e.g. Speech, Work, Money, Anger) of 5–10 proverbs, with a visible map and a clear outcome. | Paths end in reflection and a personal takeaway, not a test score. |
| **Review and spaced repetition.** Old material returns at the right time. | **Review**: proverbs you've studied come back as short recall and application exercises; yesterday's "Act" commitment comes back as a check-in. | Review includes your *own* words and decisions, so it grows more personal over time. |
| **Personalisation from day one.** Placement, goals and daily target. | **Onboarding** asks what you want help with (work, relationships, decisions, emotions…) and how much time you have, then shapes the daily choice and suggested journeys. | Choices are visible and editable. Nothing is inferred from journal text. |
| **Delight and feedback.** Motion, sound and celebration make progress feel good. | Calm, tasteful micro-interactions and completion moments that fit Wize's tone. | No noise. Respect reduced-motion and quiet use. |
| **Habit mechanics.** Streaks, goals, reminders. | A gentle rhythm: days reflected, weekly pattern, rest days that don't "break" anything. Reminders arrive with the iOS app. | No guilt, no "streak lost", no leaderboards by default. |
| **Visible progress.** XP, levels, achievements. | **Meaningful progress**: proverbs studied, scenarios explored, journeys completed, commitments kept, and a personal wisdom library of your own takeaways. | No meaningless points. Progress reflects real practice. |

Wize wins where Duolingo can't: **depth, nuance and personal relevance**. Every session should leave the user with one idea they understand better and one thing they will actually try.

## 6. Quality bar

Use this as a review checklist. "Looks attractive" is not evidence of quality.

- **UX:** clear hierarchy; minimal friction in key journeys; consistent patterns; feedback for every action; no dead buttons or unfinished journeys.
- **Visual:** coherent tokens for type, spacing and colour; consistent component behaviour; considered responsive layouts in light and dark themes.
- **Content:** accurate references; clear modern interpretations; practical examples; thoughtful prompts; consistent editorial voice; commentary always labelled as interpretation, never as Scripture.
- **Personalisation:** understandable, controllable, privacy-respecting.
- **Retention:** a compelling daily experience and real reasons to return; no manipulative mechanics.
- **Accessibility:** WCAG AA contrast; keyboard and screen-reader support; ≥44px targets; accessible forms and validation; reduced motion; no horizontal overflow at 375px.
- **Performance & reliability:** fast load; journal writes never lost silently; graceful failure; offline after first visit.
- **Privacy & security:** no secrets in the repo; no unnecessary data collection; no journal text in URLs, share text or logs; clear retention, export, restore and deletion.
- **Technical:** typecheck, tests and build pass; pure logic covered by unit tests; no unnecessary regressions.
- **Commercial readiness:** clear value proposition; coherent free/premium split; transparent pricing and cancellation when implemented.

### 6.1 Premium design and motion standard

This is the working standard for Outcome 2. Evolve it deliberately: when a run improves the system, update the tokens and components, not one-off styles.

**Visual system**
- **One source of truth.** Colour, type, spacing, radius, shadow and motion live as tokens in `src/index.css`, and components use only tokens. A new value goes into the system first.
- **Typography carries the brand.** A clear type scale with a restrained number of sizes and weights; serif for Scripture and headings; comfortable line length and leading for reading; balanced headings with no awkward wraps or orphans.
- **Spacing is rhythmic.** It uses a consistent scale with generous whitespace and aligned edges. Related things are grouped, and unrelated things are separated.
- **Colour is calm and intentional:** a small palette, accent used sparingly for meaning, and dark mode designed rather than inverted.
- **Detail:** pixel-aligned icons at consistent sizes; consistent corner radii; subtle depth; and no stray borders, double dividers or uneven paddings.

**Motion**
- **Purposeful only.** Motion shows a change of place (navigation, steps), confirms an action (save, choose, complete) or celebrates a real milestone (finishing the day). No decorative looping.
- **Fast and natural.** Most UI motion runs about 150–300 ms on ease-out curves. Larger transitions take up to about 450 ms. Animate transform and opacity only, so motion stays smooth on a mid-range phone.
- **Continuity.** Step changes, screen changes, opening and closing, and lists that grow should transition instead of jumping. Use CSS transitions and keyframes first, and the View Transitions API where supported (with an instant fallback). Add an animation library only if a run shows CSS cannot meet the standard; justify the dependency and its size.
- **Respect the user.** Every animation has a `prefers-reduced-motion` alternative: instant, or a simple fade. Motion never delays input or blocks reading.
- **Moments that matter** get extra care. These are the first open, finishing the daily session, a reflection saved and a journey completed. They are calm, warm and brief, never noisy.

**Interaction and feel**
- **Instant response.** Pressed states, focus rings and hover states are consistent. Touch targets are at least 44px. There is no layout shift on load or while typing.
- **Perceived performance.** Content appears immediately, with skeletons or placeholders where needed. Use optimistic UI where it is safe, and never show a blank screen.
- **Clarity under failure.** Errors say what happened and what to do, in Wize's voice. Data is never lost silently.

**How to check it** (any UI change)
- Screenshots at 375px and 1366px, light and dark, reviewed against this section. Compare before and after for changed screens.
- Check motion at normal speed and with reduced motion on. Watch for jank, flashes, layout shift and focus loss.
- Look at each changed screen as a critical designer would: alignment, spacing, hierarchy, wording and states. Fix what you see before calling it done.

---

# Part B — Current state and plan

> Everything in Part B is a snapshot. Verify it against the repository before acting on it.

## 7. Current-state assessment

### 7.1 What exists (confirmed in code)

- **App:** "Wize", a static React 19 + TypeScript + Vite 8 + Tailwind 4 SPA. Hash routing via React Router data router with scroll restoration. No backend, accounts, analytics or environment variables. Screens other than Today load on demand; route errors show an in-app error screen.
- **Layers:** `domain/` (pure logic, no React/browser), `content/` (studies, scenarios, topics, WEB JSON), `storage/` (versioned documents over a `KeyValueStore`, field-level sanitising, unreadable-data quarantine), `platform/` (share, download, theme, service worker), `app/services.ts` (the only place that knows about localStorage), `hooks/`, `components/`, `screens/`.
- **Today:** a one-time, skippable first-run welcome panel (PR #1); deterministic daily proverb (seeded shuffle per cycle, no consecutive repeats, pinned by existing entries), meaning, practice, context, Wisdom in Action scenario, Understand/Reflect/Act journal with autosave, retry and unload warning. Previous days can be revisited.
- **Content:** 55 curated studies across 12 topics (an append-only ID test guards their order); 30 Wisdom in Action scenarios linked to 30 studies (PRs #5, #6); all 31 chapters readable.
- **Journal:** list with search (search words kept in memory only), month and proverb filters in the URL, edit, delete with confirmation.
- **Explore:** Studies / Chapters / Scenarios / Saved tabs; reference and keyword search; topic filters; bookmarks with undo.
- **Settings:** theme (auto/light/dark), reading size, backup download and restore, Markdown export, storage-protection status, delete all entries, clear scenario progress, honest "reminders not available" note.
- **Quality:** 97 unit tests (Vitest) passing; `tsc -b` and build pass; UX audit with before/after measurements in `docs/UX-AUDIT.md` (Chromium only).
- **Delivery:** GitHub Actions checks every branch (`ci.yml`) and tests, builds and deploys to GitHub Pages on push to `main` (`deploy.yml`).

### 7.2 Product gaps (found in the codebase; these carry to iOS)

Measured against §5.1. Each is confirmed by reading the code, not by user research.

| # | Gap | Evidence | Impact |
| --- | --- | --- | --- |
| G1 | ~~Today is one long scrolling document with no session structure or finish.~~ **Largely resolved by R4** (guided session with a Done screen). | `TodayScreen` renders `ProverbStudyView` as a single page; completion is shown only as two shortcut chips. The UX audit (`docs/UX-AUDIT.md` #8) called it "a long document". | No sense of a short daily ritual with a clear end. The core habit loop is weak. |
| G2 | ~~**No personalisation; onboarding is a single info panel.**~~ **Largely resolved by R5** (focus areas and daily time). | PR #1 added a skippable welcome panel (`WelcomePanel`, `welcomeDismissed` preference). It asks nothing. `Preferences` has no focus areas or daily time; the daily proverb is a seeded shuffle that ignores user interests. | Every user gets the same generic experience. |
| G3 | **Only one kind of exercise.** | Wisdom in Action (choose 1 of 3) is the only interactive activity; studies are read-only. | Learning is mostly reading. Little active recall or practice. |
| G4 | **No structured progression.** | Studies and scenarios are flat lists in Explore; topics are filters only. | No path, no "what's next", no sense of progress through material. |
| G5 | **Little review or continuity.** | No resurfacing of past entries; the "Act" answer is never revisited; progress is a single streak number in the header. | Users don't see their growth; past reflections lose value. |
| G6 | **Content is thin for daily use.** | 55 studies (cycle repeats every 55 days); 30 scenarios cover 30 studies, so 25 studies have none. | Long-term users meet repeats within two months; exercises and journeys need more material. |

### 7.3 Web-only technical notes (not roadmap work; fix only if they cause a real problem)

| # | Note | Status |
| --- | --- | --- |
| T1 | Restore/backup, storage persistence | Done (R1). Follow-up "last backup" reminder not planned. |
| T2 | PNG app icons for home-screen install | Done (R2). |
| T3 | Branch CI | Done (R3). No lint step. |
| T4 | Single 577 kB JS bundle | Done (PR #2): lazy screens and a vendor chunk; main chunk about 148 kB; no build warning. |
| T5 | Fixed service-worker cache name (`wize-v1`) | Open. Users see the previous version for one load after a deploy. |
| T6 | No committed browser journey tests | Open. Add a journey test when building a new flow (e.g. the daily session), not as a standalone task. |

### 7.4 Opportunities inferred from the vision (not yet evidenced by users)

- Continuity features: "On this day" resurfacing of past reflections; revisiting the "Act" commitment the next day.
- Themed learning paths built from existing studies and topics (e.g. "Speech: 7 days").
- A gentle, honest reminder approach on web (e.g. an installable PWA with a calendar invite), until native notifications exist.

### 7.5 Assumptions that need validation

- Target audience and faith framing (see §1).
- That a guided, Duolingo-style session suits a reflective product better than the current long page (validate by building it well, keeping "read in full", and asking the owner to try both).
- £5/month willingness to pay; which features users would value as premium.
- Whether users want cloud sync/accounts, given the current privacy-first, device-only model.
- Real-device Safari/iOS behaviour (keyboard, `beforeunload`, storage eviction) — the audit tested Chromium only.

**There is no user research, analytics or feedback data in the repository.** Do not invent any.

## 8. Differentiation opportunities

Investigate; do not treat as a checklist. Each must pass §15.

| Opportunity | User problem | Why it differentiates | Complexity | Carries to iOS? |
| --- | --- | --- | --- | --- |
| **Act → follow-through loop** | Reflections end at good intentions. | Turns the "Act" answer into a next-day check-in ("Did you try it? What happened?"). Few journaling apps close the loop. | Low–medium (domain + UI, no new storage kind needed beyond entry fields) | Yes |
| **On this day / resurfacing** | Past insights are forgotten. | Personal continuity grows the app's value with every entry — a strong retention reason that is not manipulative. | Low | Yes |
| **Learning paths** | Studies feel like a list, not a journey. | Structured, short paths (5–7 days) with a clear outcome, built from existing content. | Medium (mainly editorial) | Yes |
| **Deeper interpretations** | Some meanings stay abstract. | Add "common misreading" and "when this doesn't apply" fields to studies — nuance is the editorial voice. | Medium (editorial) | Yes |
| **Personal themes over time** | Users can't see how their thinking changes. | Topic counts and a yearly review from the user's own entries, computed on-device. No AI needed. | Medium | Yes |
| **Privacy as a feature** | Journaling apps feel risky. | Device-only by default, full export and restore, Face ID lock on iOS. Make it visible, not buried. | Low–medium | Partly (lock is native) |
| **AI-assisted reflection** | Blank-page anxiety. | Potentially strong, but has privacy, consent and running-cost implications. **Not justified yet.** | High + recurring cost | Defer |

## 9. Free and premium hypothesis

**Principle:** free is a complete daily practice. Premium deepens, personalises, organises and sustains it over time.

| Free (always) | Premium candidates (hypotheses) |
| --- | --- |
| Daily proverb, meaning, practice, context | Guided learning paths and extended courses |
| Daily Wisdom in Action scenario | Full scenario library on demand |
| Unlimited journaling, search, filters | Personal insights: themes over time, yearly review |
| Chapter reading, studies, bookmarks | Additional translations (licence permitting) |
| **Export, restore and delete — never paywalled** | Optional encrypted sync across devices (requires backend; recurring cost) |
| Dark mode, accessibility settings | Themed reflection journeys (grief, work, relationships) |

Test every premium candidate against these questions:

1. Does it improve the product, or only create scarcity?
2. Is free still genuinely useful without it?
3. Is the benefit clear, and plausibly worth ~£5/month?
4. Does it drive long-term value, not short-term conversion?
5. Are its technical, privacy or operating costs proportionate?
6. Is there a simpler way to deliver the same benefit?

**Prerequisites before any payment work:** a validated premium value proposition with enough premium content to justify it; a decision on accounts and sync; legal/privacy pages; platform requirements (App Store in-app purchase rules for iOS). **Do not build payments, paywalls or entitlements to show progress.**

## 10. Roadmap

Priority key: **P0** critical (data loss, security, broken core journey) · **P1** next · **P2** soon · **P3** later. Status: `todo` · `in progress` · `done (commit)`.

### Done (web foundation)

- **R1. Backup and restore** — done (`e0484cd`). Settings → Your data: full backup file, restore with preview and merge, storage persistence request.
- **R2. PNG app icons** — done (`9666edc`).
- **R3. Branch CI** — done (`9666edc`).
- **Bundle split and in-app error screen** — done (PR #2, `eb095fb`). Recorded as T4.

These were mainly web-only (§2.1). Details are in git history.

### Done (product)

- **First-run welcome panel** — done (PR #1, `ae78940`). Extended by R5 into the one onboarding flow.
- **Content batch 1** — done (PR #3, `e5516ce`). 10 studies added (45 → 55), weighted to justice, integrity, money and work. Part of R9.

### Horizon 1 — The daily core loop (now)

#### R4. Guided daily session — P1 · done, first slice (commit "Add guided daily session (R4)")
- **Problem:** G1. Today is one long page with no structure or finish.
- **Rationale:** the daily session is the habit. A short, guided flow with a clear end is the single biggest step toward the §5.1 bar, and its design carries straight to iOS.
- **Expected outcome:** opening Wize leads to a 3–5 minute session that feels like an app, not a web page, and ends with a satisfying "done for today".
- **Acceptance criteria:**
  - Today opens a step-by-step session: **Read** (proverb + In Today's Words) → **Practise** (Wisdom in Action, or Live It Today when there is no scenario) → **Reflect** (one prompt first; more optional) → **Done**.
  - A progress indicator shows the steps. Back and Next move between steps; the user can leave and return to the same step that day.
  - The Done screen shows what was completed, the gentle rhythm (days reflected this week), and a teaser for tomorrow. Subtle motion; respects reduced motion.
  - "Read the full study" keeps the current full page available for depth.
  - Reflection still autosaves through the existing journal; no data change for existing entries. Session progress is derived from existing data or stored in a new versioned document.
  - Past days still work (Looking back).
  - Session logic (steps, completion, resume) lives in `domain/` with unit tests. Keyboard and screen-reader friendly; focus moves to each step's heading.
  - Checked at 375px and desktop, light and dark. Add one browser journey test for the session (T6).
- **Dependencies:** none.
- **Risks:** losing depth for engaged users → keep "read in full". Regressing autosave → reuse `ReflectionJournal` and `useReflectionDraft` unchanged.
- **Delivered:**
  - `domain/session.ts`: the steps, completion rule (a written reflection), resume step and weekly rhythm. 7 unit tests.
  - `components/DailySession.tsx`: step indicator, one step at a time, Back/Next, and a Done panel with what was done, a Monday–Sunday rhythm and calm habit wording.
  - Step and view are kept in the URL (replaced, not pushed). A resumed step is pinned straight away, so the first autosave can't swap Reflect for Done. `?view=full` keeps the old one-page view, with the daily journal, and carries across days.
  - Moving past Read closes the first-run welcome. The Wisdom in Action hand-off opens Reflect with the starter text.
  - Checked in Chromium at 375px and 1366px, light and dark. No console errors, no horizontal overflow. An independent review found 11 issues, all fixed and re-verified.
- **Not yet done (next slices):**
  - ~~Reflect still shows all three prompts.~~ Done in R5: Quick days show one prompt first.
  - The tomorrow teaser is a generic "come back tomorrow" line, not a topic preview.
  - Focus moves to the step region, not a heading.
  - No committed browser journey test (T6). It needs a new dev dependency and a browser install in CI, which is web-only tooling under §2.1.
  - Not tested on a real iPhone.

#### R5. Onboarding and personalisation — P1 · done, first slice (commit "R5: focus areas and daily time")
- **Problem:** G2.
- **Outcome:** a new user picks what they want help with (2–3 focus areas from the existing topics) and a daily time (2, 5 or 10 minutes). Wize explains the daily session and that data stays private. Under a minute, skippable.
- **Acceptance:** choices stored in preferences (backward compatible); daily selection prefers focus topics without breaking determinism or the no-repeat rule (unit tested); choices editable in Settings; the session length follows the time choice (e.g. 2 min skips optional prompts).
- **Dependencies:** R4 (the onboarding introduces the session).
- **Starting point:** the existing `WelcomePanel` (PR #1). Extend or replace it so there is one introduction, not two. Its Read → Try → Reflect copy should match the R4 session steps.
- **Delivered:**
  - Preferences gain `focusTopics` (up to 3) and `dailyTime` (Quick, Standard or Deep). Both are sanitised, backward compatible, with no version bump. Backup restore compares topics as a set.
  - `domain/personalise.ts`: two days in three come from the focus pool and the third from the whole library. It is deterministic, with no repeat within 3 days (it replays the previous 21 days). With no focus it is identical to the old rotation. Tested over 1,500 days and several focus sets; the reviewer swept all 298 topic combinations.
  - The welcome is now intro → focus areas → daily time, all skippable; × keeps choices made so far. Settings → Your daily practice edits both.
  - Quick: Reflect shows one question, plus anything already written, with "More questions and notes". Deep: Background open, and a chapter link on Done.
  - Checked in Chromium at 375px and 1366px, light and dark. An independent review found 9 issues (3 should-fix); all fixed except the two noted below.
- **Not yet done:**
  - Changing focus changes today's proverb unless a reflection pins it (the Settings copy says so). Pinning on first view would need a new stored document.
  - The day you onboard may be a whole-library day, so your first proverb may not match your focus.
  - Deep is light: no extra content beyond the background and chapter link.
  - Not tested on a real iPhone.

#### R6. Practice exercises — P1 · todo
- **Problem:** G3.
- **Outcome:** each session's Practise step can use more than one activity type, so learning is active.
- **Acceptance:** at least two new exercise types built from existing study data (e.g. "Which proverb fits this situation?" and "Complete the proverb"), with explanatory feedback; content-integrity tests; exercise results stored in a versioned document; no right/wrong labels for judgement calls.
- **Dependencies:** R4.

#### R15. Premium polish foundation — P1 · todo
- **Problem:** Outcome 2. The app is clean and consistent, but it is not yet "built by a $100m company". Motion is minimal: steps, screens and completion swap instantly or nearly so. The design tokens have no motion scale. Hero moments, such as finishing the day and the first open, have no special craft.
- **Outcome:** a motion and visual foundation that every later feature reuses, applied first to the daily session, the screen that matters most.
- **Acceptance:**
  - Motion tokens (durations, easings) in `src/index.css`, with a reduced-motion fallback.
  - Step-to-step and screen-to-screen transitions without layout shift.
  - A crafted "done for today" moment.
  - Press, focus and hover states that are consistent across buttons, chips and cards.
  - A type and spacing audit of Today, with fixes.
  - Before/after screenshots at 375px and 1366px, light and dark, and every §6.1 check passed.
- **Dependencies:** none. It can run before, after or between R6 and R8; Claude chooses on impact.

### Horizon 2 — Progression, review and depth

- **R7. Journeys** (P2): themed paths of 5–10 proverbs with a visible map, start/continue from Today and Explore, and a closing reflection. Built from existing studies first.
- **R8. Review and continuity** (P2): yesterday's "Act" commitment as a check-in; "on this day" resurfacing; a short review exercise on previously studied proverbs; a progress view (studied, explored, journeys, commitments kept). No guilt wording.
- **R9. Content growth** (P2, continuous; studies batch 1 done, 55 studies; scenarios batches 1–2 done, 30 scenarios): studies toward 120+, scenarios and exercises for every study, journey content, and optional "common misreading" / "limits" fields. Batches of ~10 with review; append-only IDs.

### Horizon 3 — Differentiation

- **R10. Personal themes and yearly review**, computed on-device from the user's own choices and entries (P3).
- **R11. AI-assisted reflection** — deferred until privacy, consent and cost are decided by the owner.

### Horizon 4 — Commercial readiness (blocked on decisions)

- **R12.** Write the premium value proposition and validate it (owner decision).
- **R13.** Decide on accounts and encrypted sync: cost, privacy model, provider.
- **R14.** Privacy policy and terms pages.
- Only then: entitlements and payments.

### Horizon 5 — iOS readiness (does not interrupt web work)

See §11. No iOS build until the owner explicitly authorises it.

### Long-term advantage

A distinctive editorial voice plus a personal archive that grows more valuable with every entry: the user's own reflections, connected to the proverbs that prompted them, private by default.

## 11. Future iOS direction

Keep doing (cheap, already in place):

- Pure, framework-free `domain/` and `content/`.
- Storage behind `KeyValueStore`; versioned, sanitised documents.
- Platform adapters in `platform/` (share, download, theme).
- Journal entries that snapshot their Scripture and prompts.
- A versioned backup format (R1) — this becomes the migration path from web to native.

Considerations for when iOS starts (not now):

- Choose the implementation strategy then, on evidence. The README's Capacitor plan is one option, **not a decision**. A SwiftUI app reusing the content JSON and a ported domain layer is another.
- Native-only capabilities: local notifications, widgets, Face ID lock, iCloud/Keychain, App Store in-app purchase rules.
- Data migration from web users via the backup file (R1).
- App Store review: privacy nutrition label, Scripture licence statement, subscription disclosure.

Do not migrate the current app or add native-only abstractions to prepare for this.

## 12. Current priorities, blockers and next action

**Owner direction (2026-12-05):** every run moves Wize toward the two outcomes in §1.1: a genuinely valuable product people will pay for, and a world-class, polished experience. Substance over feature count, polish over complexity. Web app now; everything is built so it carries to iOS (§2.1).

**Recently completed:**
- PR #6: 5 scenarios, 30 total.
- R5 first slice: focus areas, daily time and onboarding.
- R4 first slice: the guided daily session.
- Earlier: PRs #1–#5.

**Strongest candidates now.** Claude picks one using §15 and may pick something else with stated evidence.
1. **R15. Premium polish foundation** (Outcome 2). The core loop now exists. Making it feel exceptional is likely the biggest perceived-quality jump, and every later feature then inherits the motion and visual system.
2. **R6. Practice exercises** (Outcome 1). This makes the Practise step active for every study, including the 25 without a scenario (G3, G6).
3. **R8. Review and continuity** (Outcome 1). This gives a non-guilt reason to return tomorrow (G5), and it is the clearest early premium candidate.

Then: R7 (journeys), and R9 content batches between features.

**Open blockers and decisions for the owner:**
- Audience and faith framing (§1, §7.4).
- Whether cloud sync/accounts are ever wanted (affects R13 and premium).
- Real-device iOS Safari testing needs a physical device or a cloud device service (not available in cloud sessions).

---

# Part C — Operating mandate

## 13. Autonomous, branch-based workflow

At the start of each development session where this file exists:

1. **Understand the current state.** Run `git status`, read recent `git log`, check open branches, and read Part B. Check whether roadmap items marked `todo` are already done in code.
2. **Assess the product against the two outcomes.** Use the app, not only the code: run it, take screenshots at 375px and desktop, and walk the core journeys (first run, today's session, journal, explore). Note where it falls short of §1.1 and §6.1, and where a user would get the most extra value.
3. **Find the highest-impact opportunity.** Use §15 to score candidates. §12 lists strong candidates, but it is not a mandate: choose differently when the evidence says so, and say why. Critical bugs, data-loss risks, security issues and serious accessibility failures come first. Do not choose web-only infrastructure as a session's main task (§2.1).
4. **State the rationale.** In one to three lines: which outcome this moves, what problem it solves, why it is the highest-impact choice now, and what you rejected.
5. **Check dependencies and risks.** Effort, regression risk, evidence for the change.
6. **Create a feature branch.** Use the branch the session names, if any. Otherwise `feat/<short-description>` or `fix/<short-description>` from an up-to-date `main`.
7. **Implement completely, to the polish bar.** Build a finished, coherent improvement, not a proposal, stub or mock-up. A feature is not done until it meets §6.1: states, motion, spacing and copy included. If time is short, ship a smaller slice that is finished and polished rather than a larger rough one.
8. **Validate.** Run `npm run typecheck`, `npm test` and `npm run build`. Add or update unit tests for new logic. For any UI change, carry out the §6.1 checks:
   - screenshots at 375px and desktop, light and dark, before and after;
   - motion with and without reduced motion;
   - no console errors, overflow or layout shift.
9. **Review.** For user-facing changes, use an independent reviewer that hasn't seen your reasoning. Judge correctness, accessibility and privacy, and also craft: would a demanding designer at a top consumer-app company sign this off? Would a user value it enough to pay?
10. **Fix what the change broke.** Re-run validation.
11. **Update documentation.** Mark roadmap status with the commit, update §7 and §12, and update README if behaviour or architecture changed. *Exception:* improvement runs (the `improvement-run` skill) must not edit this file; they record status in their own `notes/` file instead (see §17).
12. **Report.** What changed and why, validation results (pass/fail, honestly), limitations, and the recommended next task.

One excellent, complete, polished improvement per session beats many shallow ones.

## 14. Guardrails

- Never commit directly to `main`. Never merge, deploy or force-push without explicit authorisation.
- Inspect the working tree first. Never discard, overwrite or revert unrelated user changes.
- Never expose secrets or weaken security. No journal text in URLs, share text, logs or analytics.
- Never claim tests passed unless they ran and passed. Never claim visual verification without a tool that did it.
- No destructive data migrations without a versioned migration, tests and approval. Existing storage documents must keep loading.
- No paid services, recurring costs, accounts, analytics or external commitments without authorisation.
- No AI processing of journal content without an explicit owner decision.
- No speculative changes to privacy, data handling or (future) authentication.
- No broad rewrites when a targeted fix works. No framework migration. No iOS build until authorised.
- Content: never rename or reuse study/scenario IDs; append new studies to the end of `STUDIES`; Scripture text comes only from the translation file; commentary stays labelled as interpretation. Only add translations whose licence permits redistribution.
- Do not repeat completed work. Check git history and roadmap status first.
- If blocked (credentials, infrastructure, approvals, tools), complete safe preparatory work, document the blocker in §12, and name the smallest next step.

## 15. Prioritisation framework

Score each candidate 1–3 on each factor; prefer the highest total, and break ties by user value.

| Factor | 3 = strong |
| --- | --- |
| **Product value (Outcome 1, counts double)** | Makes the daily experience meaningfully more valuable, more engaging without manipulation, or more worth paying for |
| **Experience quality (Outcome 2, counts double)** | Visibly raises the polish, beauty, fluidity or ease of a journey many users touch |
| Vision alignment | Directly serves reflection, application or trust |
| Confidence | Evidence in the code or a confirmed bug, not a guess |
| Effort | Completable and validated in one session |
| Risk | Low regression, privacy and security risk |
| Maintenance | Little ongoing cost; no new dependency |
| Carries to iOS | An iPhone user of the future app would feel this: UX, design, features, content or domain logic |

Overrides (always first): data loss, security or privacy flaws, broken core journeys, serious accessibility failures.

Web-only infrastructure scores 1 on "Carries to iOS". It should win only through an override or because a product feature needs it.

Prefer depth on the screens users see every day (Today and the session, the journal) over breadth across rarely visited screens. Prefer improving and finishing what exists over adding new surfaces, unless a missing feature is the bigger gap in Outcome 1.

Valid session outcomes also include: investigating and recording evidence, validating an assumption, removing complexity, or strengthening tests. Do not manufacture work.

## 16. Definition of done

Apply in proportion to the change's size and risk.

- [ ] The stated problem is solved, and the change fits this vision.
- [ ] The change moves Wize toward at least one §1.1 outcome without weakening the other, and its value carries to iOS (or it fixes a real bug).
- [ ] UI changes meet §6.1: consistent tokens, purposeful motion with a reduced-motion fallback, crafted states, no layout shift, and before/after screenshots reviewed.
- [ ] Existing behaviour is not broken; stored data from older versions still loads.
- [ ] Follows the existing layers (`domain/` pure, `platform/` for browser APIs, stores for persistence) and conventions.
- [ ] Works at 375px and desktop widths, in light and dark themes.
- [ ] Empty, loading, error and success states are handled.
- [ ] Accessible: labels, focus, keyboard, contrast, 44px targets, reduced motion.
- [ ] `npm run typecheck`, `npm test` and `npm run build` pass; new logic has tests.
- [ ] Any new dependency is justified in the commit message.
- [ ] Privacy and security implications considered.
- [ ] This file (§7, §10 status, §12) and README are accurate.
- [ ] The branch contains only the intended work.
- [ ] Known limitations are documented.

## 17. Maintaining this document

- Part A changes only when the owner changes the direction.
- Part B changes every session that completes or reprioritises work. Mark items `done (<commit>)`, then move them to a short "Recently completed" note or delete them once they no longer guide decisions.
- **Improvement runs never edit this file.** They record what they did, and any roadmap status changes, in their own `notes/YYYY-MM-DD-HHMM-*.md` file. The owner, or an interactive session the owner asks, folds those notes into Part B after the PRs are merged. Interactive sessions should read recent `notes/` files as well as Part B before choosing work.
- Keep the roadmap short: the next 3–5 items in detail, everything else as one line.
- Record new evidence (bugs, measurements, owner decisions) in §7 with its source.
- Operational instructions belong in `CLAUDE.md`; product strategy belongs here. Do not duplicate between them.
