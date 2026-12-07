# Wize

**One proverb a day, explained in today's words, with space to reflect.**

Wize is a calm, private reading-and-journaling app built around the Book of Proverbs. Each day it presents a proverb from the public-domain World English Bible, explains it in plain modern English ("In Today's Words"), suggests one concrete action ("Live It Today"), and guides you through three reflection questions (Understand → Reflect → Act) that autosave to your device.

It is a static React app: no backend, no accounts, no analytics, no environment variables.

## Features

- **Today**: a short guided session (**Read → Practise → Reflect → Done**) built around a deterministic daily proverb: its meaning, a practice, Wisdom in Action, tailored reflection prompts and an autosaving journal. The Done screen shows what you did, a gentle Monday–Sunday rhythm (no streak to lose) and what tomorrow brings: the theme of tomorrow's proverb (not the proverb itself) and, if you wrote an Act answer, that tomorrow's Reflect step will look back at it (see Follow-through below). Your place is kept in the URL, and **Show today as one page** gives the full study on one page. Step back through previous days to revisit their proverbs and entries.
- **Follow-through on your plans**: when you reach Reflect, Today brings back your most recent **Act** answer from the last three days ("Your plan from yesterday") and asks, without judging, how it went. **Note how it went** starts today's notes with a follow-up line (added after anything already there, never replacing it); the card can be hidden for the visit. It is worked out from the journal on the device, so nothing new is stored. It appears in the guided session only, not the one-page view.
- **First-run welcome and personalisation**: a new visitor sees one short, skippable panel on Today explaining the daily ritual (read → try → reflect) and that reflections stay on the device. Three optional choices follow: up to three **focus areas** (from the study topics), a **daily time** (Quick, Standard or Deep) and a **daily goal** (Gentle 10 XP, Steady 20 XP or Full 30 XP, suggested from the daily time). All stay editable in Settings → Your daily practice. The panel appears below the date, never in front of the proverb, and closes for good when finished, skipped or closed. Anyone who has already reflected, saved a proverb or explored a scenario never sees it; restoring an older backup never brings it back.
- **Daily time**: Quick trims Reflect to one question (the rest a tap away, and anything already written always shows); Deep opens the Background and links the whole chapter from the Done screen. The one-page view always shows everything.
- **Wisdom in Action**: a short interactive scenario on the Today screen. Read a realistic situation, choose one of three plausible responses, then see how it might play out, compare the alternatives, read the linked Scripture and an explanation of the connection, and optionally take a follow-up question into your journal. There are 20 curated scenarios; progress is saved and can be revisited from Explore.
- **Journal**: every reflection, newest first, with search, month/proverb filters, editing and deletion (with confirmation).
- **Explore**: four sections behind a sticky segmented control, each one tap away. **Studies** has search by reference (`3:5`, `prov 16`) or keyword, plus topic filters. **Chapters** is a grid of all 31 chapters, each readable in full. **Scenarios** lists all Wisdom in Action scenarios. **Saved** holds bookmarks. The section, search and filter live in the URL, so Back returns you to exactly where you were.
- **Share**: Web Share API with clipboard fallback. Shares the Scripture text, plus the explanation if you choose. It never includes journal text.
- **Habit system (XP, levels, daily goal, streak, welcome back)**: a ring in the header fills with today's XP toward the daily goal and opens a small panel (today's progress as a labelled progress bar, the streak, streak freezes held and the level). XP comes only from real practice: 5 per reflection question answered (5 for notes alone), 2 per exercise answered (1 if missed, 2 for judgement items; at most 40 a day from exercises, so repeating items can't pile up XP) and 5 per Wisdom in Action scenario completed; never for speed. Twelve calm level names run from Newcomer to Lifelong learner, then levels keep counting every 800 XP. Any day with XP is a practice day; the streak counts practice days in a row, today never breaks it, and every 7 practice days earn a streak freeze (at most 1 held, or 3 for premium later) that is used automatically when it covers every missed day. After a missed day Today opens with "Welcome back" and a short catch-up (today's proverb and up to three proverbs due for review), once a day, never saying a streak was lost.
- **Reminders** (Settings › Reminders): choose a time (08:00 by default) and use either or both of two kinds of reminder. A **daily notification** is shown at that time while Wize is open in a tab or installed and running, waits while you are using Wize (on screen and focused) and stays quiet if you have already practised that day; it names your daily goal and never mentions the streak. Browsers can't show it while Wize is closed, and the screen says so. **Add to calendar** downloads a small `.ics` file with an event that repeats every day at that time, which works with Wize closed. Notification permission is never asked for on load: only when you turn notifications on in Settings, or choose "Remind me daily" in the one-time offer on the Done screen after you finish a day. If notifications are blocked or unsupported, Settings explains calmly and offers the calendar instead. Neither includes anything from your journal.
- **Learning record**: Wize keeps a private record of what you have practised and how well it has stuck (see Architecture). Settings › Your data shows how many proverbs it holds and can clear it on its own, without touching the journal. Anything you reflected on or practised before the record existed is carried into it on first load.
- **Backup & restore**: download one backup file (journal, learning progress, saved proverbs, Wisdom in Action progress and settings) and restore it in any browser. Restoring shows a preview, merges by ID (the most recently edited copy wins) and never deletes anything. Older journal-only JSON exports can also be restored. The journal can also be exported as Markdown to read or print.
- **Storage protection**: after the first reflection, Wize asks the browser to keep its data (`navigator.storage.persist()`). Settings shows the result and can ask again.
- **Dark mode**: Automatic (follows the device's light/dark setting, the default), Light or Dark, chosen in Settings. A saved choice is applied before first paint, so there's no flash.
- **Offline and updates**: all content is bundled, and a service worker caches the app after the first visit. Each build has its own cache (named after a build id, filled with the built files) and old caches are deleted. When a new version has downloaded, the app says "A new version of Wize is ready" with a Refresh button; nothing reloads by itself.
- Accessible: semantic HTML, keyboard navigation, visible focus, labelled icon buttons, reduced-motion support, mobile-first layout.

## Local development

Requires Node 20+ (CI uses 22).

```bash
npm install
npm run dev        # http://localhost:5173
npm run lint       # ESLint (typescript-eslint, react-hooks)
npm run typecheck  # tsc -b
npm test           # unit tests (node) and component tests (jsdom, Testing Library)
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
npm run e2e        # Playwright end-to-end and axe accessibility tests (builds first)
```

Tests:

- **Unit** (`src/**/*.test.ts`, `build/**/*.test.ts`) run in Node.
- **Component** (`src/**/*.test.tsx`) run in jsdom with Testing Library and jest-dom matchers; `src/test/setup.ts` stubs `matchMedia` and scrolling.
- **End-to-end** (`e2e/`) run in Chromium against `vite preview`: every route at 375px and 1366px in light and dark (no console errors, no sideways scroll, no serious or critical axe WCAG 2 A/AA violations), a first-day journey, offline use and the update notice. Locally, set `PW_CHROMIUM_PATH` to an installed Chromium (for example `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run e2e`); otherwise run `npx playwright install chromium` once.

## Deploying to GitHub Pages

The workflow in `.github/workflows/deploy.yml` tests, builds and deploys on every push to `main`. `.github/workflows/ci.yml` runs lint, typecheck, unit and component tests, build and the end-to-end suite on every other branch and on pull requests; the deploy workflow runs the same checks before publishing.

One-time setup: in the repository go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**. Then push to `main` (or run the workflow manually). The site will be at `https://<user>.github.io/<repo>/`.

How static hosting is handled:

- `vite.config.ts` uses a **relative base (`./`)**, so the same build works under a project sub-path, at a domain root, or inside a native WebView. Set `BASE_PATH=/something/` at build time if you need an absolute base.
- Routing uses **hash URLs** (`/#/journal`), so deep links and refreshes work without server rewrites or a `404.html` trick. It uses React Router's data router (`createHashRouter`) with `ScrollRestoration`: new screens open at the top and Back/Forward restores the previous scroll position.

## Architecture

```
src/
  domain/        Pure TypeScript: types, dates, daily selection, search, journal, learning record and scheduling, streak, share text
  content/       Curated studies, topics, translation registry + WEB Proverbs text (JSON)
  storage/       Key–value abstraction, versioned documents, journal/bookmark/preference/learning stores, backup
  platform/      Browser adapters: share, download, reminders (notifications), service worker (sw.js template + registration and updates)
  app/           Composition root (wires storage to the stores)
  hooks/         React bindings (useSyncExternalStore over the stores, autosave draft)
  components/    UI building blocks
  screens/       Routed pages
build/           Vite plugin that writes sw.js with the build id and precache list
e2e/             Playwright end-to-end tests
scripts/         extract-usfm.py: regenerates the Scripture JSON from eBible.org USFM
```

Key decisions:

- **Content is separate from presentation and from Scripture.** `studies.ts` holds only references plus original commentary. Verse text is looked up from the translation file at runtime, so the wording is always verbatim from the source, and adding a translation means adding one JSON file plus a registry entry.
- **Daily selection** (`domain/daily.ts`) maps the local calendar date to a day number, groups days into cycles the length of the library, and shuffles each cycle with a seeded PRNG. The same date always gives the same proverb, every study appears once per cycle, and no proverb repeats on consecutive days. Once you write an entry for a date, that entry pins the proverb, so history survives library changes. With focus areas chosen, `domain/personalise.ts` draws two days in three from studies in those areas and the third from the whole library, replaying the previous three weeks so the result is still deterministic and no proverb repeats within three days.
- **Storage** goes through a tiny `KeyValueStore` interface (`storage/kv.ts`). Each document is stored as `{ version, data }`, migrated forward on read and sanitised field by field. Unreadable data is copied to a `*.unreadable-<timestamp>` key and the app carries on with defaults instead of crashing. Only `app/services.ts` knows that localStorage is in use.
- **Wisdom in Action** content lives in `content/scenarios.ts`, linked to studies by ID; Scripture is always resolved from the study library. `domain/scenarios.ts` picks the day's scenario: one linked to the day's proverb if available, otherwise one from the wider library (labelled as such), never the same scenario two days running. Options are shown in a fixed order per scenario that varies across the library, so the most considered response isn't always in the same place. Progress is a separate versioned document (`wize.scenarios`), so no migration of existing data was needed. "Reflect in your journal" starts the existing journal's *Reflect* answer with the follow-up question, only if that answer is empty.
- **Theming**: every colour is a design token in `src/index.css`. Dark mode redefines those tokens under `prefers-color-scheme: dark` (Automatic) or `[data-theme]` (explicit choice), so components need no dark-specific classes. `platform/theme.ts` applies the preference and updates the browser's theme colour.
- **Habit system** (`domain/habit.ts`, stored by `storage/habitStore.ts` as the versioned document `wize.habit`). Almost everything is derived:
  - **XP per day** is worked out from the learning record's attempts (`dateKey`, capped at `EXERCISE_XP_PER_DAY` = 40) and completed Wisdom in Action scenarios (`completedOn`), so anything that records attempts through `learningStore.record` (lessons, reviews) counts with no extra wiring. `xpForAttempts(attempts)` gives a lesson's XP for a lesson-complete screen. Reflections are credited once per entry (`creditReflections`): in full on `writtenOn` the first time, and any later increase on the day of the edit (`updatedAt`), never more than the entry's own maximum, so editing can't farm XP or fill in an old day.
  - **Stored** is only what can't be derived: each day's exercise and scenario XP as the highest value seen (so trimming old attempts or clearing learning progress never takes XP or a streak day away), reflection XP per day and per entry (`reflectionXp`, `entryXp`; deleted entries keep what they earned), `frozenDays` (days a freeze covered), `settledThrough` (days up to here are final, so a later change to the freeze limit never rewrites the past) and `welcomeBackSeenOn`. `useHabitSync` in the app shell writes it only when something changed.
  - **Streak**: `computeStreak(practiceDays, ledger, today, maxFreezes)` walks forward from the first practice day. Freezes are earned every 7 practice days, capped at `maxFreezes`; a gap is covered only if the freezes held cover all of it (otherwise they are kept and the run starts again). Freezes are stored as soon as the app is opened on a gap day; if that gap then grows too long to cover, they are given back. Stored frozen days are otherwise always honoured. The free/premium limit lives only in `maxStreakFreezes(premium)`. Existing users' history is replayed on first load, so their streak is never shorter than the old reflection-only streak (`domain/streak.ts`).
  - **Daily goal** is a preference (`dailyGoal`), added without a version bump; until chosen it follows `dailyTime`.
  - **Welcome back** (`welcomeBackFor`) shows when there was practice before, none yet today, and at least one whole missed day since; decided once when Today opens.
- **Reminders** (`domain/reminders.ts`, `platform/reminders.ts`, `hooks/useReminders.ts`). The choice (`reminders: { enabled, time }`) and whether the Done-screen offer was answered (`reminderOfferClosed`) are preferences, added without a version bump (older documents load as off at 08:00). Backups carry them; a file from before reminders keeps the device's choice, and the offer flag, like the welcome flag, never reopens or counts as a change.
  - **Scheduling** is pure: `shouldRemind` (on, allowed, the time has come but not more than `REMINDER_GRACE_MINUTES` ago, no practice today, not already shown today) and `msUntilNextCheck` (until the next reminder, at most 15 minutes). `useReminderScheduler`, mounted in the app shell, checks on a timer and whenever the page's visibility changes. It never shows a reminder while Wize is on screen and focused (`isAppInUse`), without claiming the day, so it can still come once the person leaves; it re-reads the permission just before claiming.
  - **One reminder a day across tabs**: every open tab runs the scheduler, so each first claims the day in the device-only `wize.reminderLog` document (`reminderLogStore.claim`, which re-reads storage before writing) and only the tab that wins shows it. If showing fails, the claim is released (back to the previous day, unless another tab wrote since). `wize.reminderLog` is kept in step across tabs but never triggers the "saved data couldn't be read" warning. The notification also carries a per-day `tag`, so the system replaces rather than stacks a duplicate.
  - **Showing it** goes through the service worker's `registration.showNotification` when one is active (tapping it focuses a Wize window within the worker's scope and takes it to Today, or opens one, via `notificationclick` in `sw.js`), otherwise a page `Notification`.
  - **The calendar file** (`buildReminderCalendar`) is RFC 5545 with CRLF line endings, lines folded at 75 octets, escaped text, a `UID` made from the app's host and path (`calendarUid`: stable for one address, so a calendar that supports it updates rather than duplicates the event), a floating local `DTSTART` at the chosen time, `RRULE:FREQ=DAILY`, a display alarm and the app's own URL, worked out at runtime from `location`. It holds no personal data.
  - **Not possible without a server** (deferred): web push and email reminders that arrive while Wize is closed.
