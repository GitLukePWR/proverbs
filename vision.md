# Wize — Product Vision & Autonomous Development Strategy

> **How to use this file.** Read it at the start of every development session. Part A holds enduring principles and changes rarely. Part B holds the current state, roadmap and next action, and **must be updated** whenever work is completed or priorities change. Part C is the operating mandate: how to choose, build, validate and report work.
>
> Last reviewed: 2026-12-04 (assessed against commit `03bc1a4`; R1–R3 completed since).

---

## Contents

**Part A — Enduring vision**
1. Product vision
2. Platform strategy: web first, iOS later
3. Business model and value proposition
4. Product principles
5. Core user journeys and intended outcomes
6. Quality bar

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

---

# Part B — Current state and plan

> Everything in Part B is a snapshot. Verify it against the repository before acting on it.

## 7. Current-state assessment

### 7.1 What exists (confirmed in code)

- **App:** "Wize", a static React 19 + TypeScript + Vite 8 + Tailwind 4 SPA. Hash routing via React Router data router with scroll restoration. No backend, accounts, analytics or environment variables.
- **Layers:** `domain/` (pure logic, no React/browser), `content/` (studies, scenarios, topics, WEB JSON), `storage/` (versioned documents over a `KeyValueStore`, field-level sanitising, unreadable-data quarantine), `platform/` (share, download, theme, service worker), `app/services.ts` (the only place that knows about localStorage), `hooks/`, `components/`, `screens/`.
- **Today:** deterministic daily proverb (seeded shuffle per cycle, no consecutive repeats, pinned by existing entries), meaning, practice, context, Wisdom in Action scenario, Understand/Reflect/Act journal with autosave, retry and unload warning. Previous days can be revisited.
- **Content:** 45 curated studies across 12 topics; 20 Wisdom in Action scenarios linked to 20 studies; all 31 chapters readable.
- **Journal:** list with search (search words kept in memory only), month and proverb filters in the URL, edit, delete with confirmation.
- **Explore:** Studies / Chapters / Scenarios / Saved tabs; reference and keyword search; topic filters; bookmarks with undo.
- **Settings:** theme (auto/light/dark), reading size, export JSON and Markdown, delete all entries, clear scenario progress, honest "reminders not available" note.
- **Quality:** 69 unit tests (Vitest) passing; `tsc -b` and build pass; UX audit with before/after measurements in `docs/UX-AUDIT.md` (Chromium only).
- **Delivery:** GitHub Actions tests, builds and deploys to GitHub Pages on push to `main`.

### 7.2 Confirmed weaknesses (found in the codebase)

| # | Weakness | Evidence | Impact |
| --- | --- | --- | --- |
| W1 | ~~Export exists but there is no import/restore.~~ **Resolved by R1.** | `storage/backup.ts`, Settings → Your data. | — |
| W2 | ~~Storage persistence is never requested.~~ **Resolved by R1.** Browsers may still decline the request. | `platform/persistence.ts`. | Backups remain the real safeguard. |
| W3 | ~~Export omits bookmarks, preferences and scenario progress.~~ **Resolved by R1.** | `wize-backup` v1 holds everything. | — |
| W4 | **No onboarding or first-run explanation.** | No first-visit logic in `src/`. | New users land on a dense page with no framing of purpose, privacy or the daily ritual. |
| W5 | ~~iOS home-screen icon is SVG only.~~ **Resolved by R2.** | `index.html` `apple-touch-icon` and manifest use `favicon.svg`; iOS ignores SVG touch icons. | "Add to Home Screen" on iPhone shows a screenshot instead of an icon; weakens the app-like mobile web experience. |
| W6 | **Single 577 kB JS bundle** (187 kB gzip). | `npm run build` warns about chunk size; the WEB Proverbs JSON and all screens ship in one chunk. | Slower first load on mobile networks. |
| W7 | **Service worker cache name is fixed (`wize-v1`).** | `public/sw.js`. | Stale-while-revalidate means users see the previous version for one load after a deploy. Acceptable now; revisit if releases need to land immediately. |
| W8 | ~~CI runs only on `main`.~~ **Resolved by R3.** No lint step yet. | `package.json` scripts; `deploy.yml` triggers on `main` only. | Feature branches are not checked automatically; style drift is possible. |
| W9 | **No committed end-to-end or accessibility tests.** | Only `*.test.ts` unit tests; the UX audit's journey tests are not in the repo. | UI regressions are caught only by manual review. |
| W10 | **Content coverage is narrow.** | 45 studies, so the daily cycle repeats every 45 days; 25 studies have no scenario. | Long-term users will meet repeats within two months. |

