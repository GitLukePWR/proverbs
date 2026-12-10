# Content strategy review: stay niche or broaden?

Date: 2026-12-10. Type: strategic review. No product changes were made.

Method: three agents reviewed the codebase on their own and wrote position papers: A argued for the niche, B for expansion, C as an independent strategist. Each then answered the others' strongest challenges. This report gives the synthesis and the final decision.

Evidence tags: **[CODE]** observed in this repo · **[EXT]** external source (third-party estimates, collected by the research agents and not re-checked here) · **[HYP]** reasoned hypothesis · **[UNK]** unknown.

---

## 1. Executive verdict

**Expand within the niche (Option 2), with a hard boundary.** Wize stays the Proverbs app. Proverbs is the source, and practical wisdom for real life is the promise. Grow by depth, not breadth:

- more Proverbs studies;
- Premium courses and programmes built on Proverbs;
- life-situation entry points;
- a richer personal archive.

Other traditions may appear only as short, sourced comparison notes inside a Proverbs study. They never appear as bundles or in the daily rotation. Add a second biblical wisdom book (Ecclesiastes or James) only when a trigger in §10 fires.

**Do not** add Chinese proverbs, Stoicism or Eastern philosophy bundles now. **Do not** become a broad wisdom platform.

The problem is real, but it is not the one expansion solves. Wize's weakness is not a shortage of traditions. It has two problems:

1. **Premium sells quantity, not anything a user can name.** [CODE]
2. **Focused users meet repeats within about three months.** [CODE]

Both have cheaper, lower-risk fixes inside Proverbs.

**One decision blocks the rest, and only the owner can make it: the audience.** The choices are faith-forward, broad "practical wisdom", or both. It is listed as open in `vision.md` §1 and §12. The debate leaned toward a faith-forward paying core written in an honest, non-preachy voice, with "ancient wisdom for modern decisions" as secondary store copy.

---

## 2. What the codebase reveals

| Finding | Evidence | Tag |
| --- | --- | --- |
| **The data model is built for one book.** `book` is the literal type `'Proverbs'`, the only translation is `'web'`, there are 31 chapters, origins cover every Proverbs verse exactly once, and quotes must be verbatim WEB text. A second biblical book needs one wider type and one JSON file. A non-scriptural tradition needs a new source/licence/attribution layer, new origins and new content tests: about 2–4 runs before any writing. | `src/domain/types.ts:13,27`; `src/content/translations/index.ts:54`; `src/content/origins.ts`; `types.ts:103-116` | [CODE] |
| **The exercise engine itself is fairly portable.** Items work on `gist`, `keyword`, `misreading` and scenarios. Only the origin item is tied to the book. | `src/domain/exercises.ts:30,88` | [CODE] |
| **Proverbs is far from used up.** The 108 studies cover 136 of 915 verses (about 15%). Near-duplicate sayings leave room for about 250–350 strong studies, more than a year of daily use. | `src/content/studies.ts` vs `web-proverbs.json` (agent count) | [CODE] |
| **Focused users hit repeats early.** Onboarding goals map to pools of about 46–59 studies, and the daily pick draws from that pool 2 days in 3. A "faith" focus has 24 studies. | `src/domain/personalise.ts`; `src/domain/difficulty.ts:312-317` | [CODE] |
| **Premium has no content of its own.** Every Premium feature is a mechanic: unlimited lessons, all units, unlimited review, drills, freezes and stats. Yet the paywall says "Go deeper with Proverbs". | `src/domain/entitlement.ts:78-94`; `src/screens/PremiumScreen.tsx:127` | [CODE] |
| **The promise is life outcomes, not the book.** Three of four onboarding goals are decisions, character and relationships; one is "Getting to know Proverbs". | `src/domain/difficulty.ts:304-309` | [CODE] |
| **The faith framing is real but partial.** 24 of 108 studies (22%) carry the "Trust in God" tag, and about 30% of meanings mention God. Some non-faith journeys end on God ("Roll the weight onto God"). The scenarios read as secular. | `src/content/topics.ts:14`; `src/content/journeys.ts:53,124` | [CODE] |
| **Breadth was raised once and deferred.** The owner's brief asked for "cultures of origin". It became the book's own origins, and the rest was cut "unless you decide otherwise". | `docs/roadmap.md:83,201`; `docs/audit.md:180` | [CODE] |
| **Every study costs a lot to write, and that is the moat.** A study needs meaning, practice, 3 prompts, gist, keyword with 3 distractors, topics, context, a judgement note, a misreading and ideally a scenario. All of this is enforced by tests. | `types.ts:82-117`; `src/content/*.test.ts` | [CODE] |
| **Application is under-supplied.** 50 scenarios cover 50 of 108 studies. | `README.md` limitations | [CODE] |
| **There is no user data at all:** no analytics, research, retention or willingness-to-pay data. | `vision.md` §7.5 | [UNK] |

