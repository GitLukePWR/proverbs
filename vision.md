# Wize — Product Vision & Autonomous Development Strategy

> **How to use this file.** Read it at the start of every development session. Part A holds enduring principles and changes rarely. Part B holds the current state, a record of what has shipped and open owner decisions, and **must be updated** whenever work is completed. There is no roadmap: each run chooses its own work (§13). Part C is the operating mandate: how to choose, build, validate and report work.
>
> Last reviewed: 2026-12-11 (Modern meaning audit on `claude/ultracode-ui-ux-audit-xmninu`). Direction updated by the owner: every run moves Wize toward **two outcomes** — a product worth paying for, and a world-class experience (§1.1). Claude chooses how.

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
10. What has shipped
11. Future iOS direction
12. Owner direction and open decisions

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
- **Claude decides the path.** This document defines the destination and the standard. Each run independently finds the highest-impact opportunity against these outcomes (§13, §15). There is no roadmap to follow.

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

**Web-only infrastructure** (PWA install, icons, service worker, bundle size, browser-storage workarounds, web CI tooling) is **not** a run's main work. Do it only when it fixes a real bug, data loss or a broken journey, or when a product feature needs it. Keep it small.

The first completed items (backup/restore, PNG icons, branch CI) were mostly web-only. They are useful, but they must not set the pattern. Ask of every task: *"Will an iPhone user of Wize feel this?"* If not, it is not the next task.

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

