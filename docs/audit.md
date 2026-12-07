# Wize audit (Phase 0)

Date: 2026-12-07 · Commit audited: `8a5cad4` (`main`) · Method: read the source tree, docs and config; ran the test suite, type check and build; drove every route in Chromium (Playwright) at 375×812 and 1366×900, light and dark, with an axe-core accessibility scan on each screen.

## 1. Stack

| Area | Choice |
| --- | --- |
| Language | TypeScript 5.9, `strict` with `noUncheckedIndexedAccess` |
| UI | React 19, function components and hooks; no state library (stores are bound with `useSyncExternalStore`) |
| Routing | React Router 7 data router, `createHashRouter` (hash URLs, so static hosting needs no rewrites); lazy-loaded screens with retry |
| Styling | Tailwind CSS 4 via `@tailwindcss/vite`; design tokens in `src/index.css`; self-hosted variable fonts (Newsreader serif, Instrument Sans) |
| Icons | `lucide-react` |
| Build | Vite 8 (Rolldown); a separate `vendor` chunk |
| Tests | Vitest 5, `node` environment, `src/**/*.test.ts` only |
| Lint | **None.** There is no ESLint or Prettier config. |
| Hosting | GitHub Pages via `.github/workflows/deploy.yml` on push to `main`; `ci.yml` runs typecheck, tests and build on other branches and PRs |
| Backend | **None.** There is no server, no accounts, no analytics and no environment variables. |
| PWA | `manifest.webmanifest` (standalone, maskable icons) plus a hand-written service worker (`public/sw.js`, stale-while-revalidate) |

## 2. Architecture

```
src/
  domain/     Pure TypeScript rules: dates, daily selection, personalisation, session steps,
              journal helpers, search, streak, scenarios, journeys, review, follow-through,
              look-back, tomorrow preview, share text. No React, no browser APIs.
  content/    Editorial data and read-only accessors: STUDIES, SCENARIOS, JOURNEYS, TOPICS,
              LIBRARY_EDITIONS, WEB Proverbs text (JSON), review sources.
  storage/    KeyValueStore abstraction, versioned "documents" with field-level sanitising and
              quarantine of unreadable data, repositories, per-feature stores, backup/restore.
  platform/   Browser adapters: share, download, theme, service worker, storage persistence,
              scroll, lazy-chunk retry.
  app/        services.ts, the composition root. It is the only file that knows about localStorage.
  hooks/      React bindings: useStores, useToday, useReflectionDraft (autosave with retry).
  components/ 31 UI building blocks (DailySession, WisdomInAction, ReflectionJournal, ...).
  screens/    11 routed screens.
```

These layers are respected throughout, which makes a future native port realistic: `domain/` and `content/` could be reused or ported as they are.

## 3. Data model

**Content (bundled, read-only):**
- `ProverbStudy`: `id`, the chapter and verse reference, plus:
  - `meaning` ("In Today's Words")
  - `practice` ("Live It Today")
  - `prompts` (understand, reflect, act)
  - `topics` (12 topic IDs)
  - optional `context` and `judgement`

  It holds **no Scripture text**. The verses are resolved at runtime from the translation JSON.
- `Scenario`: Wisdom in Action. It has:
  - a situation and a question;
  - three options, each with feedback;
  - an editorial `alignedOptionId` (never shown as right or wrong);
  - `wiserPath`, `connection` and `followUp`.
- `Journey`: a themed path of 5 study IDs with step titles.
- `LIBRARY_EDITIONS`: dated library sizes, so the daily rotation stays stable when studies are appended.

**User data (localStorage, one versioned JSON document per key, namespace `wize.`):**

| Document | Contents |
| --- | --- |
| `journal` | `JournalEntry[]`: answers to the three prompts, notes, a snapshot of the verse text and prompts, `dailyDate`, `writtenOn`, timestamps |
| `bookmarks` | saved proverb IDs |
| `preferences` | translation, reading size, theme, `welcomeDismissed`, `focusTopics` (≤3), `dailyTime` |
| `scenarioProgress` | per scenario: selected option, viewed options, completion, `journalPrompted` |