**Readiness for expansion:** ready for more Proverbs and for another biblical book. Not ready for other traditions: that is a content-model change, not a content pack.

---

## 3. Agent debate

### Opening positions

- **A, the niche advocate:** Option 2 with a hard boundary. Go deep on Proverbs, then other biblical wisdom only. Never another tradition.
- **B, the expansion advocate:** Option 2 now (Ecclesiastes as the first step and the "plumbing"), then Option 3 with an opt-in Premium Stoicism bundle, gated on the owner's audience decision.
- **C, the independent strategist:** Option 2. Other traditions appear only as comparison context, never as bundles. Weighted score: Option 2 4.45, Option 1 3.7, Option 3 2.45, Option 4 1.65.

### Strongest arguments

- **A:** Leaving Proverbs is a structural rebuild, not a bundle. Wize's honesty principle (`vision.md` §4.5: "do not overstate attribution or history") makes loosely sourced wisdom content expensive. The money in this category goes to trusted identity, not breadth: Hallow, a single-faith app, is estimated at about $40M net revenue in 2025 [EXT, Appfigures; Similarweb estimates far lower]. Generic Stoic apps mostly earn little [EXT, AppGoblin estimates].
- **B:** Premium currently sells nothing a user can name. The study format (gist, misreading, prompts) is portable. Secular demand for practising wisdom exists at scale: the Daily Stoic newsletter had about 320k subscribers [EXT, Kit 2024], and Stoic. reports 4M+ downloads [EXT, YC page]. Cross-tradition pairings (Proverbs 16:32 with Epictetus on anger) are distinctive.
- **C:** Wize is built for need (b), practical wisdom through reflection and application, with need (a), one proverb a day, as the way in. Need (c), a broad library to browse, works against the design. Duolingo added Math and Music to its main app only in November 2023, years after it dominated languages, and on top of its existing streak [EXT, Duolingo IR]. Calm and Headspace keep paying users through depth in one job, not breadth [EXT, Sacra; estimates].

### Assumptions challenged, and what moved

| Challenge | Outcome |
| --- | --- |
| C to A: "Your moat keeps users but does not find them. 'Proverbs' is a narrow search term." | **A conceded.** Acquisition cost is unknown. A's channels (high-intent search, church and small groups, gifting, share cards) are untested. |
| B and C to A and C: "What does a subscriber pay for in month 6?" | **Everyone conceded** that more free daily studies are not a reason to pay. All converged on **Premium as depth**: guided courses, seasonal programmes, reflection insights, Hebrew word studies. C cut Option 2's premium score from 4 to 3 (total 4.25; still first). |
| C to A: "You treat the faith audience as settled." | **A conceded** that the £2.7M sizing (0.1% of US Bible users) assumes a Christian core and is weaker than first presented. |
| A and C to B: "Library size has never been shown to drive conversion or churn." | **B withdrew** "bundles fix premium" and its repeat-fatigue argument for new traditions. More Proverbs is the cheaper fix. |
| A to B: "Stoicism is crowded and Wize's translations would be Victorian." | **B dropped Stoicism** from "ship first". If any tradition is ever piloted, B would now pick Pirkei Avot before Stoicism for a faith-centred audience. |
| C to B: "Bundles are irreversible because IDs are permanent." | **B partly rebutted it, and B is right on the data.** Journal entries snapshot their text and prompts (`README.md`, Journal entries), so a removed study's entries stay readable. The real lock-in is user expectation, not storage. |
| A and B to C: "Your neutrality on audience is a hedge." | **C conceded** and leaned toward a faith-forward paying core in an honest, non-preachy voice. |
| Me to C: "Fake-door tap counting and retention tracking need analytics, which §14 forbids." | **C conceded.** Those tests became opt-in, on-device questions and TestFlight surveys (see §9). |