- **Learning record** (`domain/learning.ts`, stored by `storage/learningStore.ts` as the versioned document `wize.learning`) is the base for lessons, review, XP and stats. It has two parts:
  - **Attempts**: one per exercise answered (`id`, `proverbId`, `kind` such as `meaning`, `complete` or `recall`, `correct` as true, false or null for judgement items that are never right or wrong, `answeredAt`, local `dateKey`, optional `lessonId`). Only the newest 2,000 are kept (`MAX_ATTEMPTS`, about seven weeks at a heavy 40 a day, roughly 300 KB); mastery already holds their effect.
  - **Mastery** per proverb: a Leitner box from 0 (new) to 6, a `due` day, `lastPractisedOn`, correct and missed counts and `updatedAt`. `applyResult` is the scheduler: a correct answer on a new or due proverb moves it up a box and schedules it 1, 3, 7, 14, 30 or 60 days later (the top box repeats after 120); a correct answer before it is due (a second exercise the same day, or practice ahead of time) changes no box, so spacing can't be skipped; a miss sends it to box 1, due tomorrow; `null` records practice only. `isDue`, `isFading` (past due), `masteryLevel` (0–5: New, Learning, Familiar, Growing, Strong, Mastered) and `dueItems` (most overdue first, then lowest box) read it. Dates use the calendar-day helpers, so daylight-saving changes never shift a due date.
  - **Recording** an answer (`learningStore.record`) appends the attempt and updates mastery in one write. Each write (record, clear, seed) first re-reads the stored document if another tab changed it (`Repository.sync`), so tabs never undo each other's answers or clears.
  - **A record from a newer version** of Wize (a stale tab, or after downgrading) is never written over: it reads as `newer`, nothing is seeded, recording and clearing refuse, and Settings asks for a reload. Corrupt data is set aside as a `*.unreadable-*` copy and seeded again.
  - **Migration**: when the record has never been seeded, `app/services.ts` seeds it from the journal and Wisdom in Action, once (a `seed` marker in the document records it, and survives clearing progress). Each proverb with a non-empty entry or a completed scenario starts in box 1, due on the next day the old recall review would have brought it back (never already overdue), with at most five due on any one day so a long history doesn't arrive all at once. States for proverbs no longer in the library are kept.
