# Progression: audit and proposal

**Status: approved by Luke and built on `ux/progression`, 22 December 2026.** The numbers now live in `src/domain/progression.ts`; where this document and that file differ, the file is right.

Contents: [1. Audit](#1-audit) · [2. XP curve](#2-xp-curve) · [3. Achievements](#3-achievements) · [4. Rewards](#4-rewards) · [5. Existing users](#5-existing-users) · [6. Build plan](#6-build-plan) · [7. Decisions needed](#7-decisions-needed)

---

## 1. Audit

### XP sources (`src/domain/habit.ts`)

| Source | XP | Limit |
|---|---|---|
| Exercise answered correctly, or a judgement question | 2 | 40 a day for all exercises together |
| Exercise missed | 1 | Same 40 a day |
| Reflection question answered | 5 each, up to 15 for one entry | **None per day** |
| Notes only, no question answered | 5 | None per day |
| Wisdom in Action scenario, first completion | 5 | Once per scenario: 250 in total from 50 |
| Daily goal, streak, achievements, journeys, bookmarks | 0 | |

A lesson has 5.6 questions on average, so it is worth about 10 XP.

**A loophole:** any text earns reflection XP, even one letter. XP is tied to the entry, so deleting an entry and writing a new one earns it again.

### Levels

Total XP decides the level. 12 levels have names, at 0, 30, 80, 160, 280, 450, 680, 980, 1,360, 1,830, 2,400 and 3,100 XP. **There is no cap.** After level 12 every level takes 800 XP, keeps the name "Lifelong learner" and unlocks nothing.

One side effect: at level 5, someone who said they were new to Proverbs moves from gentle to standard lessons.

### Achievements: 11, all free

| Achievement | Rule |
|---|---|
| First lesson, First reflection, Wisdom in action, Coming back round | Finish one lesson, reflection, scenario or review |
| Seven days running | 7 days in a row (a streak freeze keeps it going) |
| A full week | Every day, Monday to Sunday |
| Journey's end | Reflect on every step of one journey |
| Every theme explored | A scenario in each of the 11 themes |
| 10, 30 and 83 proverbs mastered | Proverbs recalled after a month or more |

### Outfits: 8, unlocked by level only

Linen tunic (1), Morning scarf (2), Traveller's cloak (3), Gleaner's shawl (5), Student's robe (7), Evergreen hood (9), Counsellor's mantle (10), Lamplight robe (12). Skin tone, hair and hair colour are free from the start. There are no accessories or backgrounds.

### Where progress is stored

Everything is in this browser's localStorage.

| Document | Holds | In backups |
|---|---|---|
| `wize.habit` | XP per day, XP per entry, streak freezes used | Yes |
| `wize.learning` | The last 2,000 answers, and how well each proverb is known | Yes |
| `wize.journal`, `wize.wisdomInAction` | Reflections, plans, scenarios | Yes |
| `wize.preferences` | The outfit worn, skin tone, hair | Yes |
| `wize.achievements` | The day each achievement was first noticed | **No** |

The level and unlocked outfits are never stored. They are worked out from XP each time.

**A gap:** achievements are missing from backups. A mastered proverb can slip and old answers are trimmed, so moving to a new phone can lose an achievement today. This matters more once achievements unlock items.

### Days to reach each level today

Wize has no usage data. These figures come from running the app's real lessons, reviews and spacing rules for three imagined people, each 85% correct.

| Person | What they do | XP a day (over the first year) |
|---|---|---|
| Light | 3 days a week: a lesson and one reflection question | 7 |
| Average | 5 days a week: a lesson, 3 questions, reviews due, a scenario a week | 25 |
| Heavy | Every day: the same, plus 2 extra lessons, a second reflection and a scenario a day until all 50 are done | 69 |

| Level | XP | Light | Average | Heavy |
|---|---|---|---|---|
| 5 | 280 | 38 days | 13 days | 4 days |
| 10 | 1,830 | 258 days | 76 days | 25 days |
| 12, the last with a name or reward | 3,100 | 444 days | 127 days | 43 days |
| 25 | 13,500 | 5.7 years | 1.5 years | 193 days |

A heavy user runs out of names and rewards in six weeks. An average user does in about four months.

---

## 2. XP curve

- **Levels 1 to 5:** unchanged.
- **Levels 5 to 25:** level 5 to 6 takes 220 XP. Each level after that takes 90 more than the one before.
- **Level 25 onward:** 2,000 XP each, so levels stop getting longer.
- **Level 40:** the last with a new reward. Levels carry on after it at 2,000 XP, so nobody hits a wall.
- **Every level after 5 takes more XP than it does today.** I checked each one.

| Level | Old XP | New XP | This level took, old | This level takes, new |
|---|---|---|---|---|
| 2 | 30 | 30 | 30 | 30 |
| 5 | 280 | 280 | 120 | 120 |
| 6 | 450 | 500 | 170 | 220 |
| 8 | 980 | 1,210 | 300 | 400 |
| 10 | 1,830 | 2,280 | 470 | 580 |
| 12 | 3,100 | 3,710 | 700 | 760 |
| 15 | 5,500 | 6,530 | 800 | 1,030 |
| 20 | 9,500 | 13,030 | 800 | 1,480 |
| 25 | 13,500 | 21,780 | 800 | 1,930 |
| 30 | 17,500 | 31,780 | 800 | 2,000 |
| 40 | 25,500 | 51,780 | 800 | 2,000 |

Days to reach a level, old → new:

| Level | Light | Average | Heavy |
|---|---|---|---|
| 5 | 38 → 38 | 13 → 13 | 4 → 4 |
| 10 | 258 → 321 | 76 → 94 | 25 → 31 |
| 12 | 444 → 538 | 127 → 150 | 43 → 51 |
| 15 | 815 → 976 | 221 → 262 | 77 → 92 |
| 20 | 3.9 → 5.5 years | 381 → 526 | 135 → 187 |
| 25 | 5.7 → 9.2 years | 1.5 → 2.4 years | 193 → 314 |
| 40 | 10.8 → 22 years | 2.8 → 5.8 years | 1.0 → 2.1 years |

Light users will not see the top levels. That is why many rewards come from achievements as well.

**One XP rule changes: reflections earn at most 45 XP a day,** which is three full entries. It applies to new days only and closes the loophole above. XP already earned is not touched. Every other XP value stays the same.

**Level names:** the 12 names stay. New ones arrive at 15 (Storyteller), 20 (Scribe), 25 (Gatekeeper), 30 (Elder) and 40 (Still learning).

---

## 3. Achievements

From 11 to 43. Every rule uses data Wize keeps for good, so past practice counts in full. Counts are by **day** or by **different proverb** wherever tapping could otherwise inflate them. Achievements give no XP.

*Existing ones are in italics and keep their name, rule and date.*

| Set | Bronze | Silver | Gold |
|---|---|---|---|
| Showing up: days practised | 10 | 50 | 200 |
| In your own words: days with a reflection | 10 | 50 | 150 |
| Whole days: a day with a reflection and an exercise or scenario | 5 | 30 | 100 |
| Keeping your word: days whose plan you tried or partly tried | 3 | 15 | 50 |
| Days running: longest run | *7* | 30 | 100 |
| Full weeks, not always in a row | *1* | 4 | 26 |
| Wisdom in Action: scenarios completed | *1* | 15 | 50 |
| Journeys completed | *1* | 4 | 12 |
| Meeting the proverbs: different proverbs practised | 25 | 60 | 108 |
| Taking root: proverbs at Strong or better | 10 | 25 | 50 |
| Mastered | *10* | *30* | *83* |

Single ones: *First lesson* (bronze), *First reflection* (bronze), *Coming back round* (bronze), *Every theme explored* (silver), and new: a proverb practised in every topic (silver).

**Five hidden ones.** The list shows "Hidden" and how many are left, never the rule. None unlocks an item, so every locked item can say how to get it.

| Hidden achievement | Rule |
|---|---|
| Glad you're back | Practise again after 14 days or more away |
| New eyes | Reflect on the same proverb twice, at least 90 days apart |
| Every month | Practise in all 12 months of the year |
| The long way round | Open every response in 5 scenarios |
| Second time lucky | Master a proverb you once got wrong |

Difficulty for the average person in section 1: Mastered bronze about 10 weeks, Showing up silver about 10 weeks, Meeting the proverbs gold about 13 months, Showing up gold about 9 months. The hardest are 100 days running and 26 full weeks, which need practice every day.

---

## 4. Rewards

40 new items: 12 outfits, 14 accessories and 14 backgrounds. That makes 48 with today's 8. **Every level from 2 to 40 unlocks something.** Existing outfits stay at their levels.

| Rarity | Levels | Items |
|---|---|---|
| Everyday | 1–9 | *Linen tunic (1), Morning scarf (2), Traveller's cloak (3)*, Dawn hills background (4), *Gleaner's shawl (5)*, Round spectacles (6), *Student's robe (7)*, Olive grove background (8), *Evergreen hood (9)* |
| Fine | 10–19 | *Counsellor's mantle (10)*, Woven headband (11), *Lamplight robe (12)*, Starry night background (13), Olive sprig (14), Harvest coat (15), Market awning background (16), Straw hat (17), Quiet river background (18), Leaf earrings (19) |
| Rare | 20–29 | Shepherd's wrap (20), Reading room background (21), Quill brooch (22), Fig tree courtyard background (23), Sparrow on the shoulder (24), Gatekeeper's coat (25), City wall at dusk background (26), Potter's cap (27), Weaver's robe (28), Vineyard background (29) |
| Treasured | 30–40 | Scribe's cloak (30), Flower garland (31), Mountain lake background (32), Vinedresser's coat (33), Silver clasp (34), Night-watch cloak (35), Autumn orchard background (36), Owl on the shoulder (37), First snow background (38), Golden laurel (39), Robe of many seasons (40) |

Eight more come only from achievements:

| Item | Earned by |
|---|---|
| Worn path background | Showing up, silver (50 days) |
| Feather pen behind the ear | In your own words, silver (50 days) |
| Ember pin | Days running, silver (30) |
| Pilgrim's cloak | Journeys, gold (all 12) |
| Peacemaker's sash (outfit) | Wisdom in Action, gold (50) |
| Maker's apron (outfit) | Keeping your word, gold (50) |
| Hall of scrolls background | Mastered, gold (83) |
| Sunrise robe | Days running, gold (100) |

**Gaps.** From level 25 an average user levels up about every 11 weeks, with achievements in between. A light user can wait four months or more between levels from level 12. Their steady rewards are the day-count achievements.

You wear one outfit, one accessory and one background at a time, with "none" always available. Rarity is written in words, never shown by colour alone.

---

## 5. Existing users

Nobody loses a level, XP, an achievement or an item.

1. **XP** is not changed or recalculated.
2. **Level.** Raising the curve alone would push people down. So on first opening, Wize works out their level and how far through it they are on the old curve. It then stores a one-off **head start** that puts them at the same point on the new curve.
   - Example: 3,100 XP is level 12 today, and the new curve needs 3,710. They get a head start of 610 and stay at level 12, 0% through.
   - Their next level then takes the new amount. They are not stuck waiting for the curve to catch up.
   - The head start is stored next to XP, never added to it, so the XP total shown stays true.
3. **Achievements.** All 11 keep their ids, rules and dates. New ones already met are granted on first opening, quietly, with one message instead of a burst.
4. **Outfits.** Unlock levels do not move, so everything stays unlocked. The outfit worn stays on. New items at levels already passed unlock at once, marked New.
5. **Backups.** They gain the head start and achievement dates, as optional fields. Old backups still restore, and get their head start worked out at that moment. This also closes the gap in section 1.
6. **Clear progress** still resets everything, as now.

New visitors get no head start.

---

## 6. Build plan

- **One config file,** `src/domain/progression.ts`: XP values, daily limits, the curve, level names, achievement rules and targets, items and unlock rules.
- **Screens:** Your character gets Outfits, Accessories and Backgrounds, each showing locked items and how to unlock them. Progress › Achievements gets tiers and progress bars.
- **Tests:** both sides of every level boundary; the migration at every old boundary and in between; running it twice; two tabs; old and new backups both ways; no item or achievement granted twice; every item reachable; no two items with the same rule.
- **Checks:** every item on every hair style and skin tone, at 28px and 112px, light and dark.

**Artwork at risk.** I draw in code, in the current flat style. The sparrow, the owl and the detailed backgrounds (Reading room, Hall of scrolls, City wall) may not read well at the 28px header size. Hats must also fit five hair styles and the hood. I will list any that are not good enough rather than ship them, and move another item into that level.

---

## 7. Decisions needed

1. **Curve:** as in section 2. *(Recommended.)*
2. **Reflection limit:** 45 XP a day. *(Recommended.)*
3. **Achievements and items stay free,** not Premium. *(Recommended: today's rule is that achievements are always free.)*
4. **Rewards end at level 40,** while levels carry on. *(Recommended.)*
5. **Five hidden achievements,** none tied to an item. *(Recommended.)*