### Disagreements that remain

1. **Do other traditions ever appear as primary content?**
   - A: never. Only as notes inside a Proverbs study.
   - C: one pilot Premium journey with Proverbs as the spine ("Anger: Proverbs and Epictetus"), after the audience decision.
   - B: an opt-in experiment, only after comparison notes show interest.

   **My ruling:** start with A's form (notes inside studies). Treat C's pilot journey as the next step, reached only through a trigger in §10.
2. **When to add Ecclesiastes or James.**
   - B: once there are about 200 Proverbs studies.
   - A: once retention evidence justifies it.
   - C: once real users show repeat fatigue.

   **My ruling:** both conditions must hold (§10).
3. **How much the faith-forward lean costs in acquisition.** This is unresolved [UNK]. It is the first thing to test (§9, test 1).

### Points of agreement (all three, after rebuttal)

- Option 4 ranks last, Option 3 is no more than a later pilot, and Option 2 ranks first.
- The current gap is that Premium has no depth, not that the library lacks breadth.
- "Chinese proverbs" as a bundle is incompatible with Wize's honesty rules.
- The audience decision belongs to the owner and comes first.

---

## 4. Strategic comparison

### Definitions used

1. **Stay niche:** Proverbs only, the current formats, more studies and polish.
2. **Expand within the niche:** the same identity, plus new learning formats (courses, seasonal programmes, life-situation paths, comparison notes), and later other biblical wisdom books.
3. **Adjacent bundles:** opt-in packs from other traditions, such as Stoicism or Chinese proverbs.
4. **Broad wisdom platform:** many traditions under one roof.

### Weights (total 100) and why

| Criterion | Weight | Why this weight |
| --- | --- | --- |
| Retention and long-term engagement | 15 | Outcome 1: "a reason to come back tomorrow" |
| Subscription willingness and perceived value | 15 | Outcome 1: Premium needs obvious, recurring worth, and this is the current weak point |
| Alignment with the vision | 10 | §1: "best proverbs-based…"; principle 2: "no endless feeds" |
| Brand clarity | 10 | One-line pitch; acquisition |
| Audience size and acquisition | 10 | Real but unmeasured; the niche's main weakness |
| Competitive differentiation | 10 | Editorial voice plus personal archive (`vision.md` §10, "Long-term advantage") |
| Content quality and editorial cost | 10 | Each study is expensive; principle 5 (honesty) |
| Risk of diluting the core | 10 | Outcome 2: "polish over complexity" |
| Development and maintenance complexity | 5 | Matters, but editorial cost dominates |
| Long-term scalability | 5 | Real, but speculative until there are users |

### Scores (1–5)

| Criterion (weight) | 1 Niche | 2 Within | 3 Bundles | 4 Platform |
| --- | --- | --- | --- | --- |
| Retention (15) | 2 | 4 | 3 | 2 |
| Subscription value (15) | 2 | 4 | 3 | 2 |
| Vision alignment (10) | 4 | 5 | 2 | 1 |
| Brand clarity (10) | 5 | 5 | 3 | 1 |
| Audience and acquisition (10) | 2 | 3 | 4 | 4 |
| Differentiation (10) | 4 | 5 | 2 | 1 |
| Quality and editorial cost (10) | 5 | 4 | 2 | 1 |
| Dilution risk (10; 5 = low risk) | 5 | 4 | 2 | 1 |
| Complexity (5; 5 = low) | 5 | 4 | 2 | 1 |
| Scalability (5) | 2 | 3 | 4 | 4 |
| **Weighted total (/5)** | **3.45** | **4.15** | **2.70** | **1.75** |