### 7.3 Opportunities inferred from the vision (not yet evidenced by users)

- Continuity features: "On this day" resurfacing of past reflections; revisiting the "Act" commitment the next day.
- Themed learning paths built from existing studies and topics (e.g. "Speech: 7 days").
- A gentle, honest reminder approach on web (e.g. an installable PWA with a calendar invite), until native notifications exist.

### 7.4 Assumptions that need validation

- Target audience and faith framing (see §1).
- £5/month willingness to pay; which features users would value as premium.
- Whether users want cloud sync/accounts, given the current privacy-first, device-only model.
- Real-device Safari/iOS behaviour (keyboard, `beforeunload`, storage eviction) — the audit tested Chromium only.

**There is no user research, analytics or feedback data in the repository.** Do not invent any.

## 8. Differentiation opportunities

Investigate; do not treat as a checklist. Each must pass §15.

| Opportunity | User problem | Why it differentiates | Complexity | Web now? |
| --- | --- | --- | --- | --- |
| **Act → follow-through loop** | Reflections end at good intentions. | Turns the "Act" answer into a next-day check-in ("Did you try it? What happened?"). Few journaling apps close the loop. | Low–medium (domain + UI, no new storage kind needed beyond entry fields) | Yes |
| **On this day / resurfacing** | Past insights are forgotten. | Personal continuity grows the app's value with every entry — a strong retention reason that is not manipulative. | Low | Yes |
| **Learning paths** | Studies feel like a list, not a journey. | Structured, short paths (5–7 days) with a clear outcome, built from existing content. | Medium (mainly editorial) | Yes |
| **Deeper interpretations** | Some meanings stay abstract. | Add "common misreading" and "when this doesn't apply" fields to studies — nuance is the editorial voice. | Medium (editorial) | Yes |
| **Personal themes over time** | Users can't see how their thinking changes. | Topic counts and a yearly review from the user's own entries, computed on-device. No AI needed. | Medium | Yes |
| **Privacy as a feature** | Journaling apps feel risky. | Device-only by default, full export and restore, optional passcode later. Make it visible, not buried. | Low–medium | Yes |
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

### Horizon 1 — Foundation (now)

#### R1. Backup and restore your data — P0 · done (commit "Add backup and restore")
- **Problem:** export cannot be imported (W1); exports omit bookmarks, preferences and scenario progress (W3); persistence is not requested (W2).
- **Rationale:** privacy-first, device-only storage is only trustworthy if users can back up and restore. Prerequisite for device changes and, later, migration into a native app.
- **Expected outcome:** a user exports one complete backup file and restores it in another browser with nothing lost.
- **Acceptance criteria:**
  - Settings offers **Restore from backup** (file picker, `.json`).
  - Accepts the existing journal export (`kind: 'journal-export', version: 1`) and a new full-backup format (journal, bookmarks, preferences, scenario progress) with its own version number.
  - Validates and sanitises every record through the existing store sanitisers; rejects unknown or malformed files with a clear message and changes nothing.
  - Merges by entry ID; on conflict keeps the most recently updated record. Shows a preview ("12 entries, 3 new, 1 updated") and requires confirmation before writing.
  - Never deletes existing data during restore.
  - Calls `navigator.storage.persist()` once after the first saved entry where supported, and shows the result in Settings ("Protected from automatic clearing" / not).
  - Unit tests cover parsing, version handling, validation, merge rules and round-trip export → import.
  - Works at 375px and on desktop, in both themes, keyboard accessible.
