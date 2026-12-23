# Practise: questions that ask why, not only what the proverb says

![Before: which line captures it, match to its meaning, fill the gap. After: why it holds, what to say back, which scenes fit](2026-12-23-ux-thoughtful-practice.png)

- **Problem:** reported by the owner: practice was repetitive, because most answers repeated the question. The cause was the design of the lesson. "Which line captures this", "which proverb says this", "match to its meaning" and "complete the proverb" all test the wording, a third of "Does the proverb say this?" items showed the summary again, and nothing asked why.
- **Change:** each of the 108 studies now has its own written questions (`src/content/questions/`). Every exercise in a lesson is a different kind:
  1. **Why it holds**, with one near miss.
  2. **What would you say back?** to someone who misuses the proverb, doubts it, or is hurt by it.
  3. **One** item on remembering: fill the gap, or match proverbs to everyday moments.
  4. **Three scenes** to judge: is this what the proverb is talking about?
  5. **The scenario**, or, for the 58 studies without one, a question about the learner's own life. It has no right answer, and which answer was chosen is not saved.
- **Where the proverb sits in the book** is asked only in the daily lesson, and only until it has been answered right. The Learn path asked it every time.
- **Review** uses the same questions, harder as a proverb becomes better known.
- **Unchanged:** XP, levels, unlocks, prices, study and scenario IDs, the level check and the saved data format. A lesson or review already started keeps the items it began with. 2,004 old lessons and reviews were rebuilt with the old and new code and matched.
- **Cost:** the first visit downloads about 70 kB more script (332 to 402 kB compressed). Later visits use the copy already saved. Loading the questions only when a lesson opens would avoid it, but Today, Learn and Progress build lessons to count what is finished.
- **Tests:** `questions.test.ts` (no answer repeats the verse or summary, options close in length, the right answer not usually the longest, quoted words really in the verse), every study's lesson at every level, and old lessons carrying on in the engine, the player and the browser. The rules for writing more are `docs/CONTENT-STANDARD.md` §11.
- **Left to judge by reading:** the tests can't tell whether a question is wise. The questions were written by Claude, which reread the “why” and “say back” parts in full. No person has reviewed them yet. The ones on abuse, debt, drink, relapse and children deserve a second pair of eyes first.
