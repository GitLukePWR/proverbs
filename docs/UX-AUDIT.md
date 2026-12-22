# Wize usability audit

Audit of the full app (Today, Wisdom in Action, Journal, Explore, chapters, proverb pages, bookmarks, Settings, sharing and export). Findings come from code review plus a scripted probe and journey tests run in Chromium at 375×740 (phone), 820×1180 (tablet) and 1366×900 (desktop), in light and dark themes.

## Baseline measurements (before)

| Check | Result |
| --- | --- |
| Explore page height at 375px | 9,271px: search, studies, verse matches, chapters and scenarios stacked on one page |
| Scroll position after Back | Lost: the app scrolled to the top on every route change |
| Back on a directly opened proverb page | Left Wize (went to the previous website) |
| Controls under 44px | 9–16 per screen (40px icon buttons, 30–34px chips, 15–20px text links) |
| `h1` count on Today and past days | 2 |
| Light-theme helper text contrast | 3.3:1 (fails WCAG AA's 4.5:1) |
| Console errors / failed requests | None |

## Findings and fixes

### P0: critical

| # | Issue | Fix |
| --- | --- | --- |
| 1 | **Back could exit the app.** It called `history.back()` when the history length was over 1, even if the previous entry was another site. | A shared `BackLink` returns to the previous in-app screen, or to a sensible fallback (e.g. Explore → Chapters) when the page was opened directly. |
| 2 | **Small helper text failed contrast** in light mode (3.3:1), and sage labels on sage panels measured 4.35:1. | `faint` and `sage-deep` tokens darkened. They now measure ≥4.5:1 on every light surface; dark mode already passed. |
| 3 | **A failed save could be lost silently on leaving.** If storage was full, the draft stayed on screen, but closing the tab gave no warning and nothing retried. | Autosave now retries every 5s while failing, the status says so plainly, and the browser warns before the tab closes while text is unsaved. The save function is also stable, so flush-on-leave listeners aren't re-attached on every parent render. |

### P1: high impact

| # | Issue | Fix |
| --- | --- | --- |
| 4 | **Explore was one ~9,300px page**, with chapters and Wisdom in Action buried at the bottom. | Explore has a sticky segmented control (**Studies · Chapters · Scenarios · Saved**). Each section is one tap away and the active tab is clear. The tab, search and topic are kept in the URL. |
| 5 | **Scroll position lost on Back** (results, chapters, Today). | Moved to React Router's data router with `ScrollRestoration`: new screens open at the top and Back/Forward restores where you were. Search and filter changes update the URL in place with no scroll jump. |
| 6 | **Saved was a separate page** reached only from a small button. | Saved is a tab in Explore. `/saved` still works and redirects there. Bookmark toasts offer **View saved**, and removals offer **Undo**. |
| 7 | **Wisdom in Action had no browsing entry point**, and links into it landed halfway down a long study page. | New **Scenarios** tab, plus a focused scenario screen (`/wisdom/:id`) with Back, progress, and a "Next scenario" suggestion. |
| 8 | **Today was a long document with no way to jump ahead.** | Shortcuts under the date (**Wisdom in Action ↓**, **Reflect ↓**) jump to each section and show a ✓ when done. The day arrows moved onto the label row, so the proverb sits higher on screen. |
| 9 | **Touch targets under 44px** across the app. | Icon buttons, chips, buttons, back links, disclosure rows and text actions all meet 44×44px. Highlighted verses in the chapter reader are now fully tappable, replacing a 15px "Open study" link. |
| 10 | **Chapter reader:** "Back" always went to the top of Explore, and moving between chapters stacked up history. | Back returns to the Chapters tab, a chapter picker was added, and previous/next replace the history entry so Back leaves the reader in one step. |
| 11 | **Journal filters reset** after opening an entry. | Month and proverb filters are kept in the URL. The search words stay in memory for the session only: they could reveal private content, so they never enter the URL or browser history. |
| 12 | **Scenario instructions appeared after the options.** | A one-line explanation of what choosing does now sits above the options. |

### P2: refinement

| # | Issue | Fix |
| --- | --- | --- |
| 13 | Two `h1`s on Today. | The proverb card is an `h2` on Today and an `h1` on proverb pages. Every screen now has exactly one `h1`. |
| 14 | Share menu had no arrow-key navigation, and Escape lost focus. | Arrow keys, Home and End move through the menu, Tab closes it, and Escape returns focus to the Share button. |
| 15 | Inconsistent back controls ("← Explore", "← Journal", "Back"). | One `BackLink` pattern everywhere. |
| 16 | Settings icon had no active state. | Highlighted while on Settings. |
| 17 | Search fields had no clear button; the native one varied by browser. | Shared `SearchField` with a 44px **Clear search** button. |
| 18 | Daily scenario selection recomputed on every render. | Cached per date and proverb. |

## Results (after)

| Check | Result |
| --- | --- |
| Explore → Chapters page height at 375px | 960px (Scenarios 2,182px; a single scenario 1,272px) |
| Scroll restored after Back | Yes: chapter 1,743→1,743px, search results restored |
| Back on a directly opened page | Stays in Wize |
| Controls under 44px | 0 (one select renders at 43px) |
| `h1` per screen | 1 |
| Horizontal overflow at 375px | None on any screen |
| Journeys A–E (32 checks × mobile and desktop) | All pass |

## Known limitations

- The Studies tab lists all 45 studies, so it is still long when unfiltered. It is one list, not a stack of unrelated sections, and search and topic chips narrow it immediately.
- Journal search words are remembered for the current session only and reset when the app is reloaded (by design, for privacy).
- Testing was in Chromium. Safari/iOS-specific behaviour (e.g. the on-screen keyboard and `beforeunload` support) still needs checking on a real device.

---

## S13 polish pass: every screen and state (2026-12-08)

Every route below was opened at 375×812 (phone), 768×1024 (tablet) and 1366×900 (desktop), in light and dark, in each state it can be in, and scanned with axe (WCAG 2 A and AA). `e2e/routes.spec.ts` repeats the whole table on every CI run (43 routes and states × 3 widths × 2 themes = 258 checks): one `h1`, no sideways scrolling, no console errors and no serious or critical axe findings. `e2e/text-scaling.spec.ts` repeats 24 screens at a 32px default text size (phone, tablet, desktop), at 200% zoom and at 320 CSS px.

**Loading** is the same everywhere: Today is in the main bundle and never waits. Every other screen is loaded on demand; a cold deep link shows the branded splash, and an in-app visit to a screen that takes more than 300 ms (slow network, not yet cached) shows a skeleton in that screen's shape, with a status for screen readers. **Errors** are the same everywhere too: a screen that fails to load or render shows "This page couldn't load" or "Something went wrong" inside the shell, with Reload and Go to today, and never touches saved data.

| Route | Empty / first visit | Filled | Not found or error | Wide screen | Fixed in S13 |
| --- | --- | --- | --- | --- | --- |
| Today, Read (`/`) | Welcome invite above the proverb | Day heading, steps, proverb, meaning | — | Proverb beside the session | Two-column layout |
| Today, Practise | Lesson card, Live it today, review card | Lesson done, its takeaway | Save failures toast and the lesson carries on | Proverb beside the session | Session nav wraps at large text |
| Today, lesson open | n/a | Exercise, feedback sheet, finish | As above | One column (the proverb would give answers away) | Long answer words break at large text |
| Today, Reflect | Empty journal with prompts | Saved answers, save status | Save failure retries and warns before leaving | Proverb stays in view while writing | — |
| Today, Done | "One step to go" | Done panel, week, journey, tomorrow, reminder offer | — | Proverb beside the panel | Week dots wrap at large text |
| Today, welcome back | n/a | Catch-up panel with review | — | As Today | — |
| Today, one page (`?view=full`) | As Read | Whole study | — | One column | — |
| Learn (`/learn`) | 0 of 108 practised, Up next | Unit progress, mastery | Locked units explain why and link to Premium | Unit list beside the path (already) | Unit titles wrap instead of truncating |
| Learn lesson | n/a | Lesson player | An unknown or locked lesson is not opened; the path explains why | One column | Added an `h1` (it had none) |
| Journal (`/journal`) | "Nothing written yet" with a way in | List, search, filters, Looking back | Filters matching nothing say so | List and entry side by side | Split view; empty state no longer stretches |
| Journal entry (`/journal/:id`) | n/a | Proverb, meaning, editable reflection, delete | "Entry not found" | Opens beside the list | Not-found now has an `h1` |
| Explore › Studies | A search with no study match says so and points to verse matches | Journeys, review card, studies | — | Two-column studies | Tabs wrap instead of truncating; journey cards fit narrow screens |
| Explore › Chapters | n/a | 31 chapters | — | 11 per row | Grid reflows at large text |
| Explore › Scenarios | n/a | Scenario list | — | — | — |
| Explore › Saved | "No saved proverbs yet" | Saved studies, undo | — | — | — |
| Chapter (`/explore/chapter/:n`) | n/a | Verses, study markers | An unknown chapter returns to the chapter list | — | Chapter controls wrap |
| Proverb (`/proverb/:id`) | n/a | Study, mastery, reflection, history | "Proverb not found" | "Read alongside" in a side column | Related proverbs; card actions wrap |
| Scenario (`/wisdom/:id`) | n/a | Scenario and choices | "Scenario not found" | — | Not-found now has an `h1` |
| Journey (`/journey/:id`) | Not started | Steps and progress | "Journey not found" | — | — |
| Review (`/review`) | "Nothing due", with a way to today’s lesson | Due count, mastery levels, your proverbs | Free limit reached explains when more come; start errors say what to do | — | Clearer start-error copy; mastery labels wrap |
| Profile (`/profile`, full page) | Warm first-steps line, first achievement, empty ring, "Any practice starts a streak" | Character, reflecting since, focus areas, latest plan, counts, journey, next achievement, today's goal, one progress row, Premium status | — | Centred column (42rem) | Added 2026-12-08 |
| Progress (`/progress`, full page) | "Your progress starts here" | Summary, week, achievements, stats or locked stats | — | Summary and week side by side, charts in a grid | Grid layout; week strip reflows |
| Progress › Achievements | All to reach | Reached first | — | Three per row | — |
| Premium (`/premium`) | Plans, what stays free | Premium active | Purchase failure explains and keeps the plan | — | — |
| Settings (`/settings`, full page) | Defaults | Every section, backup, export | Restore errors explain; storage errors toast | — | Option rows and reminder time wrap |
| Onboarding (`/welcome`, `/level`) | Step 1 | Each step, placement | — | — | — |
| Not found (`*`) | "This page doesn't exist" | — | — | Contained width | — |

### Text size (audit issue 11)

Every text size is now a named token in `src/index.css` (`text-micro` to `text-display-lg`, all in rem) instead of 36 one-off values. Tested at a 32px default text size, at 200% zoom (683 CSS px) and at 320 CSS px: nothing scrolls sideways and no text is cut off. Truncated labels (tabs, chart labels, unit titles, topic lists, a journey step's title) now wrap. Previews that show the start of a longer text with the full text one tap away (journey summaries, study excerpts, related proverbs) keep their line clamp. Wide layouts switch on at 64rem, so at 32px text a desktop window keeps the one-column layout and reflows rather than squeezing two columns.

### Review follow-ups (2026-12-08)

- **States no address reaches.** These are now under axe in `e2e/states.spec.ts`, at phone and desktop, in light and in a dark theme chosen in Settings (`data-theme="dark"`):
  - Premium on
  - a review in progress, and the free review limit
  - a locked unit, a finished lesson and the lesson limit on Learn
  - every onboarding step and the placement result
  - a completed journey
  - Today's finished lesson
  - the loading skeleton and the splash

  Two fixes came out of it: a review in progress, and the skeleton, had no `h1`. Both now have a visually hidden one.
- **The header at md and up** stays sticky at every height, because it holds the only navigation there. Checked at 932×430. Since 2026-12-08 it slides away while you scroll down and returns on any scroll up (and whenever focus moves into it), so it is always one small scroll away.
- **Today during a lesson** (updated 2026-12-08, UI/UX sprint): the lesson takes the whole screen at every width, like a Learn lesson or a review, and the phone tab bar slides away during any lesson or review. On a 375px phone the question and every answer now fit without scrolling.
- **After you delete a journal entry**, the list keeps its filters and focus moves to the list.
- **`text-micro`** is now 0.75rem (from 0.7rem). The tab bar and charts still fit at 320 CSS px.
- **The splash colours** in `index.html` are now checked against the `index.css` tokens by a unit test.

### Known limitations

- A 32px default text size on a 320px screen (effectively 400% text on the narrowest phone) still overflows in the header and the Learn path by up to 23px. Every other combination tested passes.
- If the main script itself cannot load, the splash now says "Wize couldn't load. Check your connection." and offers Reload. It does this on the script's error event or after 8 seconds without a start, so on a very slow first load the message can appear just before Wize starts. React then replaces it.
- Tablet portrait (768px) uses the one-column phone layout at a comfortable width; the two-column layouts start at 1024px (landscape tablet and desktop).


## Top-five sprint (2026-12-08)

Ranked by user impact × frequency × reach, with evidence from using the app in Chromium at 390×664 (an iPhone's visible area in Safari), 375×812 and 1366×900, light and dark, as a new user, a first-week user and a user several weeks in.

| # | Problem and evidence | Change | Risk |
| --- | --- | --- | --- |
| 1 | **Check fell below the fold in lessons.** At 390×664 the button sat at 730–778px on "Which line best captures this proverb?" and at 1033px on matching: pick an answer, then scroll, on up to 6 items a day. One player serves the daily lesson, Learn, Review and the placement check. | The lesson's action bar is pinned to the bottom of the screen while the exercise is taller than it, in the page colour edge to edge, clear of the home bar (`LessonPlayer`). | Low: sticky in flow, so it rests at the end of short exercises; the feedback sheet still replaces it. |
| 2 | **The day ended without its one concrete thing.** The Done panel listed what you did but not the plan you wrote, though tomorrow's Reflect brings it back ("Your plan from yesterday"). | The Done panel shows your Act answer as "Your one thing to try"; with none written (not on Quick days), a quiet "Add one small thing to try" returns to Reflect. | Low. |
| 3 | **The journal list read the same on every row.** Each preview began with the Understand answer (your reading of the proverb), and a long list gave no sense of time. | Previews lead with Reflect, then Act, then Understand; entries are grouped under month headings with a count. | Low: search, filters and order unchanged. |
| 4 | **A past entry buried your words.** On a phone the reflection began about 900px down, after the full explanation. | Your reflection comes straight after the proverb; the explanation follows. | Low. |
| 5 | **Explore's search was below the fold** (y≈710 at 375×812, lower in Safari) under Review and Journeys, though the tab's promise is "Find a proverb". | Search and topics come first; Review and Journeys follow and step aside while you search or filter, so results start under the field, which never moves. | Low. |

Checked and not changed: achievement toasts already wait while you write (`useFocusCelebrationHold`); one probe only seemed to show otherwise because it screenshotted after leaving the field.

## Five-change sprint (2026-12-09)

Walked as a new user, a user three weeks in and a user back after two weeks, at 390×664 (Safari's visible area), 375×812, 320px and 1366×900, light and dark.

| # | Problem and evidence | Change | Risk |
| --- | --- | --- | --- |
| 1 | **The plan loop never closed.** Yesterday's plan came back on Reflect, but the only response was "Note how it went", which put a starter line in the notes at the bottom of the page. Nothing recorded whether the plan was tried. | One tap: I tried it / Partly / Not yet, with a calm reply for each, saved on the plan's entry (`followThrough`). It can be changed from that entry at any time, and the journal marks tried plans. | Low: an optional field, sanitised; old data loads unchanged; restore keeps an answer this device lacks. |
| 2 | **Progress ignored reflection.** A user who read and reflected daily but skipped lessons saw "0 of 108 proverbs practised", and nothing about their writing. | "Reflections written" and "Plans you tried" tiles. | Low. |
| 3 | **Today's day arrows wrapped onto their own row** at 375 and 390px for long dates (heading 258px + arrows 92px > 335–350px), pushing the proverb down 48px on the most-seen screen. | On phones the arrows sit on the label line. Their 44px targets extend above and below it without growing the row. | Low: md and up unchanged. |
| 4 | **Done listed "Today's lesson (optional)" with no way to start it.** | "Start it · about 3 minutes" opens the lesson. Closing or finishing it returns to Done. | Low. |
| 5 | **Daily lessons repeated one question.** Most studies are in Proverbs 10:1–22:16, and every daily lesson included that section's single origin question. | Left out once it has been answered correctly on an earlier day. The choice is in the lesson's seed, so ids, resume and "finished" stay exact. | Low: a started lesson keeps its seed; unit-tested. |

Verified: typecheck, lint, 2,825 unit tests and all 516 Playwright tests (including axe on every route and state) pass; a new `e2e/sprint-five.spec.ts` covers the plan loop, the day row at 320/375/390px and starting the lesson from Done.