New fields are added through sanitise defaults, without a version bump. Backups (`wize-backup` v1) merge by ID, and the newest `updatedAt` wins.

**Derived, not stored:** streak, session progress, journey progress, review due items, follow-through, tomorrow preview. All of these are computed from the journal and scenario progress.

## 4. Content source and loading

- **Scripture:** World English Bible (public domain), Proverbs only. `scripts/extract-usfm.py` extracts it from eBible.org USFM into `src/content/translations/web-proverbs.json` (88 KB).
- **Commentary:** original Wize writing in `src/content/studies.ts`, `scenarios.ts` and `journeys.ts`, always labelled as interpretation.
- **Loading:** everything is bundled into the JS at build time. There is no network fetch for content, so the app works offline after the first visit.
- **Counts:**
  - **63 studies**: 55 in rotation now, 63 from 2026-12-08 (edition 2).
  - **44 scenarios.**
  - **5 journeys** of 5 steps.
  - **12 topics.**
  - **35** studies have "Where it needs judgement" notes.
  - All **31 chapters** are readable in full.
- **Bundle:**
  - `index` 85.8 kB gzip
  - `vendor` 99.4 kB gzip
  - `useStores` chunk (content) 36.1 kB gzip
  - CSS 9.9 kB gzip
  - fonts ≈ 560 kB across subsets, of which only the needed subsets load

## 5. Current features

- **Today (guided session):**
  - Read → Practise → Reflect → Done, with a step indicator; the step is kept in the URL.
  - **Read:** the proverb card, "In Today's Words", "Where it needs judgement" and Background.
  - **Practise:** "Live It Today", Wisdom in Action (choose 1 of 3, then see feedback for each), and a recall review ("Remember this one?", choose the ending of a proverb reflected on 3–365 days ago).
  - **Reflect:** follow-through on yesterday's Act answer, then three prompts that autosave.
  - **Done:** what you did, a Monday–Sunday rhythm, a journey card and a tomorrow preview.
  - A one-page view; previous days can be revisited.
- **Onboarding:** an intro, then up to 3 focus areas, then a daily time (Quick, Standard or Deep). Both are editable in Settings.
- **Personalised daily proverb:** deterministic, leaning toward the focus areas 2 days in 3, with no repeat within 3 days.
- **Journal:** search, month and proverb filters, edit and delete, a "Looking back" section, Markdown export.
- **Explore:** Studies (search and topic filters), Chapters (all 31), Scenarios, Saved, and Journeys cards.
- **Journeys:** a map with progress derived from the journal; your own words for each step; "What you took from it" when complete.
- **Settings:**
  - daily practice, theme, text size and translation;
  - backup and restore, storage persistence, delete all;
  - clear scenario progress;
  - privacy, a note that reminders are not available, and About.
- **Other:** share (Scripture only, never journal text), dark mode with no flash, offline via the service worker, installable.
- **Habit signals:** a gentle streak count in the header (shown above 1 day), with no "streak lost" messaging and no reminders.

**Not present:**
- XP, levels, a daily goal, a streak freeze or achievements;
- a stats screen;
- mastery tracking or spaced repetition beyond the one recall card;
- lessons as a unit, and exercise types other than "choose a response" and "choose the ending";
- sound;
- paywall or entitlements;
- reminders.

## 6. Test coverage

- **Results:**
  - `npm test`: **317 tests in 23 files, all passing** (2.6 s).
  - `npm run typecheck`: clean.
  - `npm run build`: succeeds.
- **What the tests cover (unit tests, `node` environment):**
  - the domain logic: daily selection and editions, dates, personalisation, session steps, journeys, review, follow-through, look-back, tomorrow, search, scenarios and welcome;
  - storage: sanitising, quarantine and migration defaults;
  - backup: plan, merge and restore;
  - content integrity: ID order, verse references, quotes matching the WEB text, and judgement notes.
