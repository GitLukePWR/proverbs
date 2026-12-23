# Wize content standard

The rules for writing and revising Proverbs studies (`src/content/studies.ts`). They came from a four-lens audit of all 108 studies in December 2026: editorial quality, accuracy and provenance, learning and behaviour change, and a critical review. The results are in `docs/CONTENT-AUDIT.md`.

Hard limits are enforced by tests: `src/content/library.test.ts`, `exerciseContent.test.ts`, `judgement.test.ts`, `misreading.test.ts` and `contentQuality.test.ts`. Everything else is editorial judgement. A test can find a likely problem, but it cannot decide whether a lesson is wise.

**The aim:** every study is worth learning, remembering, reflecting on and applying. Depth comes from insight, not from length.

---

## 1. The proverb

- **Scripture text comes only from the WEB translation file.** It is never stored in a study and never paraphrased inside double quotes.
- **Anything in double quotes in a `judgement` is read as Scripture,** so it must be this study's own verse, word for word.
- **`meaning` and `context` may quote other verses** only with a reference, and only in exact WEB wording.
- **Never invent a proverb, a saying or an origin.**
- **Attribute by the book's own headings.** For example: "Chapter 30 opens with 'The words of Agur'". Don't write "Agur says" for verses whose authorship is debated.
- **Name the sections as `src/content/origins.ts` does:**
  - 1–9: the introduction (the opening poems);
  - 10:1–22:16: the proverbs of Solomon;
  - 22:17–24:22: the words of the wise;
  - 24:23–34: more sayings of the wise;
  - 25–29: proverbs of Solomon copied by Hezekiah's men;
  - 30: the words of Agur (where his words end is debated: 30:4, 6, 9 or 14);
  - 31:1–9: Lemuel;
  - 31:10–31: the woman of strength.
- **Accuracy rules for every field,** not only `context`:
  - **Claims about Hebrew** need a lexicon basis and a hedge word ("literally", "the word can mean"). Give one sense, not an etymology sermon. An understand prompt never depends on knowing Hebrew.
  - **Claims about "ancient readers" or "the ancient world"** need a specific anchor (a law, a text, a custom with a reference), or they come out.
  - **A cited verse must support the exact point it is cited for.** Read the whole verse.
  - **Write parallels with other ancient texts as "many scholars compare…",** with the relationship described as debated. Never imply copying.
- **Name God as the verse does.** Keep "Yahweh" where the verse or its explanation needs the personal name. Otherwise write "God".

## 2. Meaning ("In Today's Words")

**Length:** 45–85 words.

1. **Don't open by paraphrasing the verse or repeating the gist.** The user has just read both. Open with the mechanism, the image or a case.
2. **Say why the proverb holds,** not only what it says. Each meaning adds at least one thing the verse alone doesn't give:
   - the sense of a key word;
   - the image explained;
   - a link to the verse's context;
   - one sharp, ordinary case (work, home, money, friendship, conflict).
3. **One concrete case beats three abstract sentences.** Cases must be believable and must not assume the reader's circumstances: a car, savings, an office job, a supportive family, control of their hours, or children.
4. **Where readers genuinely disagree, say so in one clause** ("read in two ways…"). Don't build the meaning on only one reading.
5. **Don't put the caveat here as well.** Limits and misreadings belong in `judgement`. The meaning spends its words on insight.
6. **State faith claims as the text states them, then let `judgement` add the nuance.** Don't turn a promise about God into a psychological benefit. Don't stretch it into "everything happens for a reason" either.
7. **Two tests before it ships.** If the reader already understood the verse, does this teach them something they didn't know? Could it sit, nearly unchanged, under another proverb? A yes to the second means rewrite.
8. **Pick one angle per verse, not a formula:** the mechanism (why it works), a hidden consequence, a behavioural insight, a modern case, a misreading corrected, the trade-off, the long view, or the social effect. Vary the angle across a cluster.
9. **A word-study claim must be one the major lexicons support.** Hedge a contested reading ("may be") or leave it out.