- **Backups** (`storage/backup.ts`) are a versioned `wize-backup` JSON document. The format grows only by optional fields so older installs can still read new files: the learning record is an optional `learning` field (without the device's seed marker) and the habit record an optional `habit` field (without the welcome-back day) in a version 1 file, which older versions of Wize restore without them. Habit records merge by the higher XP per day and per entry, the union of covered days and the later settled day (so an older backup never reopens decided days); a file from before the daily goal keeps the device's goal. Files without it, and older journal-only exports, still restore here, and the entries and scenarios they bring in are seeded into the learning record. On restore, mastery is merged per proverb (the more recently updated copy wins, a state built from real answers beats a seeded one unless it is still in box 0, and the winner's counts are kept whole rather than added) and attempts are a union by id. The merge is planned again from freshly read data when the restore is confirmed, so nothing written while the preview was open is lost. Parsing reuses each store's sanitiser, merging is a pure function, and applying a restore is all-or-nothing: if any write fails, earlier writes are rolled back. The same file is the planned path for moving data into a native app.
- **Exercise content** (for lessons): every study also has a `gist`, one plain line (at most 100 characters) that captures its meaning without quoting the verse, and a `keyword`, one meaning-carrying word that appears exactly once in its WEB text, with three curated distractors that do not appear in the verse and would change its meaning. `content/confusableGists.ts` lists studies whose gists are too close to use as wrong answers for each other (`confusableWith(id)`). `content/origins.ts` describes the eight sections of the book (Proverbs 1–9, 10:1–22:16, 22:17–24:22, 24:23–34, 25–29, 30, 31:1–9 and 31:10–31), each with a short careful summary and one multiple-choice question; `originFor(chapter, verse)` finds a verse's section (the pure lookup is in `domain/origins.ts`). Content tests check that gists are distinct, keywords and distractors are valid against the verse text, the sections cover every verse exactly once, and anything quoted is verbatim WEB text.
- **Journal entries** store `proverbId`, the reference, and a snapshot of the Scripture text and prompts, so old entries stay meaningful if content changes.

## Usability

See [`docs/UX-AUDIT.md`](docs/UX-AUDIT.md) for the latest usability audit: findings by priority, what was changed, and before/after measurements.

## Data persistence & limitations

- Journal entries, learning progress, XP and streak history, bookmarks and preferences live in **this browser's localStorage on this device only**. They are **not encrypted, not automatically backed up and not synced**. Clearing site data or using private browsing means losing them. Use **Settings → Download backup** regularly, and **Restore from backup** to move to another browser or device.
- Browsers cap localStorage at roughly 5 MB per site. That is years of text entries, but if a write fails the save indicator says so instead of failing silently.
- **Reminders work only while Wize is open or installed and running.** A static site with no server can't send notifications while it is closed, so the calendar file is offered as the reliable alternative. Web push and email reminders would need a server and are deferred. The Settings page says this plainly.
- The library covers **45 guided studies**, not every proverb. All 31 chapters can be read in full, but only curated verses have explanations and prompts. The UI never presents the studies as the complete book.
- Wisdom in Action has 20 scenarios for 20 of the 45 studies. On other days a scenario from the wider library is shown and clearly labelled with its own proverb. Scenario progress, like the journal, is stored only on this device and is included in backups.
- Only one translation (WEB) ships today. The preference and registry are ready for more.

## Scripture licensing

Scripture text is the **World English Bible (WEB)**, which is in the **public domain**. It was extracted unchanged from the eBible.org USFM edition (`scripts/extract-usfm.py`; Strong's numbers and footnotes removed). The only condition its publishers ask is that the name "World English Bible" be reserved for faithful copies, which this is. The WEB renders God's personal name as "Yahweh" (many translations use "the LORD"), and the app explains this. Before adding any other translation, confirm its licence permits redistribution on a public website. Most modern translations (NIV, ESV, NLT, etc.) do not without permission.

The explanations, practices, prompts and context notes are original Wize writing and are labelled in the app as interpretation, not Scripture.

## Future iOS migration (Capacitor)

The codebase was shaped so it can be wrapped rather than rewritten:

1. `npm i @capacitor/core @capacitor/cli @capacitor/ios && npx cap init Wize com.example.wize --web-dir dist`
2. `npm run build && npx cap add ios && npx cap open ios`

The relative base and hash routing already work inside a WKWebView. Then swap the adapters rather than the app:

| Concern | Today (web) | Native replacement |
| --- | --- | --- |
| Storage | `createWebStorageStore` in `app/services.ts` | Capacitor Preferences / SQLite behind the same `KeyValueStore`, or a sync service (iCloud/accounts) |
| Sharing | `platform/share.ts` (Web Share/clipboard) | `@capacitor/share` |
| Backup & export | `platform/download.ts`, `File.text()` | `@capacitor/filesystem` + share sheet |
| Reminders | `platform/reminders.ts` (Notification API while open, `.ics` download) | `@capacitor/local-notifications`, reusing `domain/reminders.ts` |
| Privacy lock | n/a | Face ID via a biometric plugin before showing the journal |
| Widget | n/a | WidgetKit extension reusing `domain/daily.ts` logic and the content JSON |

`domain/` and `content/` have no React or browser dependencies, so they can be reused as they are (including by a future widget or server).