### Reading the matrix

- **Option 1** is safe and coherent. It loses on retention and Premium value, because nothing new gives a subscriber a reason to pay.
- **Option 2** wins because it compounds the engine that already exists (path units, journeys, Leitner review, follow-through, Premium gates) and keeps every later option open.
- **Option 3** gains only on acquisition and scalability, and both gains are [HYP]. It pays for them with certain editorial cost, a new content model, brand ambiguity and the risk of losing trust with the faith audience.
- **Option 4** turns Wize into a quote library, which `vision.md` §1 says it is not.

**Sensitivity check:** Option 3 leads Option 2 only on acquisition and scalability, by one point each. Option 3 would draw level only if those two criteria carried about two-thirds of all the weight. No evidence supports that today.

---

## 5. Which user need Wize serves

| Need | Fit | Evidence |
| --- | --- | --- |
| (a) One meaningful proverb or lesson a day | **The way in.** It is what the daily session is built on. | Daily session, daily lesson [CODE] |
| (b) Practical wisdom through reflection, journaling and real-world application | **The core value, and the product's real job.** | Act follow-through, "Plans you tried", misreading and judgement items, scenarios never marked right or wrong, Leitner review, journeys that end in a takeaway [CODE] |
| (c) Exploring a broad library of traditions | **Works against the design.** | Principle 2, "no endless feeds"; the app rewards return visits and mastery, not browsing [CODE] |

(a) and (b) fit together naturally. (c) can only feed (b), as context inside a study, never as a surface to browse.

**What users would most likely gain from, in order [HYP]:**

1. Deeper application: scenarios for every study, plus courses that end in a practice.
2. Personalised paths: life-situation entry points.
3. More content within Proverbs, aimed first at the thin focus pools.
4. Deeper journaling insight from the user's own archive.
5. Optional comparison notes.

Content volume ranks third. It is necessary, but it does not differentiate.

---

## 6. Recommended content architecture

**Organise by life situation, not by source.** The user arrives with a situation, such as a hard conversation, money stress, a decision or anger. Proverbs answers it.

**Layers, from the daily view down:**

| Layer | What it is | Free or Premium | Status |
| --- | --- | --- | --- |
| **Today** | One proverb: read, practise, reflect, done | Free, always | Exists [CODE] |
| **Path** | Every study, in units | First unit, today's unit and 2 extra lessons a day free; all units Premium | Exists [CODE] |
| **Situations** | "I'm facing…" entry points (8–12) that lead to studies, scenarios and a journey | Free to enter. Courses inside are Premium. | New [HYP] |
| **Courses and programmes** | Multi-week guided programmes with a stated outcome: "31 days through Proverbs" (one chapter a day), "Proverbs 1–9: a parent's counsel", "Hard conversations", "Money and enough", plus seasonal ones (New Year; Lent/Advent if the owner chooses faith-forward) | **Premium.** This is the nameable content Premium lacks. One sampler course free. | New [HYP] |
| **Study depth** | Extra fields on a study: Hebrew word notes (16 studies already use this), and an optional **"Elsewhere in human wisdom"** note (Amenemope, Ahiqar; later Epictetus or Pirkei Avot). Each note is attributed to its text and translator, public domain, and labelled as interpretation. It is never quiz content at first. | Free (it is context, not a product) | New field [HYP] |
| **Your archive** | Journal, plans tried, themes over time, a yearly review worked out on the device | Journal free forever; insights and yearly review Premium | Partly exists [CODE] |

**Rules that keep the identity:**

