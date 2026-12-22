# Wize UX backlog

Every item from the UX polish review of 21 December 2026, in build order. The owner approved the review. The table below shows what is built.

- Read `REVIEW.md` first. It holds the design direction every item follows.
- Each PR group below is one small pull request. Work from the top down.
- Items inside a group are ranked by impact against effort.
- Effort: S = small, M = medium, L = large. No item is rated L.
- Status: `todo`, `in progress`, `done` or `blocked`.
- Evidence comes from Chromium at 375x812 and 1366x900, with made-up test data. Check it against the current code before you build.

## Summary

| PR | Work | Size | Items | Status |
| --- | --- | --- | --- | --- |
| 0 | Honest saving | S | UX-001 | done (#47) |
| 1 | Shared styles | M | UX-002 to UX-010 | done (#48) |
| 2 | Shared motion | M | UX-011 to UX-015 | done (#49) |
| 3 | Greeting and welcome-back | M | UX-016 to UX-018 | done (#51) |
| 4 | Lesson finish and Done | M | UX-019 to UX-022 | done (#52) |
| 5 | Profile | M | UX-023 to UX-027 | done (#53) |
| 6 | Journal | M | UX-028 to UX-033 | done (#50) |
| 7 | Explore, Learn, Review and Progress | M | UX-034 to UX-043 | done (#54) |
| 8 | Settings and Premium | M | UX-044 to UX-046 | done (#55) |
| 9 | Onboarding | S | UX-047 to UX-049 | done (#56) |

## PR 0: Honest saving (S)

### UX-001: False "Saved on this device" message

- **Problem:** When the browser blocks storage, Wize says a reflection is saved when it is held in memory only. Writing can be lost.
- **Evidence:** With localStorage blocked: typed a reflection, saw a tick and "Saved on this device", reloaded, and the text was gone. Today shows no warning; the only one is at the top of Settings. The separate "storage is full" case already shows a correct error.
- **Proposed change:** When `services.storageIsPersistent` is false, never show the saved state. Say plainly that the writing will be lost when the tab closes. Show the warning on Reflect and on every other journal editor, not only in Settings. Add a test.
- **Where:** `src/components/SaveIndicator.tsx`, `src/hooks/useReflectionDraft.ts`, `src/storage/kv.ts`, `src/screens/SettingsScreen.tsx`
- **Impact:** High
- **Effort:** S
- **Status:** done (#47)

## PR 1: Shared styles (M)

### UX-002: Straight quotes in study text

- **Problem:** Typewriter quotes look unfinished beside the serif Scripture.
- **Evidence:** 79 of 108 studies contain straight double quotes, for example "course" in Proverbs 16:9.
- **Proposed change:** Show curly quotes and apostrophes everywhere study text is displayed. Prefer converting when the text is shown, so content tests that match quoted words against the verse keep working.
- **Where:** `src/content/studies.ts`, `src/components/StudySections.tsx`
- **Impact:** High
- **Effort:** S
- **Status:** done (#48)

### UX-003: One pinned action bar

- **Problem:** The main button moves from question to question, and onboarding needs a scroll to reach Next.
- **Evidence:** On a 375x812 phone, Check sits mid-screen on short questions and at the bottom edge on long ones. Onboarding steps 1 and 3 are taller than the screen.
- **Proposed change:** Create one shared bottom action bar for phones. Use it for Check in every lesson question and for Next in onboarding. Respect the safe area.
- **Where:** `src/components/lesson/LessonPlayer.tsx`, `src/components/onboarding/Onboarding.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#48)

### UX-004: Text sizes outside the type scale

- **Problem:** Two sets of text sizes are mixed, so similar text differs slightly between screens.
- **Evidence:** 292 uses of Tailwind default sizes (`text-xs` to `text-2xl`) sit beside the 11 named sizes in `src/index.css`.
- **Proposed change:** Move to the named sizes, one group of components at a time. Keep 12px as the floor and stop using it for full sentences.
- **Where:** `src/index.css`, components and screens
- **Impact:** Medium
- **Effort:** M
- **Status:** done (#48)

### UX-005: Too many icon sizes

- **Problem:** Icons look slightly mismatched.
- **Evidence:** Small icons use at least 11 sizes, from 11 to 22.
- **Proposed change:** Use 16, 20 and 24 for icons in the interface. Larger artwork is exempt.
- **Where:** components and screens
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#48)

### UX-006: Uneven spacing and edges

- **Problem:** Labels and cards do not line up.
- **Evidence:** Section labels sit 4px inside the card edge on Today, Learn and Explore. Card padding and gaps differ between screens.
- **Proposed change:** Set one card padding, one gap between cards and one gap between sections. Align labels with the card edge.
- **Where:** `src/index.css`, `src/components/PageHeader.tsx`, `src/components/DailySession.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#48)

### UX-007: Browser-default menus

- **Problem:** Default select menus look unstyled beside the rest of the app.
- **Evidence:** Journal date and proverb filters, the chapter picker and the Bible translation menu show the browser arrow.
- **Proposed change:** Style one shared select with a Wize arrow icon and a 44px height.
- **Where:** `src/components/journal/JournalBrowser.tsx`, `src/screens/ChapterScreen.tsx`, `src/screens/SettingsScreen.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#48)

### UX-008: Clay used for good news

- **Problem:** The same red-brown marks errors, deletion and rewards.
- **Evidence:** The "1 new outfit" badge, the "New" outfit label and the profile dot use clay.
- **Proposed change:** Keep clay for errors and deletion. Use sage for new outfits.
- **Where:** `src/screens/ProfileScreen.tsx`, `src/screens/CharacterScreen.tsx`, `src/components/ProfileButton.tsx`
- **Impact:** Low
- **Effort:** S
- **Status:** done (#48)

### UX-009: Small touch targets

- **Problem:** A few targets are under 44px.
- **Evidence:** The "Explore" link in Journal is 57x20 on a phone. The translation menu is 43px high. Desktop tabs are 34px high.
- **Proposed change:** Raise the phone targets to 44px, and make the desktop tabs taller.
- **Where:** `src/components/journal/JournalHome.tsx`, `src/components/AppShell.tsx`, `src/screens/SettingsScreen.tsx`
- **Impact:** Low
- **Effort:** S
- **Status:** done (#48)

### UX-010: Empty screens look generic

- **Problem:** Every empty state is a dashed box with an icon.
- **Evidence:** Seen on Journal, Saved and the missing-page screen. Wording and actions are already good.
- **Proposed change:** Draw one simple illustration style in the Wize palette, light and dark. Keep the wording and actions.
- **Where:** `src/components/EmptyState.tsx`
- **Impact:** Medium
- **Effort:** M
- **Status:** done (#48)

## PR 2: Shared motion (M)

### UX-011: Screen changes have no direction

- **Problem:** Going back looks like going forward, and some screens snap in.
- **Evidence:** Recorded animations: Today to Learn or Explore, 450ms rise. Today to Journal, none. Journal to entry, 450ms rise. Entry back, none. Open Profile, 360ms slide from the right. Progress back to Profile, the same slide from the right.
- **Proposed change:** Tabs: 160ms fade. Deeper screens: 240ms slide in from the right. Back: 240ms slide in from the left. Use the motion tokens in `src/index.css`. Reduced motion shows content at once. No new dependency.
- **Where:** `src/index.css`, `src/components/AppShell.tsx`, `src/components/FullPage.tsx`
- **Impact:** High
- **Effort:** M
- **Status:** done (#49)

### UX-012: Tapped tab does not light up at once

- **Problem:** On a slow load, the tap seems ignored.
- **Evidence:** With the Learn file delayed, Today stayed highlighted while the Learn placeholder showed. Normal once screens are cached.
- **Proposed change:** Highlight the destination tab as soon as navigation starts, on phone and desktop.
- **Where:** `src/components/AppShell.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#49)

### UX-013: Saving a proverb has no icon feedback

- **Problem:** The bookmark changes with no movement; only a message appears.
- **Evidence:** Recorded animations on tap: the message rise only.
- **Proposed change:** Fill the bookmark with a small pop (`animate-pop`). Keep the message.
- **Where:** `src/components/BookmarkButton.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#49)

### UX-014: Saved message appears abruptly

- **Problem:** Autosave is reliable but gives no quiet reassurance.
- **Evidence:** The text swaps between "Saving…" and "Saved on this device" with no transition.
- **Proposed change:** Add a soft tick and fade. Never move the text being written. Do UX-001 first.
- **Where:** `src/components/SaveIndicator.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#49)

### UX-015: Messages vanish without an exit

- **Problem:** Bottom messages rise in, then disappear.
- **Evidence:** `Toast.tsx` removes the message in one step; there is an entry animation and no exit.
- **Proposed change:** Fade the message out over about 160ms. Keep the screen-reader announcement.
- **Where:** `src/components/Toast.tsx`
- **Impact:** Low
- **Effort:** S
- **Status:** done (#49)

## PR 3: Greeting and welcome-back (M)

### UX-016: No greeting that fits the moment

- **Problem:** Every visit starts the same way.
- **Evidence:** 07:10 and 23:10 show an identical Today screen.
- **Proposed change:** Add one line above the date, using the message table in `REVIEW.md`. Put the rules in `src/domain/` as pure functions with tests. Show one line, never a stack. Never show plan or journal text in it.
- **Where:** `src/screens/TodayScreen.tsx`, `src/domain/`
- **Impact:** High
- **Effort:** S
- **Status:** done (#51)

### UX-017: Welcome-back pushes the proverb away

- **Problem:** A returning user meets a tall card before the proverb.
- **Evidence:** The Scripture starts 1,207px down an 812px screen with the card, against 375px on a normal day.
- **Proposed change:** Shrink it to one short card, so the proverb stays on the first screen. Remove the review list from the card: Practise already offers Review.
- **Where:** `src/components/WelcomeBackPanel.tsx`, `src/screens/TodayScreen.tsx`
- **Impact:** High
- **Effort:** S
- **Status:** done (#51)

### UX-018: Welcome-back ignores time away

- **Problem:** One missed day and a month away get the same words.
- **Evidence:** The card was identical after 1 and 30 missed days, apart from the stored totals.
- **Proposed change:** Vary the message by days since last practice: 1–2, 3–13, 14 or more, and covered by a freeze. No guilt wording.
- **Where:** `src/domain/habit.ts` (`welcomeBackFor`), `src/components/WelcomeBackPanel.tsx`
- **Impact:** High
- **Effort:** S
- **Status:** done (#51)

## PR 4: Lesson finish and Done (M)

### UX-019: Accuracy score on the lesson finish

- **Problem:** A percentage clashes with the calm voice and the no-scores principle.
- **Evidence:** A finished lesson showed "1 of 5 answered well" and "20% accuracy". Review shows the same tile.
- **Proposed change:** Remove the accuracy tile from lesson and review finishes. Keep "Answered well" and what comes back for review. Approved by the owner.
- **Where:** `src/components/lesson/LessonComplete.tsx`
- **Impact:** High
- **Effort:** S
- **Status:** done (#52)

### UX-020: Finishing the day has no celebration

- **Problem:** The bigger moment gets less than the smaller one.
- **Evidence:** A finished lesson plays a ring of light. Done plays only the ordinary 240ms step slide.
- **Proposed change:** Move the ring of light to Done, once, under 900ms, only when the day has just been completed. Keep a small tick on the lesson finish. Reduced motion: no movement.
- **Where:** `src/components/DailySession.tsx`, `src/components/lesson/LessonComplete.tsx`
- **Impact:** High
- **Effort:** M
- **Status:** done (#52)

### UX-021: Done is crowded

- **Problem:** The finish reads as a list of tasks.
- **Evidence:** Done stacks up to eight blocks: heading, checklist, plan, week, tomorrow, journey, buttons and reminder offer.
- **Proposed change:** Keep four blocks in the card: finish, your plan, this week, tomorrow. Move the journey card and reminder offer below it.
- **Where:** `src/components/DailySession.tsx`
- **Impact:** High
- **Effort:** M
- **Status:** done (#52)

### UX-022: Achievement message covers "This week"

- **Problem:** A celebration hides the content it celebrates.
- **Evidence:** On a 375x812 phone, "Achievement reached: First reflection" sits on top of the week row.
- **Proposed change:** Show achievements inside the Done card, as the lesson finish already does.
- **Where:** `src/components/DailySession.tsx`, `src/hooks/useProgress.ts`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#52)

## PR 5: Profile (M)

### UX-023: Profile repeats Progress

- **Problem:** Two screens show the same figures.
- **Evidence:** Level, XP, streak and freezes appear on both.
- **Proposed change:** Make streak, freeze and level one compact row that opens Progress. Remove the duplicates.
- **Where:** `src/screens/ProfileScreen.tsx`
- **Impact:** High
- **Effort:** S
- **Status:** done (#53)

### UX-024: Profile does not lead with the person

- **Problem:** The page opens with "Your profile" and an XP card.
- **Evidence:** Focus areas and the date of the first entry are stored but not shown.
- **Proposed change:** Lead with the character, the name if given (UX-048), "Reflecting since <date of first saved entry>" and focus areas. Wize stores no join date, so never claim one.
- **Where:** `src/screens/ProfileScreen.tsx`
- **Impact:** High
- **Effort:** M
- **Status:** done (#53)

### UX-025: Nothing in your own words

- **Problem:** Profile shows nothing you wrote or tried.
- **Evidence:** Plans, whether they were tried, reflections and saved proverbs are all stored.
- **Proposed change:** Add "In your words": the latest plan and whether it was tried, plus counts of reflections and saved proverbs. Leave "themes you return to" in Premium.
- **Where:** `src/screens/ProfileScreen.tsx`, `src/domain/followThrough.ts`
- **Impact:** High
- **Effort:** M
- **Status:** done (#53)

### UX-026: XP rules take up space

- **Problem:** A paragraph of rules sits in the middle of the page.
- **Evidence:** The level card ends with four lines on how XP is earned.
- **Proposed change:** Fold it behind "How XP works".
- **Where:** `src/screens/ProfileScreen.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#53)

### UX-027: No sense of what is next

- **Problem:** Profile does not show what is close.
- **Evidence:** Achievement progress and journey progress are already worked out for other screens.
- **Proposed change:** Show the next achievement and any journey in progress. Show nothing when there is none.
- **Where:** `src/screens/ProfileScreen.tsx`, `src/domain/achievements.ts`, `src/domain/journeys.ts`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#53)

## PR 6: Journal (M)

### UX-028: Journal previews run answers together

- **Problem:** Previews read like a mistake.
- **Evidence:** Seen: "it landed badly. · Say one thing I value".
- **Proposed change:** Show the reflection first, then the plan on its own line with the footprints icon.
- **Where:** `src/components/EntryCard.tsx`, `src/domain/journal.ts`
- **Impact:** High
- **Effort:** S
- **Status:** done (#50)

### UX-029: Past entries open as a form

- **Problem:** Looking back feels like filling in a form.
- **Evidence:** Opening an entry shows four text boxes, including empty ones.
- **Proposed change:** Open past entries for reading, in serif, with an Edit button. Hide empty answers until editing. Keep autosave when editing.
- **Where:** `src/components/journal/JournalEntryDetail.tsx`, `src/components/ReflectionJournal.tsx`
- **Impact:** High
- **Effort:** M
- **Status:** done (#50)

### UX-030: Deleting an entry has no Undo

- **Problem:** A mistake is permanent.
- **Evidence:** Deletion asks first, then shows "Entry deleted" with no Undo. Removing a saved proverb does offer Undo.
- **Proposed change:** Offer Undo in the message and restore the whole entry, including its plan answer. Change the "can’t be undone" wording to match. Add tests.
- **Where:** `src/components/journal/JournalEntryDetail.tsx`, `src/storage/journalStore.ts`
- **Impact:** Medium
- **Effort:** M
- **Status:** done (#50)

### UX-031: Filters show too early

- **Problem:** Filters add clutter when there is little to filter.
- **Evidence:** Both filter menus show with only three entries.
- **Proposed change:** Hide the filters until there are enough entries to need them. Keep search.
- **Where:** `src/components/journal/JournalBrowser.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#50)

### UX-032: "No reflections match" is a dead end

- **Problem:** The message gives no next step.
- **Evidence:** Searching for a nonsense word shows one line in a dashed box.
- **Proposed change:** Add a clear-search action inside the message.
- **Where:** `src/components/journal/JournalBrowser.tsx`
- **Impact:** Low
- **Effort:** S
- **Status:** done (#50)

### UX-033: Old entries say "Sit with it for a few minutes"

- **Problem:** The line suits new writing, not a finished entry.
- **Evidence:** Shown on every reopened entry.
- **Proposed change:** Use a heading that suits a saved entry, such as "What you wrote".
- **Where:** `src/components/ReflectionJournal.tsx`
- **Impact:** Low
- **Effort:** S
- **Status:** done (#50)

## PR 7: Explore, Learn, Review and Progress (M)

### UX-034: Studies list is very long

- **Problem:** The list never seems to end.
- **Evidence:** Explore is 17,129px high on a phone, about 21 screens.
- **Proposed change:** Show 20 studies, then "Show more". Keep the position when coming back from a study.
- **Where:** `src/screens/ExploreScreen.tsx`
- **Impact:** High
- **Effort:** S
- **Status:** done (#54)

### UX-035: "No guided studies match" is a dead end

- **Problem:** The message gives no next step.
- **Evidence:** Searching for a nonsense word shows one line.
- **Proposed change:** Suggest a topic or a chapter to try.
- **Where:** `src/screens/ExploreScreen.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#54)

### UX-036: Learn: the locked-units card is a wall of text

- **Problem:** The Premium card lists every unit name.
- **Evidence:** "19 more units with Wize Premium" runs to about 15 lines on a phone.
- **Proposed change:** Show the count and three names, then "See all".
- **Where:** `src/components/path/PathMap.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#54)

### UX-037: Learn: finishing a lesson does not show on the path

- **Problem:** The reward is easy to miss.
- **Evidence:** Coming back from a lesson moves focus to the node with no mastery animation.
- **Proposed change:** Fill the new mastery step once on return. Nothing with reduced motion.
- **Where:** `src/screens/LearnScreen.tsx`, `src/components/MasteryIndicator.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#54)

### UX-038: Learn: intro text comes before the action

- **Problem:** Regular users pass the same paragraph every visit.
- **Evidence:** Title, three lines of intro and a progress bar sit above Up next.
- **Proposed change:** After the first lesson, lead with Up next and shorten the intro.
- **Where:** `src/screens/LearnScreen.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#54)

### UX-039: Review and studies light up no tab

- **Problem:** You lose your place.
- **Evidence:** On Review and study pages no tab is highlighted.
- **Proposed change:** Highlight Learn on Review. Highlight Explore on study, scenario and journey pages.
- **Where:** `src/components/AppShell.tsx`, `src/domain/navigation.ts`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#54)

### UX-040: Level check has two ways out

- **Problem:** Two exit controls sit together.
- **Evidence:** A Settings back link and a close button both show during the check.
- **Proposed change:** Keep one.
- **Where:** `src/screens/WelcomeScreen.tsx`, `src/components/onboarding/PlacementCheck.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#54)

### UX-041: Progress has no plain summary

- **Problem:** The page opens with an explanation and tiles.
- **Evidence:** The totals are stored and shown as separate tiles.
- **Proposed change:** Lead with one sentence, such as "4 days in a row, 14 reflections written".
- **Where:** `src/screens/ProgressScreen.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#54)

### UX-042: Reached achievements are mixed with the rest

- **Problem:** What you earned is hard to find.
- **Evidence:** With 1 of 11 reached, it sits second in a long list.
- **Proposed change:** Show reached ones first and the next few after. Fold the rest.
- **Where:** `src/components/progress/AchievementList.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#54)

### UX-043: "83 proverbs mastered" is an odd goal

- **Problem:** The number looks arbitrary.
- **Evidence:** Shown as the last achievement, in a library of 108 studies.
- **Proposed change:** Give it a name that explains the goal. Keep its ID and rule.
- **Where:** `src/domain/achievements.ts`
- **Impact:** Low
- **Effort:** S
- **Status:** done (#54)

## PR 8: Settings and Premium (M)

### UX-044: Settings is one long page

- **Problem:** Finding one setting takes a lot of scrolling.
- **Evidence:** Settings is 6,035px high on a phone, about 7 screens.
- **Proposed change:** Make a menu of short pages. Keep existing links such as `#daily-goal`, `#reminders`, `#premium`, `#level` and `#appearance` working.
- **Where:** `src/screens/SettingsScreen.tsx`, `src/App.tsx`
- **Impact:** High
- **Effort:** M
- **Status:** done (#55)

### UX-045: Premium behaves unlike other full pages

- **Problem:** It mixes a floating close button with the header and tab bar.
- **Evidence:** Settings, Profile and Progress use a full page with Back.
- **Proposed change:** Use the shared full page with Back.
- **Where:** `src/screens/PremiumScreen.tsx`, `src/domain/navigation.ts`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#55)

### UX-046: Translation menu has one choice

- **Problem:** A menu with nothing to choose looks broken.
- **Evidence:** Only the World English Bible is available, so the menu is disabled.
- **Proposed change:** Show it as a line of text until there is a second translation.
- **Where:** `src/screens/SettingsScreen.tsx`
- **Impact:** Low
- **Effort:** S
- **Status:** done (#55)

## PR 9: Onboarding (S)

### UX-047: The proverb changes with no reason given

- **Problem:** Onboarding seems to have replaced the proverb by accident.
- **Evidence:** After onboarding, the day’s proverb went from 28:1 to 16:9 with no explanation.
- **Proposed change:** Add a line such as "Chosen for Decision-making" when the proverb comes from a focus area.
- **Where:** `src/screens/TodayScreen.tsx`, `src/components/ProverbCard.tsx`, `src/domain/personalise.ts`
- **Impact:** High
- **Effort:** S
- **Status:** done (#56)

### UX-048: Wize never asks your name

- **Problem:** Greetings and Profile cannot be personal.
- **Evidence:** No name is stored in `Preferences`.
- **Proposed change:** Add an optional "What should we call you?" to onboarding and Settings. Store it on the device only and carry it in backups. Everything must read well without it. Approved by the owner.
- **Where:** `src/domain/types.ts`, `src/storage/preferencesStore.ts`, `src/components/onboarding/Onboarding.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#56)

### UX-049: Onboarding ends abruptly

- **Problem:** Setup drops straight into Today.
- **Evidence:** The last step returns to Today with no acknowledgement.
- **Proposed change:** Add a short arrival moment, then the proverb. Never delay a tap.
- **Where:** `src/screens/WelcomeScreen.tsx`, `src/screens/TodayScreen.tsx`
- **Impact:** Medium
- **Effort:** S
- **Status:** done (#56)
