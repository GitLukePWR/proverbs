# Wize design direction

From the UX polish review of 21 December 2026, approved by the owner. Work items are in `BACKLOG.md`.

**One line:** a quiet companion that remembers you. Keep the cream, forest and serif identity. Do not redesign it.

## Rules for every screen

### Motion
- Tabs fade in 160ms. Deeper screens slide in from the right in 240ms. Back slides in from the left in 240ms.
- Use only the motion tokens in `src/index.css`. Animate transform and opacity.
- One celebration a day, at Done, under 900ms.
- Reduced motion: no movement; content appears at once.

### Taps
- Every tap answers within 100ms.
- The tapped tab lights up before its screen loads.
- Saving a proverb fills the bookmark with a small pop.

### Type
- Serif for Scripture, titles and the user's own words. Sans for everything else.
- Use the 11 named sizes in `src/index.css`. 12px is the floor, and never for full sentences.
- Curly quotes and apostrophes everywhere.

### Spacing
- One card padding, one gap between cards, one gap between sections.
- Labels line up with the card edge.

### Colour
- Forest for the one main action on a screen.
- Sage for progress and the user's own words.
- Clay for errors and deletion only.
- Dark mode keeps its current colours.

### Icons
- Three sizes: 16, 20 and 24.

### Voice
- Warm, short and factual. Say what is here, never what was missed.
- No guilt, no exclamation marks, no scores on reflection.

## Welcome messages

Use stored data only. "Time away" means days since the last practice, because Wize does not record visits. Show one line, never a stack.

| When | Message |
| --- | --- |
| Morning, no practice yet | Good morning. Here’s today’s proverb. |
| Evening, no practice yet | Good evening. There’s still room for one proverb. |
| A plan was written yesterday | Good morning. Yesterday you planned one thing to try. |
| Lesson part-done today | You’re 2 of 5 through today’s lesson. |
| Day finished | That’s today done. |
| 1–2 days away | Good to see you. Today’s proverb is about friendship. |
| Missed day covered by a freeze | A streak freeze covered yesterday. You’re on 9 days. |
| 3–13 days away | Welcome back. Your 14 reflections are right where you left them. |
| 14 or more days away | Welcome back. Start small: one proverb, two minutes. |

Numbers and topics are examples. Fill them from real data, and drop the line if the data is missing. Never put plan or journal text in the greeting: someone may be looking over the user's shoulder.

## Owner decisions

- Add an optional name, stored on the device only (UX-048).
- Remove the accuracy percentage from the lesson finish (UX-019).
- Fix the false "Saved" message before the shared styles and motion (UX-001).

## Limits

- Web app only. No iOS port. Wize is separate from content-engine.
- Use real user data only. Do not invent stats. "Reflecting since" uses the first saved entry, because no join date is stored.
- "Themes you return to" stays a Premium stat.
- No new dependency is needed.
- `CLAUDE.md` and `vision.md` still apply.

## Already good: leave alone

- The Read step, the lesson exercises and their feedback.
- The four onboarding steps, Review, the outfits screen and the chapter reader.
- Up next and the path on Learn, and Looking back in Journal.
- Dark mode colours, loading placeholders and the failed-load page.

## Not tested in the review

A real iPhone, Safari, a real on-screen keyboard, a screen reader, restoring a backup, and the notification itself.