- **Dependencies:** none.
- **Risks:** merge bugs could corrupt entries → keep the merge pure in `domain/`, test heavily, and never write before confirmation. Large files → cap size (e.g. 5 MB) with a clear message.
- **Implementation notes:** parsing and merging in `storage/backup.ts` (pure, reuses each store's sanitiser, iOS-reusable); persistence in `platform/persistence.ts`; UI in `components/DataSettings.tsx`. The journal-only JSON export was replaced by the full backup; old journal exports still restore.
- **Delivered:** 14 unit tests; Chromium journey at 375px and 1366px (write → download → clear → restore → re-restore shows "already on this device" → invalid file rejected), no console errors, no horizontal overflow, checked in light and dark.
- **Follow-ups (not started):** a gentle "last backup" date and reminder in Settings; real-device check on iOS Safari (file picker, persistence); two entries can share a day if a backup from another device has an entry for a day already written here (both are kept; Today shows the newest).

#### R2. iOS home-screen icons and install polish — P1 · done (commit "Add branch CI and PNG app icons")
- **Problem:** SVG-only icons (W5).
- **Outcome:** installing from Safari shows a proper Wize icon and themed splash colours.
- **Acceptance:** 180×180 PNG `apple-touch-icon`; 192/512 PNG manifest icons (including `maskable`); `apple-mobile-web-app-title`; Lighthouse "installable" passes; no change to app behaviour.
- **Risks:** low. Generate PNGs from `favicon.svg` with a committed script or commit the PNGs directly.
- **Delivered:** PNGs rendered from the favicon design in the brand font (Newsreader italic) and committed to `public/`. Chromium reports no installability or manifest errors and every icon loads. Not yet checked on a real iPhone.

#### R3. Branch CI and a lint step — P1 · done (commit "Add branch CI and PNG app icons"), lint deferred
- **Problem:** feature branches are not checked (W8).
- **Outcome:** every push and pull request runs typecheck, tests and build.
- **Acceptance:** a `ci.yml` workflow on `push` (all branches) and `pull_request`; deploy stays `main`-only. Add ESLint only if it is cheap to configure and passes cleanly.
- **Risks:** low. Do not weaken the deploy workflow.
- **Delivered:** `.github/workflows/ci.yml` runs typecheck, tests and build on every non-`main` push and on pull requests. ESLint was not added: it needs config and rule decisions, and TypeScript strict mode already catches most issues. Revisit if style drift appears.

#### R4. First-run welcome — P1 · todo
- **Problem:** no onboarding (W4).
- **Outcome:** a new user understands the daily ritual (read → understand → act → reflect), that data stays on the device, and how to back it up — in under a minute, skippable.
- **Acceptance:** shown once (flag in preferences); at most 3 short screens or one panel; skippable; never blocks the daily proverb; accessible; no account required.
- **Dependencies:** R1 (so the welcome can mention backup honestly).

### Horizon 2 — Core product excellence

#### R5. Close the Act loop — P2 · todo
Show yesterday's "Act" answer on Today with a light check-in ("Did you try it?"), stored with that entry. Acceptance: optional, dismissible, never shown if the answer was empty; no guilt wording; tests for date logic.

#### R6. On this day and revisit — P2 · todo
Resurface an entry from the same proverb or same date in earlier cycles. Acceptance: on-device only; only when a past entry exists; one tap to open.

#### R7. Grow and deepen content — P2 · todo
Raise studies from 45 toward 120+ (so the cycle stops repeating within two months) and add scenarios for unlinked studies. Optionally add "common misreading" and "limits" fields. Acceptance: content integrity tests pass; append-only IDs; editorial checklist in §6. *Large editorial effort: do in batches of ~10 with review.*

#### R8. Bundle split — P2 · todo
Load the WEB Proverbs JSON and less-used screens lazily (W6). Acceptance: main chunk < 300 kB, no build warning, offline still works.

#### R9. Committed journey tests — P2 · todo
Add Playwright tests for the audit's core journeys at 375px and 1366px (W9). Acceptance: runs locally and in CI with `--trace off`.

### Horizon 3 — Differentiation

- **R10. Learning paths** built from existing studies and scenarios (P3).
- **R11. Personal themes and yearly review**, computed on-device (P3).
- **R12. Optional passcode lock for the journal** on web (P3; evaluate real protection vs. false sense of security first).

### Horizon 4 — Commercial readiness (blocked on decisions)

- **R13.** Write the premium value proposition and validate it (owner decision).
- **R14.** Decide on accounts and encrypted sync: cost, privacy model, provider.
- **R15.** Privacy policy and terms pages.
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

**Recently completed:** R1 (backup and restore), R2 (PNG app icons), R3 (branch CI).

**Next recommended task: R4 — First-run welcome.**

Why:
- New users land on a dense page with no framing (W4). First impressions decide whether a daily habit starts.
- R1 is done, so the welcome can honestly explain where data lives and how to back it up.
- It is self-contained: one preference flag, one component, no new dependencies.

Then: R5 (close the Act loop) or R8 (bundle split).

**Open blockers and decisions for the owner:**
- Audience and faith framing (§1, §7.4).
- Whether cloud sync/accounts are ever wanted (affects R14 and premium).
- Real-device iOS Safari testing needs a physical device or a cloud device service (not available in cloud sessions).

---

# Part C — Operating mandate

## 13. Autonomous, branch-based workflow

At the start of each development session where this file exists:

1. **Understand the current state.** Run `git status`, read recent `git log`, check open branches, and read Part B. Check whether roadmap items marked `todo` are already done in code.
2. **Assess the product.** Compare the code against §4 principles and the §6 quality bar.
3. **Pick the next improvement.** Use §12 first. If it is done or blocked, use §15 to choose. Critical bugs, data-loss risks, security issues and serious accessibility failures come first.
4. **State the rationale.** One or two lines: what problem, why now.
5. **Check dependencies and risks.** Effort, regression risk, evidence for the change.
6. **Create a feature branch.** Use the branch the session names, if any. Otherwise `feat/<short-description>` or `fix/<short-description>` from an up-to-date `main`.
7. **Implement completely.** A finished, coherent improvement — not a proposal, stub or mock-up.
8. **Validate.** `npm run typecheck`, `npm test`, `npm run build`. Add or update unit tests for new logic. If a browser is available, check 375px and desktop, light and dark.
9. **Review.** Correctness, responsiveness, accessibility, privacy, visual consistency, alignment with this vision.
10. **Fix what the change broke.** Re-run validation.
11. **Update documentation.** Mark roadmap status with the commit, update §7 and §12, and update README if behaviour or architecture changed.
12. **Report.** What changed and why, validation results (pass/fail, honestly), limitations, and the recommended next task.

One excellent, complete improvement per session beats many shallow ones.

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
| User value | Clearly improves a core journey or removes a real risk |
| Vision alignment | Directly serves reflection, application or trust |
| Confidence | Evidence in the code or a confirmed bug, not a guess |
| Effort | Completable and validated in one session |
| Risk | Low regression, privacy and security risk |
| Maintenance | Little ongoing cost; no new dependency |
| Reuse | Logic reusable on a future native app |

Overrides (always first): data loss, security or privacy flaws, broken core journeys, serious accessibility failures.

Valid session outcomes also include: investigating and recording evidence, validating an assumption, removing complexity, or strengthening tests. Do not manufacture work.

## 16. Definition of done

Apply in proportion to the change's size and risk.

- [ ] The stated problem is solved, and the change fits this vision.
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
- Keep the roadmap short: the next 3–5 items in detail, everything else as one line.
- Record new evidence (bugs, measurements, owner decisions) in §7 with its source.
- Operational instructions belong in `CLAUDE.md`; product strategy belongs here. Do not duplicate between them.
