# UX-034 to UX-043: Explore, Learn, Review and Progress

- **Problem:** Explore listed all 108 studies at once and a search with no matches led nowhere. Learn opened on an introduction, listed every locked unit by name and showed nothing when a lesson raised a proverb's mastery. Review and studies lit no tab. The level check had two ways out. Progress explained itself before saying anything, and achievements reached were lost among those ahead.
- **Change:**
  - Explore shows 20 studies, then Show more (`showMore.ts`). How far the list is open is in the address (`?show=60`), so Back, and a reload on the way, return to the same place in it. The new studies take the button's place, focus goes to the first, and the page stays still. A tail of five or fewer is shown, not folded.
  - No matches: the matches in other topics when only the topic is in the way; otherwise the user's focus areas (or three topics) and the chapter for the day of the month.
  - Learn's locked card gives the count and three names, then See all. The clamp meant to keep it to one line never worked, because `block` overrode it.
  - Back from a lesson, the mastery step just earned fills once, when it is in view (`MasteryIndicator` `from`, `whenSeen`). The level before travels in the lesson's history entry, so a reload part-way keeps it. Reduced motion: filled at once.
  - After the first lesson, one line of progress replaces the introduction and Up next leads.
  - Review lights Learn. Studies, scenarios and journeys light Explore. A lit tab that is not this page says `aria-current="true"`, not `page`.
  - The level check keeps only its own close while the questions are on screen. It leads back to the offer, where Settings is.
  - Progress leads with one sentence (`progressSentence`): a run of two days or more, reflections, then proverbs practised, the first two that apply.
  - Achievements: reached first, the most recent leading; the next three, any half-way there first; the rest folded (`groupAchievements`).
  - `mastered-83` is now "A whole library's worth", and says the number is the size of the library when the goal was set. Its id and rule are unchanged.
- **Left as it was:** tapping the lit Explore tab from a study opens Explore at the top, as the Journal tab does from an entry. Back is what keeps your place.
- **Tests:** `showMore.test.ts`, `ExploreScreen.test.tsx`, `navigation.test.ts`, `progress.test.ts`, `achievements.test.ts`, `Path.test.tsx`, `ProgressScreen.test.tsx`, `Onboarding.test.tsx`, `e2e/explore.spec.ts` (new), `e2e/learn.spec.ts`. `e2e/progress.spec.ts` now opens the folded achievements before looking for one of them.
