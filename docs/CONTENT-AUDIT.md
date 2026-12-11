# Proverbs content audit and overhaul (December 2026)

**Direction:** depth over breadth (`docs/CONTENT-STRATEGY-REVIEW.md`). No new traditions or categories. Make each existing study worth learning, remembering, reflecting on and applying.

**The standard this audit produced:** `docs/CONTENT-STANDARD.md`.

## 1. How it was done

| Step | What happened |
| --- | --- |
| Independent audit | Four agents each reviewed all 108 studies against the WEB verse text. Each reviewed every field, from its own angle: **A** editorial quality; **B** accuracy and provenance, with web verification of checkable claims; **C** learning and behaviour change, including clusters of overlapping studies; **D** critical review, which also protected strong content. |
| Debate | All four challenged a merged draft standard. Rulings were taken by vote (below). |
| Revision | Four rewriters worked by cluster, so that related studies were revised side by side. Each logged every issue it rejected and why. |
| Review | D re-reviewed all 152 changed fields: 1 revert, 10 fixes, 4 notes. B verified every new or changed factual claim: 5 corrections. Both sets were applied. |
| Checks | Existing content tests plus a new `src/content/contentQuality.test.ts`; the full unit suite, lint, typecheck, build and the browser suite. |

**Debate outcomes**
- **New judgement notes go on 7 verses that are commonly misused.** C proposed 10; D, A and B narrowed the list. 12:1, 16:18 and 10:9 had their overclaims fixed in the text instead, because a note there would only repeat caveats found elsewhere.
- **New background goes on only two studies,** where it lights up the exact verse (23:4–5 and 23:10–11). Other "words of the wise" notes were rejected as repetition presented as depth, since `origins.ts` already covers the section.
- **Library-wide prompt caps became ratchets, not targets.** A and C showed that caps would only push a new template.
- **An issue raised by only one auditor was edited only if it was substantive:** accuracy, safety, softened faith content, a wrong misreading, or a duplicate. Stylistic tics were fixed only in fields already being rewritten.

## 2. Audit summary (actual counts)

| | Count |
| --- | --- |
| Studies reviewed | **108** (all) |
| Materially improved | **27** |
| Light, targeted edits | **40** |
| Retained unchanged | **41**: 37 rated "keep" by all four auditors, plus 4 reviewed and deliberately left alone (5:21, 15:16–17, 22:22–23 and 12:11, where the duplicate was fixed on the other study of the pair) |
| Fields changed | **152**: meaning 42, practice 30, act prompt 23, reflect 18, judgement 13 (7 new), context 10, misreading 9, understand 5, gist 2 |
| Flagged for further verification | **4** (section 5) |
| Duplicate proverb entries | **0**. No two studies share a verse, and IDs are unique. |
| Near-duplicate lessons | **17 clusters** of related studies. **6 duplicate pairs** that shared a practice or prompt almost word for word were resolved by changing the weaker member. A seven-study "ask someone for feedback" group was given distinct actions. |
| Removed or consolidated | **0**. Every study teaches a distinct lever once its cluster is differentiated (standard §8). |

The `origins.ts` Agur section also changed: it no longer gives all of chapter 30 to Agur. The `sc-hot-tip` scenario's connection now matches the WEB wording of 13:11.

## 3. Representative improvements

**From paraphrase to understanding.** 14:29, "He who is slow to anger has great understanding…"
- **Before:** "Being slow to anger is a sign of deep understanding… That pause is where understanding has room to work." The practice was "take three slow breaths before you speak or type anything". That is a generic tip that would fit under any verse.
- **After:** "Anger moves fastest when we know least. The slow person leaves room to understand: what actually happened, what the other person meant, what pressure they were under and what in you has been touched." The practice now uses the verse's own lever: "name to yourself one thing you might not know about why the other person acted as they did. Then ask whether you are still angry, and at what."

**A misused verse given its limits.** 23:4–5, "Don't weary yourself to be rich."
- **Before:** there was no judgement note. The practice ("choose rest or relationship instead") assumed overwork is a choice.
- **After:** a new note reads "This warns against making riches the goal, not against working hard to provide or seeking better pay. For many people long hours are a necessity, not greed." The meaning now explains "that which is not", and the practice is aimed at the desire, not the hours. A hedged comparison with the Egyptian Instruction of Amenemope ("wings like geese") went into the context.