## 3. Where it needs judgement (`judgement` + `misreading`)

- **Required only where a verse has a documented misuse:** it is quoted against people or read as a promise it doesn't make, and the misuse could cause harm or real misunderstanding. The audit named seven that lacked one: 3:5–6, 18:21, 17:17, 16:9, 29:25, 30:8–9 and 23:4–5.
- **Don't add one just to fill the field.** A note that repeats another study's caveat ("a pattern, not a guarantee") is repetition, not depth. Fix an overclaim in the meaning instead.
- **The `misreading` must be the natural over-reading:** what a reader is actually tempted to take from the verse.
- **One caveat, stated once per study.** It must not repeat a sentence or idea from the meaning, context or prompts.
- **Vary the opening.** "This is not…" or "This does not…" may open a note only when nothing better fits.
- **Safety text is never softened or shortened:** abuse, violence, the rod, covering wrongdoing.
- **Keep modern pastoral and safeguarding positions as application** ("Today…", "This must never be used to…"). Don't present them as what the ancient text intended.
- **`misreading`:** one tempting over-reading that the note corrects, in one sentence of 40–140 characters, in UK spelling, never quoting the verse.

## 4. Background (`context`)

- **Background only:** history, language, literary links or cross-references.
- **No advice or pastoral hedges.** Those belong in `judgement`. Statements of scholarly uncertainty ("translations vary", "scholars differ") are accuracy, and they belong here.
- **Add background only where it lights up this exact verse.** For example, the "wings" image and the boundary stones in the words of the wise. Section-level background already lives in `origins.ts`.

## 5. Live It Today (`practice`)

**Length:** at most 40 words, or 55 where a protected safety clause needs the room. One action.

1. **The paste test:** the practice uses something only this verse has, such as its image, key word or contrast. If it could sit under another study without anyone noticing, rewrite it.
2. **No two studies share a core action,** least of all studies in the same cluster (see §8).
3. **It must be doable today, by anyone:** free, short and private unless the verse is about another person. Where it depends on circumstances, offer both branches ("If you care for children… If not…").
4. **It must not contradict the study's own judgement note.**
5. **Where the verse's move is toward God** (trust, commit, pray, refuge, fear of Yahweh), the action keeps that move, stated plainly and not preached. Don't force God into actions on justice or ethics verses.
6. **No stock wellness or productivity moves** unless the verse calls for them: three slow breaths, a gratitude list, deep-work blocks, deleting apps.

## 6. Journal prompts

Each prompt ends "?" and has at most 30 words. Ask one question; a second is allowed only when it deepens the first, not when it is a yes/no follow-up.

**Each prompt has its own job:**

| Prompt | Its job | Rules |
| --- | --- | --- |
| **Understand** | Think about the idea itself | It can't be answered by copying a sentence from the meaning. Good moves: a tension, a "why this image?", a comparison, a case where it fails. |
| **Reflect** | Notice it in your own life | Open, not yes/no. Never presume the user's circumstances (children, a boss, a loyal friend, an addiction, an enemy): offer it conditionally ("If…", "Think of a time…"). Never demand disclosure or ask the user to relive a humiliation. Where confession is the verse's own move (28:13), ask about what makes it hard, not what was done. |
| **Act** | Decide something | Name a decision only this verse supplies: who, when, what words, what to stop. Its time frame fits the action ("next time…", "today", "this month"); it isn't "this week" by habit. It must not repeat the practice. |

**Across the library** (tracked by ratchet tests, as alarms, not targets): the counts of act prompts that open "What is one" and that end "this week?" may only fall. A rewrite must not swap one stock opener or ending for another.

## 7. Gist and keyword

- **Gist:** 30–100 characters, ideally under 90, one plain line, never quoting the verse.
  - It must not copy the meaning's first sentence.
  - It leads with what is unique to this verse, so that gists in the same cluster can be told apart in a multiple-choice question.
  - Changing a gist can change which gists are confusable (`src/content/confusableGists.ts`), so re-check that list.