- **Proverbs is the only primary source.** A comparison note never becomes a study, lesson or daily pick.
- **Every quote must be verbatim** from a named, licensed or public-domain translation, with its source shown. "Scripture" is used only for Scripture.
- **Never sort a screen by tradition.** Sort by situation, theme or course.
- **Each new format must reuse what exists:** studies, scenarios, journeys, the path and the learning record. A new format must not create a parallel catalogue.
- **If biblical wisdom books are added later,** widen `book` to a union. They join as courses and path units, not as a second daily rotation.

---

## 7. Priority list: top five, ranked by expected impact

| # | Improvement | Problem it solves | Why it ranks here | Tags |
| --- | --- | --- | --- | --- |
| 1 | **Premium courses: build 2 or 3 fully** ("31 days through Proverbs" first, then "Hard conversations") from existing and new studies | Premium has nothing a user can name | It answers "what am I paying for?". It reuses journeys, the path and the learning record. It carries to iOS, and the chapter reader already exists. | [CODE] gap · [HYP] value |
| 2 | **Grow Proverbs from 108 to about 200 studies,** aimed at the thinnest focus pools first (faith 24; the goal pools 46–59) | Focused users meet repeats within about 3 months | It is the cheapest retention fix, needs no change to the content model, and every study also feeds courses, review and the path | [CODE] |
| 3 | **Life-situation entry points** over studies, scenarios and courses | Acquisition and relevance for users who don't know Proverbs; serves need (b) | It speaks to both audiences without changing the source. It is mostly structure, not new writing. | [HYP] |
| 4 | **Scenarios for the other 58 studies** | Application is the core value, but only 50 of 108 studies have a scenario | Learning becomes active every day. Scenarios are the most "Wize" content type. | [CODE] |
| 5 | **Personal insight from the archive:** themes over time, plans tried by theme, and a yearly review, all worked out on the device | "It becomes more valuable with use" (§1.1) | This is the moat no competitor can copy. A natural Premium item. No AI needed. | [CODE] partial · [HYP] |

**Rejected from the top five:**

- Ecclesiastes or James: not yet; see the triggers in §10.
- Comparison notes: they are a validation test, not a priority.
- More translations: licensing blocks most of them.

---

## 8. What not to build

| Do not build | Why |
| --- | --- |
| **A "Chinese proverbs" bundle** | There is no canonical text, attribution is widespread and often wrong, and it breaks principle 5 ("do not overstate attribution or history"). The honest version (the Analects) is a different product. |
| **A Stoicism bundle (for now)** | It is a crowded niche led by specialists [EXT]. The public-domain translations are Victorian. It risks the faith audience's trust. At most it becomes a comparison note. |
| **Greek philosophy bundles** | Plato and Aristotle are argument, not aphorism, so they fit the daily loop poorly. |
| **Dhammapada or Tao Te Ching inside a partly faith-framed app** | The highest risk of mixing religions for one audience and of incoherence for the other. |
| **African, "world" or other proverb collections** | Attribution and representation risk; colonial-era sources. |
| **A tradition picker in onboarding, or mixed traditions in the daily rotation** | It makes Wize a buffet and breaks the one-line identity. |
| **An endless quote feed, "wisdom of the day" widgets from many sources, or user-generated public wisdom** | Principle 2 (no endless feeds); moderation, privacy and dilution of the editorial voice. A *private* "my own sayings" list is fine. |
| **AI-written studies to fill volume** | The editorial voice is the moat. Volume without the judgement and misreading layer is worse than none. |
| **Content-count marketing ("1,000+ proverbs")** | It invites the comparison Wize loses (YouVersion has 30,000+ free plans [EXT]) and sets the wrong expectation. |

---

## 9. Validation plan: the smallest tests first

All tests respect the privacy model: no in-app analytics without owner authorisation (`vision.md` §14).