**Faith content kept honest.** 16:3, "Commit your deeds to Yahweh, and your plans shall succeed."
- **Before:** "your plans themselves tend to be shaped and steadied by that trust". This turned the verse's promise into a psychological benefit.
- **After:** "The verse makes a promise: work handed over to Yahweh will succeed." It is then limited by the book's own 19:21. Similarly, the practice for 3:5–6 now brings the assumption to God in prayer. Its new note says the verse "does not mean turning down medical advice, expert help or good counsel".

**Overclaim removed.** 16:18, "Pride goes before destruction…"
- **Before:** "Many failed businesses, relationships and careers can trace their unravelling to…" The practice was the same feedback request found in six other studies.
- **After:** "Arrogance switches off the alarms." The practice became "check one thing there as carefully as a beginner would".

**Accuracy.** 1:7 context.
- **Before:** "frames the end of the main collection (9:10)". This is wrong, because 9:10 closes the opening poems.
- **After:** "'The fear of Yahweh is the beginning of wisdom' (9:10), closes the opening poems of chapters 1–9". The new text quotes the WEB verse exactly.

**A dishonesty reading restored.** 13:11, "Wealth gained dishonestly dwindles away…"
- **Before:** the meaning had drifted into "get-rich-quick schemes", which is 28:20's lesson.
- **After:** "Money taken by deceit tends to leak. It has to be hidden, defended and topped up with more corner-cutting." The linked scenario now explains the Hebrew image, "gain from thin air", and the alternative translation "hastily".

**Review caught a harmful edit.** One rewrite of 28:1 asked users to read their own jumpiness as a sign of hidden wrong. That contradicted the study's own judgement and could hurt anxious users. The critic reverted it.

## 4. Library-wide measurements (before → after)

| Measure | Before | After |
| --- | --- | --- |
| Act prompts opening "What is one…" | 40 | 30 |
| Act prompts ending "this week?" | 51 | 40 |
| "This is not a…" | 27 | 20 |
| Stock phrases ("sets you free", "open hands", "healthy way", "safe space") | 4 | 0 |
| Meanings opening "In the ancient world" | 6 | 0 |
| References to God in faith-tagged studies | 116 | 150 |
| Studies with a judgement note | 77 | 84 |
| Largest wording overlap between two studies' act prompts (3-word Jaccard) | 0.50 | under 0.50 (enforced) |
| Meaning words, library total and median | 7,221 and 68 | 7,460 and 69 |
| Practice words, library total | 2,967 | 3,129 |

Meanings and practices grew by about 3% and 5%. Most of the growth comes from replacing generic actions with verse-specific ones and from the new notes. Both totals are now ratchets, so they can only fall.

## 5. Accuracy report

**Verified** by B, with sources in the audit working notes:
- about 75 cross-references and every WEB quotation;
- the Hebrew glosses: "commit" literally "roll" (16:3), "brutish" (12:1, hedged), *go'el* (23:11), *chazon* (29:18), *na'ar* used of Joseph at seventeen (Genesis 37:2), and "according to his way" (22:6);
- 1 Samuel 14:27 as the anchor for honey reviving the weary (16:24);
- the Talmud, Shabbat 30b, resolving 26:4–5 by applying the two verses to different cases;
- Romans 12:20–21 on 25:21–22.

**Corrected:**
- the 1:7 section label;
- Agur's authorship of all of chapter 30 (30:32–33 and `origins.ts`);
- "Wisdom herself is speaking" in 8:11, which is in the third person;
- "ancient readers understood…" (26:4–5);
- 29:15 cited selectively in 13:24;
- 13:23 (injustice) stretched to cover illness in 3:11–12;
- the coals of fire in 25:21–22, now naming the Egyptian penitence rite and noting it is known only from a later text;
- the unsupported honey claim in 16:24;
- two misquotes in prompts (18:21 and 29:11);
- a non-WEB double quote (22:1).

**Unresolved and flagged** (none is stated beyond the evidence in the app):
1. **Amenemope's "made themselves wings like geese" (23:4–5).** This was verified through a secondary citation of the standard translation, not the edition itself.
2. **The Egyptian penitence rite (25:21–22).** Its link to a later Demotic text (Morenz, 1953) is debated, and the wording says so.
3. **13:11, "dishonestly" or "hastily".** The Hebrew supports both readings. The study follows the WEB, and the scenario mentions the alternative. An editor may want a context note.
4. **Where Agur's words end** (30:4, 6, 9 or 14). This stays an open scholarly question and is stated that way.