- **Keyword:** a meaning-carrying word that appears exactly once in the verse, with three distractors that are not in the verse and would change its meaning.

## 8. Clusters: depth without repetition

Many proverbs teach neighbouring lessons. Meeting several of them should add understanding, not repeat advice. **Each member of a cluster pulls one lever, and its practice and prompts use that lever only:**

The lever should appear in the meaning as well as in the actions.

| Cluster | Levers |
| --- | --- |
| **Words** | Harvest over time (18:21); speed and repair (12:18); habitually gracious speech (16:24); timing (25:11); honesty as respect (24:26); noticing the weighed-down person (12:25); tone in conflict (15:1). |
| **Restraint and listening** | Hear the whole thing (18:13); leave out the unneeded comment (17:28); draw others out (20:5); whether to engage at all (26:4–5). |
| **Other people's quarrels** | Don't carry the story (26:20); don't jump in (26:17); don't judge from one side (18:17); discord as something God hates (6:16–19); the verdict itself (17:15). |
| **Anger** | Understanding (14:29); strength ruled, not suppressed (16:32); selective expression (29:11); letting a small offence go (19:11); not replaying old wrongs (10:12); contagion (22:24–25); stopping the pressing (30:32–33). |
| **Self-control** | Self-control beyond temper: impulses, spending, appetite (25:28). |
| **Correction** | Reverence as the root (1:7); the knowledge inside criticism (12:1); whether someone can hear it (9:8); God's correction as love (3:11–12); the faithful wound (27:6); mutual sharpening (27:17); your own repeated mistake (26:11). |
| **Counsel and self-deception** | Everyone feels right (12:15); the right advisers (15:22); follow the path to its end (14:12); motives (16:2); knowledge before zeal (19:2); checking claims (14:15); acting on warnings (22:3). |
| **Pride** | Confidence that stops listening (16:18); "I don't know" (11:2); letting others praise you (27:2); certainty about tomorrow (27:1). |
| **Diligence** | No overseer (6:6–8); quality of effort (10:4); small postponements (24:33–34); slackness harms others (18:9); talk instead of work (14:23); fantasy instead of your own ground (12:11); craft (22:29); planning versus haste (21:5); knowing your flocks (27:23–24); foundations first (24:27). |
| **Money** | Honest, gradual gain (13:11); hurry to be rich (28:20); wealth as a life goal (23:4–5); whom your income costs (16:8); integrity over wealth (28:6); name over wealth (22:1); praying for enough (30:8–9); peace over plenty (15:16–17); wisdom over possessions (8:11); debt as power (22:7). |
| **Generosity** | The arithmetic of open hands (11:24–25); lending to God (19:17); firstfruits (3:9–10); good already owed (3:27); hearing the cry (21:13). |
| **Justice** | The poor and their Maker (14:31); exploiting weakness (22:22–23); quiet encroachment (23:10–11); knowing the cause of the poor (29:7); a voice that doesn't speak over (31:8–9); refusing wilful ignorance (24:11–12); honest measures (11:1); a clear head when others depend on you (31:4–5). |
| **Hidden wrong** | Keeping stories straight (10:9); confess and renounce (28:13); fear as a signal (28:1); living openly before God (5:21); doing the truth (12:22). |
| **Trusting God** | Whole-hearted trust (3:5–6); roll the weight and still work (16:3); plan freely, hold steps open (16:9); refuge in God's character, "the name" (18:10); a promise held, "every word" (30:5); approval versus trust (29:25); wisdom asked for (2:6). |
| **Company** | Steadiness across seasons (17:17); depth over number (18:24); influence by proximity (13:20). |
| **Enemies** | Refusing revenge (20:22); active kindness (25:21–22); inner gloating (24:17–18). |
| **Inner life** | What you let in (4:23); envy (14:30); joy (17:22); waiting (13:12). |
| **Drink** | Being led astray yourself (20:1); responsibility to others (31:4–5). |

## 9. Voice