- **Gaps:**
  - **No component or integration tests.** There is no jsdom or Testing Library, so React behaviour such as autosave, step navigation and focus management is untested in CI.
  - **No end-to-end tests in CI.** Browser checks so far were ad-hoc Playwright scripts outside the repo.
  - **No automated accessibility check.**
  - **No lint step.**

## 7. Known bugs and UX issues (found while using the app)

### Bugs and failures
1. **Accessibility violation (axe, serious, `listitem`)** on every screen that shows Wisdom in Action: Today › Practise, the one-page view and `/wisdom/:id`.
   - **Cause:** in `WisdomInAction.tsx`, the options are `<li>` elements inside a `<ul role="group">`. The ARIA role removes the list semantics, so each `<li>` has no list parent.
   - **Fix:** move `role="group"` to a wrapper, or drop the `<ul>`/`<li>`.

   No other axe violations were found on the 16 routes scanned. There were no console errors, and no horizontal overflow at 375px or 1366px.
2. **The service worker never versions its cache** (`wize-v1` is constant). Updates arrive through stale-while-revalidate, so a user sees a new release only on the *second* load after a deploy. Old hashed assets accumulate in the cache forever.

### UX issues (against a Duolingo-class bar)
3. **Learning is mostly reading.**
   - The Read step alone is long on a phone: about 1,500px for the meaning, the judgement note and the background.
   - Only two interactive exercise types exist.
   - There is no short "lesson" with a clear number of steps and instant feedback.
4. **No sense of progress:**
   - no XP, level, mastery per proverb, path or stats;
   - the only numbers anywhere are the header streak and a journey's step count;
   - a user cannot answer "how am I doing?" or "what have I learned?".
5. **Weak habit loop:**
   - there is no daily goal and no reminders;
   - after a missed day the app behaves exactly as if nothing happened (no welcome back, no catch-up);
   - the streak is barely visible: an icon and a number, shown only from day 2.
6. **Explore › Studies is one long list of 63 cards** (about 5,200px on desktop) with no structure beyond topic chips. Journeys are visually secondary.
7. **Motion is minimal:** one `rise` keyframe on entry, and colour transitions. Steps and screens swap instantly. Finishing the day has no celebration moment. There is no sound.
8. **Onboarding asks nothing about the user's level or goal**, and there is no adaptive difficulty.
9. **Tablet layout** is the phone layout centred, with a maximum width of 44rem. It is not wrong, but it isn't designed for the larger screen.
10. **No loading skeletons.** Lazy screens show a thin progress bar. The first paint of a cold deep link is a blank cream page (by design, but it is a missed opportunity for a branded splash).
11. **Font scaling:** a "Large" reading size exists. The fixed pixel sizes in places (`text-[0.7rem]` eyebrows, `text-[1.02rem]`) don't all scale with the browser's text-size setting. This needs a pass at 200% zoom.
12. **The welcome panel and the step content compete on first run:** the welcome card pushes the proverb below the fold on a phone.

### Constraints found that shape the plan
- **No backend**, by design (vision.md §4 privacy principle). Several requested features need one:
  - **Web push:** a VAPID-signing push server.
  - **Email reminders:** an email provider plus collected addresses.
  - **Real Stripe payments:** Checkout sessions, webhooks and server-verified entitlements.
  - **Restore purchases across devices:** an account or licence key.
- **`vision.md` currently says "There is no roadmap"** (§10, §17). This programme adds `docs/roadmap.md` at the owner's request, so `vision.md` needs a matching note (proposed in the roadmap).
- **`vision.md` §4 principle 6 and §5.1 reject** "streak lost" messaging, "meaningless points" and leaderboards. The roadmap adapts XP, streaks and achievements to fit, and flags each choice.
- **Content foundation:** the app covers the **Book of Proverbs only** (§1: "do not change the content foundation without an explicit decision"). "Cultures of origin" is therefore adapted to the book's own origins. These include the collections of Solomon, Agur, Lemuel and Hezekiah's men, and the ancient Near Eastern background, such as the parallels with the Egyptian *Instruction of Amenemope*. Proverbs from other cultures are left out.