## 6. Quality assurance

- **New test,** `src/content/contentQuality.test.ts`. Its hard limits:
  - every field within its length budget;
  - clean rendering: no stray spacing, line breaks, spaced hyphens or unbalanced quotes;
  - no practice or prompt repeated word for word;
  - no two studies' practices or prompts sharing half their wording;
  - no meaning that opens with its own gist;
  - no banned stock phrases.

  Its ratchets, which may only fall:
  - tics, stock openers and endings, and the new templates the review spotted ("…will you…?", "Think of…");
  - total meaning and practice words.

  One ratchet may only rise: references to God in faith studies.
- **Existing tests** still enforce verbatim quotes in judgements, misreading rules, gist uniqueness and keyword rules.
- **Results** are in the final report for this change.

## 7. Remaining priorities

1. **Bring the rest of the act prompts up to the new standard.** 30 still open with "What is one" and 40 end with "this week?". They were left alone where nothing else in the study was being rewritten (the substantive-only rule).
2. **Gists:** only two changed. A and D noted some confusable sets that are handled by `confusableGists.ts` rather than by rewording: 14:29/29:11, 13:11/28:20 and 14:30/17:22.
3. **A few practices in studies all four auditors rated "keep" lean on stock moves.** Review them with the paste test (standard §5) on the next content batch.
4. **New studies** should be written to `docs/CONTENT-STANDARD.md` from the start, aimed at the thinnest clusters (strategy review, priority 2).

## 8. Modern meaning audit (2026-12-11)

**Rule:** a meaning interprets the verse; it does not restate it (`docs/CONTENT-STANDARD.md` §2, items 7–9).

**Coverage (verified by per-study logs):** all 108 meanings reviewed. The editors kept 56, lightly edited 25 and rewrote 27. An adversarial QA pass then flagged 27 and rewrote 17, of which 8 had been kept by the editors. The final result is 60 meanings changed and 48 unchanged. Only `meaning` changed; IDs, order and every other field are untouched.

**What was wrong:** openings that paraphrased the verse or gist (about 20), caveats copied from the judgement or context (7), stock closers ("what matters most"), near-twins within a cluster (16:2/12:15, 17:15/18:17, 5:21/10:9), and two double-quoted paraphrases presented as WEB text.

**Angles used** (editor logs): mechanism 26, social dynamics 19, human tendency 16, misconception 14, hidden consequence 12, trade-off 11, long view 7, modern case 3.

**Before → after**
- **25:28.** *Before:* "A city's walls were its protection. Without them, it was open to any attacker." *After:* "A city without walls is not attacked once; it is open every day, to anyone… Walls are what let a city choose what enters."
- **29:25.** *Before:* "Being controlled by what other people think is a trap." *After:* "A snare does not chase anything; it waits for the animal's own step. Fear of people works like that…"
- **20:22.** *Before:* "Don't make it your mission to pay people back…" *After:* "The proverb forbids a sentence before it forbids an act… The verse does not promise that God will punish them for you; it promises that he will save you."

**Measurements:** library meaning words 7,460 → 7,384, median 69 → 69, range 54–81. "What matters most" 3 → 0; genuinely/truly/deeply 6 → 2 (all fields). The highest overlap between an opening sentence and its verse fell from 0.86 to 0.50.

**New check:** `contentQuality.test.ts` fails a meaning whose opening sentence takes 55% or more of its content words from the verse. The ratchets above were tightened.

**Word-study claims added** (checked against standard lexicon readings, not against a cited source): the root of "rashly" as in Lev 5:4 (12:18), the dual "ways" (28:6), "deferred" meaning drawn out (13:12), the same verb in 5:21/4:26/5:6, "nose"/anger (30:33), "mocker" as in 9:7 (20:1), and "above everything you guard" (4:23). The 11:24 "scatters" as sowing reading is hedged with "may be".

**Left as noted:** 13:20 and 17:28 keep a caveat in the meaning, since 13:20 has no judgement note. 31:8–9 uses an office example. 18:9 and 24:17–18 share "The proverb disagrees."