Clear, grounded, modern, honest and warm, in UK spelling. It reads like a thoughtful teacher, not a motivational poster and not a commentary.

**Avoid:**
- **Stock closers:** "sets you free", "what matters most", "open hands", "real friends", "safe space".
- **Therapy and self-help vocabulary:** "process" (feelings), "healthy way", "self-care", "toxic", "mindset", "show up", "lean into", "unpack", "journey".
- **Intensifiers:** "genuinely", "truly", "deeply".
- **More than one "This is not X; it is Y" per study.**
- **Opening a meaning with "In the ancient world".**
- **Outcome claims stated as certain.** Use "often" and "tends to"; never "usually ends" or "rarely lasts".
- **No clinical or psychological claims.** Never present an emotion verse as medical advice.

## 10. When revising

- **Preserve what is strong.** Don't rewrite good text for consistency of wording.
- **Edit what is substantive.** That covers accuracy, safety, softened faith content, a missing or wrong misreading, or a duplicate that breaks §8. Fix a stylistic tic (an opener, a stock phrase) only when that field is already being rewritten for a substantive reason.
- **For a duplicated pair, change one member,** the weaker one, not both.
- **Keep linked scenarios consistent** with any revised meaning.
- **A changed gist must be re-checked** against the confusable groups in `src/content/confusableGists.ts`.
- **Never change a study's `id`, reference or position.** Journal entries snapshot the text and prompts they answered, so revised wording never changes a past entry.
- **Protected text that must survive any revision:**
  - the safety and limits text in 13:24 (the rod), 25:21–22, 10:12, 26:20, 17:15, 22:24–25, 15:1 and 12:25;
  - the concrete cases in 26:4–5, 11:1, 14:31, 16:8, 13:12, 31:30, 30:32–33, 26:17 and 16:3 ("roll");
  - the judgement notes in 18:13, 31:8–9, 21:5, 13:12, 22:1, 26:11, 18:17, 10:4, 19:11, 27:6 and 24:16;
  - the vision correction in the context of 29:18;
  - the explicit faith content of 3:5–6, 1:7, 20:22, 3:11–12, 19:17, 30:5, 3:9–10 and 18:10.
- **A revision must not make a field longer** unless the problem was that it was too thin.

## 11. Practice questions (`content/questions/`)

Practice is where the proverb gets thought about, not repeated. If someone could answer by finding the option that sounds most like the verse, the question isn't finished.

| Part | What it asks | How to write it |
| --- | --- | --- |
| `why` | Why it holds: the mechanism, the odd word, the order, the picture | One `right` reason; one `near` miss that a careful reader might fall for; two `wrong`. `because` adds something the answer didn't say. |
| `weigh` | What you would say back to a person | `says` is something a real person says: a misuse, a doubt, or shame. `best` is kind and accurate. One of the `others` over-applies the proverb and the other throws it out. |
| `scenes` | Whether an everyday scene is what the proverb is about | Three scenes, one or two of which fit. The ones that don't must *look* as if they do. Each `note` says why in a line. |
| `moment` | Which proverb a moment calls for | A situation, never using the verse's own words. Add studies that could fairly answer it to `momentClashes.ts`. |
| `yours` | Where the learner is with it | Only for studies with no scenario. Three honest answers, none of them the good one. Each `reply` is a small thing to try. |

- **Never repeat the verse or the gist** as an answer. The lesson has just shown both.
- **The answer can't be guessed from its shape.** Keep options close in length, and don't let the right one be the longest as a habit. Make wrong answers things people really say, not jokes.
- **Never blame the person who is hurting.** Where a proverb is used against people (poverty, illness, debt, relapse, abuse, anxiety, a child who has walked away), `weigh` is the place to say so. Point to real help: a doctor, debt advice, a domestic abuse service, the police.
- **“Double quotes” hold this study's own verse, word for word.** Speech and everything else takes ‘single quotes’.
- **Everything in §8 and §9 applies.** So does the protected safety text in §10.