| # | Test | Answers | Cost | Privacy |
| --- | --- | --- | --- | --- |
| 1 | **Audience framing test:** two store listings or landing pages, faith-forward and "practical ancient wisdom for modern decisions", the same app. Compare conversion. | The audience decision; acquisition cost by framing | Copy and screenshots only. Use App Store product page optimisation once on iOS, or a landing page with two links now. | No in-app tracking |
| 2 | **Keyword research:** search volume and competition for "proverbs", "bible study", "daily wisdom", "stoic", "journal" | Whether the subject limits acquisition | ~1–2 hours | None needed |
| 3 | **One course, built fully** ("31 days through Proverbs"), then 5–8 interviews and a TestFlight survey: "Would you pay for more like this?" | Whether depth makes Premium worth paying for | One run | Opt-in survey |
| 4 | **Comparison notes pilot:** 8–10 studies get an "Elsewhere in human wisdom" note, with an optional on-device "Was this useful?" answer that users can share in the survey. Interview 4 faith-forward and 4 secular users. | Whether there is any appetite for other traditions, and whether it costs trust | Half a run of writing | On device, opt-in |
| 5 | **Repeat-fatigue question:** when a proverb comes round again, an optional "Seen this before. Still useful?" (yes or no, stored on the device). Ask at day 60–90 in a TestFlight survey. | Whether repeats cause churn, and when to add the next book | Small | On device, opt-in |
| 6 | **Group demand:** send a printable journey guide to 5 small-group or youth leaders | Church and group channel (acquisition) | Writing only, no backend | None |

---

## 10. Decision triggers

The thresholds are starting hypotheses. Set the final numbers when the tests run.

**Add a second biblical wisdom book (Ecclesiastes or James) when both are true:**
- Proverbs has about 200 or more studies.
- Test 5 shows real fatigue: for example, 30% or more of "Seen this before?" answers say "not useful", or day-60+ testers say they are running out.

**Pilot one comparative Premium journey** ("Anger: Proverbs and Epictetus", Proverbs as the spine, opt-in, outside the daily rotation) **when all are true:**
- The owner chooses a "broad" or "both" audience.
- Test 4: most respondents rate the notes useful.
- No faith-forward interviewee objects.

**Stay strictly in Proverbs and drop the comparison notes when either is true:**
- Test 1: the faith-forward listing clearly out-converts the broad one (for example 1.5× or more).
- Christian testers object to the comparison notes.

**Reconsider adjacent bundles (Option 3) only when all are true:**
- Test 2 and test 1 show that "Proverbs" or "Bible" framing cannot acquire users at a viable cost, while a broad framing can.
- Secular testers keep using the app at least as well as faith-forward testers.
- Premium courses (test 3) are already converting.

Even then, prefer a **separate product or brand** built on the same engine over mixing traditions inside Wize.

**Change direction entirely only if:** courses and depth fail to convert in test 3 *and* retention is poor across both audiences. That would point to a problem with the loop, not with content breadth. Fix the loop first.

---

## Final recommendation and next actions

**Recommendation:** Option 2. Wize becomes the best way to *live* the Book of Proverbs, not a bigger library. It grows by depth (courses, situations, scenarios and the personal archive) and by more Proverbs. Breadth enters only as sourced comparison notes, and further only when the triggers fire.

**Why:**
- The real gaps are Premium content and focused-user repeats. Both are solved more cheaply and more safely inside Proverbs.
- Other traditions need a new content model and per-tradition expertise, and they risk the audience most likely to pay.
- Nothing shows that breadth drives retention or conversion.

**Next actions, in priority order:**
1. **Owner:** decide the audience framing (faith-forward, broad, or both). Use test 1 if unsure. Record it in `vision.md` §12.
2. Run keyword research (test 2). ~1–2 hours.
3. Build "31 days through Proverbs" as the first Premium course. Validate it with test 3.
4. Start a content batch aimed at the thinnest focus pools, with a scenario for each new study.
5. Write the comparison notes pilot on 8–10 studies (test 4), and add the optional repeat-fatigue question (test 5).