**Approved adaptation** (roadmap §3, 2026-12-07): habit mechanics now include a real streak of practice days with earned streak freezes and a daily XP goal, worded so nothing is ever "lost", and XP only for real practice.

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
| G1 | ~~Today is one long scrolling document with no session structure or finish.~~ **Largely resolved** by the guided daily session. | `TodayScreen` renders `ProverbStudyView` as a single page; completion is shown only as two shortcut chips. The UX audit (`docs/UX-AUDIT.md` #8) called it "a long document". | No sense of a short daily ritual with a clear end. The core habit loop is weak. |
| G2 | ~~**No personalisation; onboarding is a single info panel.**~~ **Largely resolved** by onboarding and personalisation (focus areas and daily time). | PR #1 added a skippable welcome panel (`WelcomePanel`, `welcomeDismissed` preference). It asks nothing. `Preferences` has no focus areas or daily time; the daily proverb is a seeded shuffle that ignores user interests. | Every user gets the same generic experience. |
| G3 | **Only one kind of exercise.** | Wisdom in Action (choose 1 of 3) is the only interactive activity; studies are read-only. | Learning is mostly reading. Little active recall or practice. |
| G4 | **No structured progression.** | Studies and scenarios are flat lists in Explore; topics are filters only. | No path, no "what's next", no sense of progress through material. |
| G5 | **Little review or continuity.** | No resurfacing of past entries; the "Act" answer is never revisited; progress is a single streak number in the header. | Users don't see their growth; past reflections lose value. |
| G6 | **Content is thin for daily use.** | 55 studies (cycle repeats every 55 days); 30 scenarios cover 30 studies, so 25 studies have none. | Long-term users meet repeats within two months; exercises and journeys need more material. |

### 7.3 Web-only technical notes (fix only if they cause a real problem)

| # | Note | Status |
| --- | --- | --- |
| T1 | Restore/backup, storage persistence | Done. Follow-up "last backup" reminder not planned. |
| T2 | PNG app icons for home-screen install | Done. |
| T3 | Branch CI | Done. No lint step. |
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

## 10. What has shipped

There is **no roadmap**. Each run decides what to build next using its own judgement against §1.1, §6.1 and §15 (owner direction, 2026-12-05). This section is a record of past work. It is not a plan, and its order implies no priority. It exists so runs don't repeat work and can see known limitations.

**Onboarding redesign** (branch `ux/onboarding-redesign`, 2026-12-22; research, flow and test plan in `docs/ONBOARDING-PROPOSAL.md`, approved by the owner)
- A welcome and nine short steps replace the card on Today and the four-step form. It gives before it asks: step 3 is a real situation and its proverb, and step 8 is a first week built from real content.
- Every question has a neutral answer and none is preselected. Progress is saved as you go, Back works by button or gesture, and Skip setup is on every step.
- It ends in an honest offer: 14 days of Premium with no card and no charge, or Free, as two buttons of the same size. The paid trial screen is built and tested but switched off until payments, reminder emails, terms and privacy pages exist.
- An on-device setup log (never sent, never what was answered) that Settings › Privacy can download or clear.
- Known limitations: no one outside the project has tried it yet (the proposal's plan is to watch 5 to 8 people first); no situation covers Trust in God; wisdom and discipline borrow the nearest journey; checked in Chromium only.

**UX polish programme** (PRs #47 onward, 2026-12-21 to 2026-12-22; one note per group in `notes/`, `2026-12-2*-ux-*.md`)
- Saving never claims more than the browser did. Shared type, icon, spacing and action-bar styles; screens move the way you went, and tabs answer at once.
- Today greets by the moment, with one short card after missed days. The day's one celebration is at Done; the lesson finish has no accuracy score.
- Profile leads with the person and their own words. Past journal entries open for reading, and a delete can be undone.
- Studies show 20 at a time; Progress opens with one sentence; Settings is a menu of short pages. An optional, device-only name, and the reason a proverb was chosen.
- Known limitations: checked in Chromium only. A real iPhone, Safari, an on-screen keyboard and a screen reader are untested.

**Modern meaning audit** (branch `claude/ultracode-ui-ux-audit-xmninu`, 2026-12-11; details in `docs/CONTENT-AUDIT.md` §8). All 108 "In Today's Words" meanings reviewed against one rule: interpret, don't restate. 60 rewritten or edited (editor pass, then adversarial QA), 48 kept. Meaning words 7,460 → 7,384. A new test fails meanings that open by paraphrasing their verse; tic ratchets tightened. Standard §2 gains the two tests and the angle list.

**Proverbs content overhaul: depth over breadth** (branch `claude/ultracode-ui-ux-audit-xmninu`, 2026-12-10; details in `docs/CONTENT-AUDIT.md`, rules in `docs/CONTENT-STANDARD.md`).
- Four-lens audit of all 108 studies (editorial, accuracy, learning, critical review), a debate on the standard, a revision by cluster, then a second review. 67 studies changed (27 materially, 40 lightly), 41 left as they were; IDs, order and keywords untouched.
- 7 new "Where it needs judgement" notes on commonly misused verses (3:5–6, 18:21, 17:17, 16:9, 29:25, 30:8–9, 23:4–5). Accuracy fixes: the 1:7 section label, Agur's authorship of chapter 30 (also in `origins.ts`), 26:4–5, 13:24, 3:11–12, 8:11, 16:24, 25:21–22, and two misquoted prompts.
- Each member of a cluster (anger, correction, counsel, money…) now pulls its own lever; duplicate practices and prompts removed; faith steps kept where the verse moves toward God.
- `src/content/contentQuality.test.ts`: length budgets, clean rendering, cross-study repetition, stock phrases, and ratchets that may only fall.
- Known limitations: 30 act prompts still open "What is one" and 40 end "this week?" (left where nothing else in the study needed work); four claims remain flagged for verification (`docs/CONTENT-AUDIT.md` §5).

**Duolingo-class learning programme** (`docs/roadmap.md`, PRs #21–#35, 2026-12-07 to 2026-12-08)
- Quality gates: ESLint, component tests, Playwright e2e with axe on every route and state in CI, a versioned service worker with an update notice.
- Learning: a Leitner learning record; an exercise engine with 7 item types and 3 difficulty levels; a daily lesson with feedback, motion and optional sound; review sessions with mastery levels; adaptive difficulty.
- Habit: XP and calm levels, a daily goal ring, earned streak freezes, welcome back, reminders (local notifications and a calendar file).
- Structure: a Learn tab with every study on a path of units, 12 journeys, a Progress screen and 43 achievements, and a four-step onboarding with an optional placement.
- Premium: one entitlement interface with a labelled demo provider, a paywall and every gate wired. Journal, backup and export are never gated.
- Polish: designed layouts from 1024px, a splash with a load-failure state, skeletons, a rem type scale that holds at 200% text, related proverbs.
- Content: 108 studies (from 63), 50 scenarios (from 44), and a misreading for every study with a judgement note.
- Known limitations: payments are a demo; reminders work only while Wize is open or installed; very large text on the narrowest phones overflows slightly; nothing has been tested on a real iPhone. The full deferred list is in `docs/roadmap.md`.

**Five-change sprint: closing the plan loop** (branch `claude/ultracode-ui-ux-audit-xmninu`, 2026-12-09; details in `docs/UX-AUDIT.md`).
- Plan follow-through in one tap: yesterday's check-in on Reflect asks "Did you get to try it?" with I tried it / Partly / Not yet. The answer is stored on the plan's own entry (`followThrough`, optional, sanitised, carried in backups and the Markdown export; `updatedAt` is left alone so the journal's order and XP don't change). Answered check-ins stay away on the next visit. Any past entry with a plan can answer or change it ("Your plan"), and the journal list marks tried plans.
- Progress counts reflection: "Reflections written" and "Plans you tried" sit beside the lesson tiles (`followThroughSummary`). Counts only, no rate, so nothing reads as a score.
- Today's day row: on a phone the day arrows sit on the label line, so "Wednesday, December 9" no longer pushes them onto a row of their own at 375–390px (the proverb starts 48px higher). Below 360px a past day's label shortens to "Back to today".
- Done: a day finished without its lesson offers "Start it · about 3 minutes" (or Continue) straight into the lesson. Closing it returns to Done, and finishing it after reflecting returns to Done instead of Reflect.
- Daily lessons stop repeating the origin question: once a part of the book's question is answered correctly on an earlier day, the day's lesson leaves it out (`dailyLessonSeedFor`, seed prefix `origin-known:`, so the lesson id still rebuilds the same lesson). Before, nearly every daily lesson asked "What form do most sayings in Proverbs 10:1–22:16 take?". Answers leave the record after some weeks, so it returns now and then as a refresher. A lesson already started keeps its seed.
- Known limitations: Learn path lessons still include the origin item every time; Today's check-in only covers plans from the last three days (older plans are answered from the journal); not tested on a real iPhone.

**Journey audit** (branch `claude/ultracode-ui-ux-audit-xmninu`, 2026-12-08). Seven journeys walked in a browser with a mocked clock: daily, journaling, Learn lessons, progress, settings, navigation, interrupted and returning sessions.
- One definition of a practised day: Today's Done panel now shows the week from the same practice record as the streak and Progress (`thisWeek`, shared `WeekStrip`). Before, a lesson-only day counted for the streak and Progress but showed empty on Done. `weekRhythm` was removed.
- Today keeps your place: leaving mid-session for another tab and coming back through the Today tab returns to the step you were on (`returnStep`, remembered per day for the visit only). Before, one written answer sent you to "Done for today".
- Journal has a way in to writing: "Today's reflection" in its header, and a pointer to Explore for any other proverb.
- Passed without changes: Learn lessons (exit, resume, reload, back), journaling from Explore (saves even when you leave mid-typing), settings (theme applies at once and persists), Back from full pages, a return after days away (welcome back), deleting an entry, and changing focus after today's lesson (the proverb stays).
- Known limitations: a reflection written today for a past day counts toward today's practice, so that past day stays unticked on its Done panel, as in the streak. Free-form entries not tied to a proverb don't exist; out of scope.

**Human-centred UX audit** (branch `claude/ultracode-ui-ux-audit-xmninu`, 2026-12-08). Subtle friction found by using the app, fixed at the cause.
- One rule for app chrome: the header and tab bar show wherever you browse and step aside for a task that owns the screen (a lesson's practise step, a Learn round, a review session, onboarding, the level check). Each has its own close or Back.
- Today: "Back to today" sits in the eyebrow on past days, so the day arrows never shift. Switching between guided and one-page view starts at the top with focus on the day's heading. On Practise, Review comes before a scenario you've already explored, and that scenario opens folded ("You chose: …", "Open the scenario again"). It never folds while you're choosing.
- Lesson finish ("See how it went"): the next step follows the takeaway in the page's own flow instead of floating over it, and a close control stays at the top.
- Settings opens on Appearance & reading (reached with `#appearance`).
- Checked, not changed: the achievement toast lasts about six seconds and follows you across screens by design.

**Top-five UX sprint** (branch `claude/ultracode-ui-ux-audit-xmninu`, 2026-12-08; details in `docs/UX-AUDIT.md`).
- Lessons (daily, Learn, Review, placement): the Check / Continue bar is pinned to the bottom while an exercise is taller than the screen, so it is always under the thumb (it was below the fold at an iPhone's 664px on two of five exercise types).
- The Done panel hands back your Act answer as "Your one thing to try", closing the loop that tomorrow's "Your plan from yesterday" picks up; with no plan written it offers to add one (not on Quick days).
- Journal: previews lead with your own situation and plan; entries are grouped by month. A past entry shows your reflection before the explanation.
- Explore: search and topics come first; Review and Journeys follow and step aside while searching.

**Progression: slower levels, more achievements, more to unlock** (branch `ux/progression`, 2026-12-22; approved by the owner).
- Levels 1–5 are as they were. After that each level takes longer than the last, up to 2,000 XP. In a simulation of someone who practises five days a week (not measured from users), level 10 takes 94 days instead of 76, and level 15 takes 262 instead of 221. Nobody's level moved: a stored head start keeps each person's level and place in it.
- 43 achievements (was 11): bronze, silver and gold, in sets of three, plus five hidden ones. All count distinct days, proverbs, situations or plans, never taps. What people had already done was granted once, with one message.
- 48 character items (was 8): 20 outfits, 14 accessories and 14 backgrounds. One at every level from 2 to 40, and eight from achievements. All free, all drawn for Wize as inline SVG.
- Reflections earn XP for three full entries a day (45). Days before the change keep what they earned.
- Everything is set in one file, `domain/progression.ts`. The audit and the reasoning are in `docs/PROGRESSION-PROPOSAL.md`.
- Known limitations: nothing new unlocks after level 40; at the smallest size (28px) the finest details are hard to make out.

**Your character: a customisable profile figure with outfits earned by level** (branch `claude/ultracode-ui-ux-audit-xmninu`, 2026-12-08).
- The profile icon is now a small illustrated character (one inline SVG in layers, `components/character/Character.tsx`): the same head and shoulders for every outfit, with skin tone, hair style and hair colour chosen in Profile › Your character (`/profile/character`).
- 8 outfits unlock with the existing levels (1, 2, 3, 5, 7, 9, 10, 12; `domain/character.ts`). Unlocks are worked out from the level every time, never stored, so a hand-edited choice of a locked outfit draws the default, and existing users get every outfit they qualify for at once. XP never falls, so unlocks are permanent (only Clear progress resets them).
- The outfit screen: one preview, a grid of outfits with Wearing / New / Unlocked / Level N stated in words and icons (not colour alone), Wear this for unlocked outfits, and what unlocks a locked one with the XP to go.
- Unlock feedback: a toast with See it when practice reaches an unlocking level, held during lessons and while writing; a quiet dot on the profile button and a "new outfits" badge in Profile until the outfit screen is opened. Toasts for two celebrations at once now queue instead of replacing each other.
- Stored as preferences fields (outfit, skinTone, hairStyle, hairColour, outfitsSeenLevel), so backups carry the look; a backup made before the character keeps this device's look. Device-only, like everything in Wize: no cross-device sync.
- Theme: the disc and outline are tokens (`--color-avatar`, `--color-avatar-edge`); outfits keep their own mid-tone colours in both themes. Also fixed: the field outline token was missing from the explicit dark theme.

**UX refinement: navigation, keyboard, scrolling, theme** (branch `claude/ultracode-ui-ux-audit-xmninu`, 2026-12-08).
- Learn's scroll policy: the tab or a link opens at the top (Up next leads in); Back/Forward restores; closing a lesson returns to what started it (Up next, or its node), scrolling only if it is out of view; `?unit=` and a locked lesson's address go to that unit. Before, every arrival jumped to the current unit.
- While a text field has focus (the keyboard is up on a phone), the tab bar steps aside (`useTypingFocus`), so it never rides above the keyboard; it returns when the field is left, with no flicker between fields.
- Explore's section tabs scroll with the page, like Progress's; the header-height tracking that only served them was removed.
- Theme: a change of theme puts in a new theme-color tag (some browsers read it only once), the body carries the page colour, the status-bar strip is on every layout, and the header, full-page bar and tab bar are solid, so no bar keeps the previous theme or shows text through it.
- Readability: text fields have a `control` outline at 3:1 or more in both themes (was about 1.3:1); light mode keeps the system's font smoothing (antialiased thinned dark text on Macs), dark mode keeps antialiased. Every text token was measured at AA or better on its surfaces.
- Not verifiable here: the iOS status-bar tint and real on-screen keyboards (no WebKit or device in this environment).

**UI/UX sprint** (branch `claude/ultracode-ui-ux-audit-xmninu`, 2026-12-08)
- Focused practice: an open lesson on Today takes the whole screen at every width (no day heading, steps or proverb), and the phone tab bar slides away during any lesson or review (`isFocusedPractice` in `domain/navigation.ts`). On a 375px phone the question and all four answers now fit without scrolling (before: one answer).
- Today session: the day heading fits one line on a phone (year left out within the current year, arrows on the same row), steps slide in from the side they come from, and Reflect on a phone keeps the proverb's words above the questions.
- Press feedback everywhere: every button, link and card sinks slightly when pressed (dims instead with reduced motion); the grey tap flash is gone.
- Known limitations: the toast still sits at tab-bar height during a lesson; press feedback has no ease on controls whose own classes set a colour-only transition (it snaps); not tested on a real iPhone.

**Product**
- **Guided daily session** (`d3a78cd`): Read → Practise → Reflect → Done, with a step indicator, a Done panel and a Monday–Sunday rhythm. Progress is derived from existing data, the step is kept in the URL, and a one-page view is available.
  - Known limitations: the tomorrow teaser is generic; focus moves to the step region, not a heading; there is no committed browser journey test; it has not been tested on a real iPhone.
- **Onboarding and personalisation** (`5d322fd`): an intro, then up to 3 focus areas, then a daily time (Quick, Standard or Deep). Both are editable in Settings. The daily proverb leans toward the focus areas two days in three. Quick shows one reflection question first; Deep opens the background and links the chapter.
  - Known limitations: changing focus changes today's proverb unless it has already been reflected on; the onboarding day may be a whole-library day; Deep adds little.
- **First-run welcome** (PR #1): it has since become the onboarding above.

**Content (before the programme)**
- 55 studies: the original 45, plus batch 1 in PR #3, weighted to justice, integrity, money and work.
- 30 Wisdom in Action scenarios: 20 original, plus PRs #5 and #6. (Now 108 studies and 50 scenarios; see above.)

**Web foundation** (mostly web-only, §2.1)
- Backup and restore (`e0484cd`).
- PNG app icons and branch CI (`9666edc`).
- Bundle split and in-app error screen (PR #2).

### Long-term advantage

A distinctive editorial voice plus a personal archive that grows more valuable with every entry: the user's own reflections, connected to the proverbs that prompted them, private by default.

## 11. Future iOS direction

Keep doing (cheap, already in place):

- Pure, framework-free `domain/` and `content/`.
- Storage behind `KeyValueStore`; versioned, sanitised documents.
- Platform adapters in `platform/` (share, download, theme).
- Journal entries that snapshot their Scripture and prompts.
- A versioned backup format — this becomes the migration path from web to native.

Considerations for when iOS starts (not now):

- Choose the implementation strategy then, on evidence. The README's Capacitor plan is one option, **not a decision**. A SwiftUI app reusing the content JSON and a ported domain layer is another.
- Native-only capabilities: local notifications, widgets, Face ID lock, iCloud/Keychain, App Store in-app purchase rules.
- Data migration from web users via the backup file.
- App Store review: privacy nutrition label, Scripture licence statement, subscription disclosure.

Do not migrate the current app or add native-only abstractions to prepare for this.

## 12. Owner direction and open decisions

**Owner direction (2026-12-05):**
- Every run moves Wize toward the two outcomes in §1.1: a genuinely valuable product people will pay for, and a world-class, polished experience. Substance over feature count; polish over complexity.
- Web app now, with everything built so it carries to iOS (§2.1).
- There is no roadmap and no queued "next task". Each run assesses the product afresh and chooses the highest-impact work itself (§13, §15).
- 2026-12-07: the owner approved `docs/roadmap.md` (a Duolingo-class learning programme, slices S1–S14). **Completed and merged on 2026-12-08.** Runs are back to choosing their own highest-impact work (§13, §15); the roadmap's deferred list is a good source of candidates.
- 2026-12-08: the web app is a build and test bed for a later iOS app and is not served to the public. Premium therefore uses a labelled demo provider that grants it free. Real payments will be Apple in-app purchase on iOS (`docs/payments-setup.md`).
- 2026-12-22: progression choices. Reflection XP is limited to 45 a day. All achievements and character items are free, not Premium. New items end at level 40. Hidden achievements never unlock an item.

**Open decisions for the owner** (runs must not decide these):
- Audience and faith framing (§1, §7.4).
- Whether cloud sync or accounts are ever wanted (this affects premium).
- The premium value proposition and pricing (§9). The programme used £4.99/month or £34.99/year as a working assumption, not a decision.
- Privacy policy and terms pages, before any public launch or payment work.
- Any AI processing of journal content (§4, §14).

**Known blockers:** real-device iOS Safari testing needs a physical device or a cloud device service. Neither is available in cloud sessions.

---

# Part C — Operating mandate

## 13. Autonomous, branch-based workflow

At the start of each development session where this file exists:

1. **Understand the current state.** Run `git status`, read recent `git log`, check open branches, read Part B and recent `notes/` files. Know what has shipped (§10) so you don't repeat it.
2. **Assess the product against the two outcomes.** Use the app, not only the code: run it, take screenshots at 375px and desktop, and walk the core journeys (first run, today's session, journal, explore). Note where it falls short of §1.1 and §6.1, and where a user would get the most extra value.
3. **Find the highest-impact opportunity.** Generate your own candidates from what you saw. Do not rely on any list in this file. Score them with §15 and pick the one with the highest impact. Critical bugs, data-loss risks, security issues and serious accessibility failures come first. Do not choose web-only infrastructure as a session's main task (§2.1).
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
11. **Update documentation.** Add the work to §10 with its commit and any known limitations, update §7 if the assessment changed, and update README if behaviour or architecture changed. *Exception:* improvement runs (the `improvement-run` skill) must not edit this file; they record status in their own `notes/` file instead (see §17).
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
- Do not repeat completed work. Check git history and §10 first.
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
- [ ] This file (§7, §10, §12) and README are accurate.
- [ ] The branch contains only the intended work.
- [ ] Known limitations are documented.

## 17. Maintaining this document

- Part A changes only when the owner changes the direction.
- Part B changes every session that completes or reprioritises work. Mark items `done (<commit>)`, then move them to a short "Recently completed" note or delete them once they no longer guide decisions.
- **Improvement runs never edit this file.** They record what they did, and anything shipped, in their own `notes/YYYY-MM-DD-HHMM-*.md` file. The owner, or an interactive session the owner asks, folds those notes into Part B after the PRs are merged. Interactive sessions should read recent `notes/` files as well as Part B before choosing work.
- Do not add a roadmap, a priority queue or a "next task" here. Runs choose their own work. §10 records only what has shipped, briefly.
- Record new evidence (bugs, measurements, owner decisions) in §7 with its source.
- Operational instructions belong in `CLAUDE.md`; product strategy belongs here. Do not duplicate between them.
