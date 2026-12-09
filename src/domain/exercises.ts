import type { Attempt, ExerciseKind } from './learning';
import type { OriginSection } from './origins';
import { displayOptions } from './scenarios';
import type { DateKey, Proverb, Scenario, TopicId } from './types';

/**
 * The exercise engine: builds a short lesson for one proverb and grades the
 * answers. Pure and deterministic: the same inputs always give the same
 * lesson, so a lesson can be rebuilt after a reload and tested exhaustively.
 * The content it draws on is passed in (see `content/lessons.ts`), so this
 * module never imports the library itself.
 *
 * A lesson moves through three phases, in this order:
 * 1. **Understand**: what the proverb means (`meaning`), then, in a seeded
 *    order, where it comes from (`origin`) and what it does not say
 *    (`misreading`).
 * 2. **Recall**: fill the missing word (`complete`), match proverbs to their
 *    meanings (`match`), pick the proverb for a meaning (`meaning` in the
 *    `gist-to-verse` direction) and up to two review items, in a seeded
 *    order that always opens with an item about the lesson's proverb.
 * 3. **Apply**: the proverb's Wisdom in Action scenario (`apply`), a
 *    judgement call that is never marked right or wrong.
 */

/* ------------------------------------------------------------------ */
/* Inputs                                                              */
/* ------------------------------------------------------------------ */

/** What the engine needs from the content library. */
export interface ExerciseLibrary {
  /** Every study, resolved in one translation. Order must be stable. */
  studies: readonly Proverb[];
  /** IDs of studies whose gists are too close to `id`'s to be its wrong answers. */
  confusableWith(id: string): readonly string[];
  /** The section of the book containing a verse. */
  originFor(chapter: number, verse: number): OriginSection | undefined;
  /** Wisdom in Action scenarios linked to a study. */
  scenariosFor(proverbId: string): readonly Scenario[];
}

/**
 * How demanding a lesson is (chosen by `chooseDifficulty` in `domain/difficulty.ts`).
 *
 * | | 1 (gentle) | 2 (standard) | 3 (stretching) |
 * | --- | --- | --- | --- |
 * | Meaning options | 3 | 4 | 4 |
 * | Meaning distractors | 2 that share no topic with the proverb | 2 sharing a topic + 1 that shares none | 3 sharing a topic, most shared topics first |
 * | Match pairs | 3, partners share no topic | 4: 2 partners share a topic, 1 does not | 4, all partners share a topic |
 * | Word bank | word + 2 distractors | word + 3 | word + 3 |
 * | Extra "which proverb says this?" item | only to reach 5 items | only to reach 5 items | always |
 *
 * Wherever a preferred pool is too small, the rest is filled from the other
 * studies, so every study yields a full lesson at every level. Distractors
 * are never confusable with the right answer (see `confusableGists.ts`).
 */
export type Difficulty = 1 | 2 | 3;
export const DIFFICULTIES: readonly Difficulty[] = [1, 2, 3];

export interface LessonRequest {
  proverbId: string;
  /** Any number or string. Different seeds vary the order and the distractors. */
  seed: number | string;
  difficulty: Difficulty;
  /** Proverbs due for review (S6 supplies these). At most two are used. */
  reviewProverbIds?: readonly string[];
  /** Proverbs the learner already knows; preferred as partners in `match`. */
  learnedProverbIds?: readonly string[];
}

/**
 * A seed that starts with this builds the lesson without its origin item.
 * Most studies share one part of the book (Proverbs 10:1–22:16), so its one
 * question would otherwise come back in nearly every lesson. The lesson id
 * carries the seed, so the lesson can always be rebuilt from its id alone.
 */
export const ORIGIN_KNOWN_PREFIX = 'origin-known:';

/** The fewest and most items a lesson holds. */
export const MIN_LESSON_ITEMS = 5;
export const MAX_LESSON_ITEMS = 8;
/** The most review items mixed into one lesson. */
export const MAX_REVIEW_ITEMS = 2;

/* ------------------------------------------------------------------ */
/* Items                                                               */
/* ------------------------------------------------------------------ */

export type ExerciseType = 'meaning' | 'match' | 'complete' | 'origin' | 'misreading' | 'apply';
export type LessonPhase = 'understand' | 'recall' | 'apply';

/** One option in a multiple-choice item. */
export interface ChoiceOption {
  id: string;
  text: string;
  /** A Scripture reference shown with the option, e.g. "Proverbs 15:1". */
  reference?: string;
}

interface ItemBase {
  /** Stable within a lesson, e.g. `meaning:prov-15-1`. */
  id: string;
  type: ExerciseType;
  /** The study the item practises. */
  proverbId: string;
  phase: LessonPhase;
  /** True for items brought in from `reviewProverbIds`. */
  review: boolean;
  /** The question, in plain words. */
  prompt: string;
}

/**
 * Multiple choice about what a proverb means. `verse-to-gist`: the verse is
 * shown and the learner picks its gist. `gist-to-verse`: a gist is shown and
 * the learner picks the proverb that says it.
 */
export interface MeaningItem extends ItemBase {
  type: 'meaning';
  direction: 'verse-to-gist' | 'gist-to-verse';
  /** The reference shown with the stem, or null when it would give the answer away. */
  reference: string | null;
  /** The verse text (`verse-to-gist`) or a gist (`gist-to-verse`). */
  stem: string;
  /** Option ids are study ids. */
  options: ChoiceOption[];
  answerId: string;
  explanation: string;
}

export interface MatchPair {
  proverbId: string;
  reference: string;
  /**
   * The verse's opening words, with the study's `complete` keyword masked so
   * no item gives away a word another item asks for, e.g. "A ___ answer
   * turns away…".
   */
  opening: string;
  gist: string;
}

/** Match each proverb (left) to its gist (right). The answer maps proverb id → option id. */
export interface MatchItem extends ItemBase {
  type: 'match';
  /** Proverbs in display order. */
  pairs: MatchPair[];
  /** Gists in their own display order. Option ids are the study ids they belong to. */
  options: ChoiceOption[];
}

/** The verse with one word missing, and a word bank. `before + answer + after` is the exact verse text. */
export interface CompleteItem extends ItemBase {
  type: 'complete';
  reference: string;
  before: string;
  after: string;
  /** The missing word, exactly as it appears in the verse. */
  answer: string;
  /** The answer and its distractors, in display order, cased to fit the gap. */
  bank: string[];
  explanation: string;
}

/** The question from the section of the book that holds the proverb. */
export interface OriginItem extends ItemBase {
  type: 'origin';
  reference: string;
  sectionId: string;
  sectionTitle: string;
  options: ChoiceOption[];
  answerId: string;
  explanation: string;
}

/**
 * "Does the proverb say this?" Seeded: usually the statement is the study's
 * tempting over-reading (answer No); sometimes it is the study's gist
 * (answer Yes), so the answer is never predictable.
 */
export interface MisreadingItem extends ItemBase {
  type: 'misreading';
  reference: string;
  /** The verse text, so the learner can check the claim against it. */
  verse: string;
  /** The claim to judge. */
  statement: string;
  /** Where the statement comes from: the study's `misreading` (No) or its `gist` (Yes). */
  claim: 'misreading' | 'gist';
  options: ChoiceOption[];
  answerId: typeof MISREADING_YES | typeof MISREADING_NO;
  /** Built on the study's judgement note. */
  explanation: string;
}

export interface ApplyOption extends ChoiceOption {
  detail: string;
  /** What this choice tends to lead to; shown once it is chosen. */
  feedback: string;
}

/** A Wisdom in Action scenario. A judgement call: never right or wrong. */
export interface ApplyItem extends ItemBase {
  type: 'apply';
  reference: string;
  scenarioId: string;
  title: string;
  situation: string;
  /** Options in the same order as the Wisdom in Action screen. */
  options: ApplyOption[];
  wiserPath: string;
  connection: string;
}

export type ExerciseItem = MeaningItem | MatchItem | CompleteItem | OriginItem | MisreadingItem | ApplyItem;

export interface Lesson {
  /** Stable for the same request, e.g. `lesson:prov-15-1:2:42`. */
  id: string;
  proverbId: string;
  difficulty: Difficulty;
  items: ExerciseItem[];
}

export const MISREADING_YES = 'yes';
export const MISREADING_NO = 'no';

export const PROMPTS = {
  meaning: 'Which line best captures this proverb?',
  meaningReverse: 'Which proverb says this?',
  match: 'Match each proverb to its meaning.',
  complete: 'Complete the proverb.',
  misreading: 'Does the proverb say this?',
} as const;

/* ------------------------------------------------------------------ */
/* Seeded randomness                                                   */
/* ------------------------------------------------------------------ */

function hashText(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

type Random = () => number;

/** Mulberry32: a small, fast, well-spread seeded generator. */
function seededRandom(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], random: Random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Choosing distractors and partners                                  */
/* ------------------------------------------------------------------ */

const sharedTopics = (a: readonly TopicId[], b: readonly TopicId[]) => a.filter((t) => b.includes(t)).length;

/** How many picks should share a topic with the target, and how many should not. */
const TOPIC_QUOTA: Readonly<Record<Difficulty, { sharing: number; other: number }>> = {
  1: { sharing: 0, other: 2 },
  2: { sharing: 2, other: 1 },
  3: { sharing: 3, other: 0 },
};

/**
 * Pick other studies to stand beside `target` (as wrong answers or match
 * partners). Never the target, never confusable with it, and with
 * `mutuallyDistinct` never confusable with each other. Topic preferences
 * follow `TOPIC_QUOTA`; shortfalls are filled from any remaining study.
 */
function pickCompanions(
  library: ExerciseLibrary,
  target: Proverb,
  difficulty: Difficulty,
  random: Random,
  options: { mutuallyDistinct: boolean; prefer?: ReadonlySet<string> },
): Proverb[] {
  const quota = TOPIC_QUOTA[difficulty];
  const blocked = new Set([target.id, ...library.confusableWith(target.id)]);
  const shuffled = shuffle(
    library.studies.filter((s) => !blocked.has(s.id)),
    random,
  );
  const rank = (s: Proverb) => (options.prefer?.has(s.id) ? 0 : 1);
  // Stable sorts after a seeded shuffle: preferences decide, the seed breaks ties.
  const sharing = shuffled
    .filter((s) => sharedTopics(s.topics, target.topics) > 0)
    .sort((a, b) => rank(a) - rank(b) || (difficulty === 3 ? sharedTopics(b.topics, target.topics) - sharedTopics(a.topics, target.topics) : 0));
  const other = shuffled.filter((s) => sharedTopics(s.topics, target.topics) === 0).sort((a, b) => rank(a) - rank(b));

  const picked: Proverb[] = [];
  const fits = (s: Proverb) =>
    !picked.includes(s) && (!options.mutuallyDistinct || picked.every((p) => !library.confusableWith(p.id).includes(s.id)));
  const take = (pool: readonly Proverb[], count: number) => {
    for (const s of pool) {
      if (count <= 0) return;
      if (fits(s)) {
        picked.push(s);
        count--;
      }
    }
  };
  take(sharing, quota.sharing);
  take(other, quota.other);
  const wanted = quota.sharing + quota.other;
  take(difficulty === 1 ? [...other, ...sharing] : [...sharing, ...other], wanted - picked.length);
  if (picked.length < wanted) throw new Error(`Not enough distinct studies to pair with ${target.id}`);
  return picked;
}

/* ------------------------------------------------------------------ */
/* Text helpers                                                        */
/* ------------------------------------------------------------------ */

/** The first words of a verse, ending in an ellipsis unless the verse is that short. */
export function openingWords(text: string, count = 5): string {
  const words = text.trim().split(/\s+/);
  if (words.length <= count + 1) return text.trim();
  return `${words.slice(0, count).join(' ').replace(/[\p{P}]+$/u, '')}…`;
}

/** The blank shown in place of a hidden word. */
export const BLANK = '___';

/**
 * The opening words of a study's verse with its keyword masked, so showing
 * the opening never gives away the answer to a `complete` item.
 */
export function maskedOpening(study: Pick<Proverb, 'text' | 'keyword'>, count = 5): string {
  const { before, after } = blankWord(study.text, study.keyword.word);
  return openingWords(`${before}${BLANK}${after}`, count);
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Split `text` around the single whole-word, case-insensitive match of `word`. */
export function blankWord(text: string, word: string): { before: string; answer: string; after: string } {
  const pattern = new RegExp(`(?<![\\p{L}])${escapeRegExp(word)}(?![\\p{L}])`, 'giu');
  const matches = [...text.matchAll(pattern)];
  const match = matches[0];
  if (matches.length !== 1 || match === undefined || match.index === undefined) {
    throw new Error(`"${word}" must appear exactly once in the verse`);
  }
  return { before: text.slice(0, match.index), answer: match[0], after: text.slice(match.index + match[0].length) };
}

/** Give `word` the same initial case as `model`. */
function caseLike(word: string, model: string): string {
  const first = model.charAt(0);
  const upper = first === first.toUpperCase() && first !== first.toLowerCase();
  return (upper ? word.charAt(0).toUpperCase() : word.charAt(0).toLowerCase()) + word.slice(1);
}

/* ------------------------------------------------------------------ */
/* Item builders                                                       */
/* ------------------------------------------------------------------ */

interface BuildContext {
  library: ExerciseLibrary;
  difficulty: Difficulty;
  random: Random;
  review: boolean;
}

function meaningItem(target: Proverb, ctx: BuildContext): MeaningItem {
  const distractors = pickCompanions(ctx.library, target, ctx.difficulty, ctx.random, { mutuallyDistinct: false });
  const options = shuffle([target, ...distractors], ctx.random).map((s) => ({ id: s.id, text: s.gist }));
  return {
    id: `meaning:${target.id}`,
    type: 'meaning',
    direction: 'verse-to-gist',
    proverbId: target.id,
    phase: ctx.review ? 'recall' : 'understand',
    review: ctx.review,
    prompt: PROMPTS.meaning,
    reference: target.reference,
    stem: target.text,
    options,
    answerId: target.id,
    explanation: `${target.reference} in a line: ${target.gist}`,
  };
}

function reverseMeaningItem(target: Proverb, ctx: BuildContext): MeaningItem {
  const distractors = pickCompanions(ctx.library, target, ctx.difficulty, ctx.random, { mutuallyDistinct: false });
  const options = shuffle([target, ...distractors], ctx.random).map((s) => ({
    id: s.id,
    text: maskedOpening(s),
    reference: s.reference,
  }));
  return {
    id: `meaning-reverse:${target.id}`,
    type: 'meaning',
    direction: 'gist-to-verse',
    proverbId: target.id,
    phase: 'recall',
    review: ctx.review,
    prompt: PROMPTS.meaningReverse,
    reference: null,
    stem: target.gist,
    options,
    answerId: target.id,
    explanation: `${target.reference}: ${target.text}`,
  };
}

function matchItem(target: Proverb, ctx: BuildContext, learned: ReadonlySet<string>): MatchItem {
  const partners = pickCompanions(ctx.library, target, ctx.difficulty, ctx.random, { mutuallyDistinct: true, prefer: learned });
  const all = [target, ...partners];
  const pairs = shuffle(all, ctx.random).map((s) => ({
    proverbId: s.id,
    reference: s.reference,
    opening: maskedOpening(s),
    gist: s.gist,
  }));
  const options = shuffle(all, ctx.random).map((s) => ({ id: s.id, text: s.gist }));
  return {
    id: `match:${target.id}`,
    type: 'match',
    proverbId: target.id,
    phase: 'recall',
    review: ctx.review,
    prompt: PROMPTS.match,
    pairs,
    options,
  };
}

function completeItem(target: Proverb, ctx: BuildContext): CompleteItem {
  const { before, answer, after } = blankWord(target.text, target.keyword.word);
  const count = ctx.difficulty === 1 ? 2 : 3;
  const distractors = shuffle(target.keyword.distractors, ctx.random)
    .slice(0, count)
    .map((w) => caseLike(w, answer));
  return {
    id: `complete:${target.id}`,
    type: 'complete',
    proverbId: target.id,
    phase: 'recall',
    review: ctx.review,
    prompt: PROMPTS.complete,
    reference: target.reference,
    before,
    after,
    answer,
    bank: shuffle([answer, ...distractors], ctx.random),
    explanation: `${target.reference}: ${target.text}`,
  };
}

const ORIGIN_OPTION_IDS = ['a', 'b', 'c'] as const;

function originItem(target: Proverb, ctx: BuildContext): OriginItem {
  const section = ctx.library.originFor(target.chapter, target.verseStart);
  if (!section) throw new Error(`No origin section for ${target.id}`);
  const { question } = section;
  const order = shuffle([0, 1, 2], ctx.random);
  return {
    id: `origin:${target.id}`,
    type: 'origin',
    proverbId: target.id,
    phase: 'understand',
    review: ctx.review,
    prompt: question.prompt,
    reference: target.reference,
    sectionId: section.id,
    sectionTitle: section.title,
    // Shuffled by seed; ids follow display order (a, b, c).
    options: order.map((i, position) => ({ id: ORIGIN_OPTION_IDS[position] as string, text: question.options[i] as string })),
    answerId: ORIGIN_OPTION_IDS[order.indexOf(question.answerIndex)] as string,
    explanation: question.explanation,
  };
}

function misreadingItem(target: Proverb, ctx: BuildContext): MisreadingItem | null {
  if (!target.misreading || !target.judgement) return null;
  // One in three asks about the gist, so "No" is not a safe guess.
  const truthful = ctx.random() < 1 / 3;
  return {
    id: `misreading:${target.id}`,
    type: 'misreading',
    proverbId: target.id,
    phase: 'understand',
    review: ctx.review,
    prompt: PROMPTS.misreading,
    reference: target.reference,
    verse: target.text,
    statement: truthful ? target.gist : target.misreading,
    claim: truthful ? 'gist' : 'misreading',
    options: [
      { id: MISREADING_YES, text: 'Yes' },
      { id: MISREADING_NO, text: 'No' },
    ],
    answerId: truthful ? MISREADING_YES : MISREADING_NO,
    explanation: truthful ? `Yes: that is the heart of ${target.reference}. ${target.judgement}` : target.judgement,
  };
}

function applyItem(target: Proverb, ctx: BuildContext): ApplyItem | null {
  const scenarios = ctx.library.scenariosFor(target.id);
  if (scenarios.length === 0) return null;
  const scenario = scenarios[Math.floor(ctx.random() * scenarios.length)] as Scenario;
  return {
    id: `apply:${target.id}:${scenario.id}`,
    type: 'apply',
    proverbId: target.id,
    phase: 'apply',
    review: ctx.review,
    prompt: scenario.question,
    reference: target.reference,
    scenarioId: scenario.id,
    title: scenario.title,
    situation: scenario.situation,
    options: displayOptions(scenario).map((o) => ({ id: o.id, text: o.label, detail: o.detail, feedback: o.feedback })),
    wiserPath: scenario.wiserPath,
    connection: scenario.connection,
  };
}

/* ------------------------------------------------------------------ */
/* Lesson builder                                                      */
/* ------------------------------------------------------------------ */

/** Order items so the lesson opens with one about the lesson's proverb, the rest seeded. */
function seededOrder(items: readonly ExerciseItem[], random: Random): ExerciseItem[] {
  const shuffled = shuffle(items, random);
  const firstOwn = shuffled.findIndex((i) => !i.review);
  if (firstOwn > 0) shuffled.unshift(...shuffled.splice(firstOwn, 1));
  return shuffled;
}

/**
 * Build a lesson of 5–8 items for one proverb (see the module comment for
 * the order and `Difficulty` for what each level changes). Throws if the
 * proverb is unknown.
 */
export function buildLessonFrom(library: ExerciseLibrary, request: LessonRequest): Lesson {
  const { proverbId, seed, difficulty } = request;
  const byId = new Map(library.studies.map((s) => [s.id, s]));
  const target = byId.get(proverbId);
  if (!target) throw new Error(`Unknown proverb ${proverbId}`);
  if (!DIFFICULTIES.includes(difficulty)) throw new Error(`Unknown difficulty ${String(difficulty)}`);

  const random = seededRandom(hashText(`${String(seed)}|${proverbId}|${difficulty}`));
  const own: BuildContext = { library, difficulty, random, review: false };
  const learned = new Set(request.learnedProverbIds ?? []);

  const understand: ExerciseItem[] = [meaningItem(target, own)];
  // Whether the learner already answered this part of the book's origin question (see ORIGIN_KNOWN_PREFIX).
  const originKnown = String(seed).startsWith(ORIGIN_KNOWN_PREFIX);
  const later = [originKnown ? null : originItem(target, own), misreadingItem(target, own)].filter((i): i is OriginItem | MisreadingItem => i !== null);
  understand.push(...shuffle(later, random));

  const recall: ExerciseItem[] = [completeItem(target, own), matchItem(target, own, learned)];
  const apply = applyItem(target, own);
  const ownCount = () => understand.length + recall.length + (apply ? 1 : 0);
  if (difficulty === 3 || ownCount() < MIN_LESSON_ITEMS) recall.push(reverseMeaningItem(target, own));

  const reviewIds = [...new Set(request.reviewProverbIds ?? [])].filter((id) => id !== proverbId && byId.has(id));
  const reviewRoom = Math.min(MAX_REVIEW_ITEMS, MAX_LESSON_ITEMS - ownCount());
  for (const id of reviewIds.slice(0, reviewRoom)) {
    const study = byId.get(id) as Proverb;
    const ctx: BuildContext = { library, difficulty, random, review: true };
    recall.push(random() < 0.5 ? completeItem(study, ctx) : meaningItem(study, ctx));
  }

  const items = [...understand, ...seededOrder(recall, random), ...(apply ? [apply] : [])];
  return { id: lessonIdFor(proverbId, difficulty, seed), proverbId, difficulty, items };
}

/** A lesson's id: `lesson:<proverb>:<difficulty>:<seed>`. Its answers are recorded against it. */
export const lessonIdFor = (proverbId: string, difficulty: Difficulty, seed: number | string) => `lesson:${proverbId}:${difficulty}:${String(seed)}`;

/**
 * A review: one item for each proverb, in the order given (the most in need
 * of review first, so leaving early still covers the most important). The
 * item type follows how well the proverb is known, chosen by seed among the
 * types that suit it:
 *
 * | Box | Item types |
 * | --- | --- |
 * | 0–1 (learning, or just missed) | choose the line that captures it |
 * | 2–3 | that, or fill the missing word |
 * | 4–6 | fill the missing word, or which proverb says this? |
 *
 * One item a proverb means a right answer moves it up one box and a miss
 * sends it back to box 1, exactly as the scheduler intends. Unknown and
 * repeated proverbs are left out, so a review built after content changes
 * still works. Pure and seeded: the same request always gives the same review.
 */
export interface ReviewRequest {
  /** The review's id; it becomes the lesson id, so answers are recorded against it. */
  id: string;
  /** In order, each with its current box. */
  proverbs: readonly { proverbId: string; box: number }[];
  seed: number | string;
  difficulty: Difficulty;
}

export function buildReviewFrom(library: ExerciseLibrary, request: ReviewRequest): Lesson {
  const { id, seed, difficulty } = request;
  if (!DIFFICULTIES.includes(difficulty)) throw new Error(`Unknown difficulty ${String(difficulty)}`);
  const byId = new Map(library.studies.map((s) => [s.id, s]));
  const random = seededRandom(hashText(`${String(seed)}|review|${difficulty}`));
  const ctx: BuildContext = { library, difficulty, random, review: true };
  const seen = new Set<string>();
  const items: ExerciseItem[] = [];
  for (const { proverbId, box } of request.proverbs) {
    const study = byId.get(proverbId);
    if (!study || seen.has(proverbId)) continue;
    seen.add(proverbId);
    const harder = random() < 0.5;
    const item =
      box <= 1
        ? meaningItem(study, ctx)
        : box <= 3
          ? harder
            ? completeItem(study, ctx)
            : meaningItem(study, ctx)
          : harder
            ? reverseMeaningItem(study, ctx)
            : completeItem(study, ctx);
    items.push({ ...item, phase: 'recall' });
  }
  return { id, proverbId: items[0]?.proverbId ?? '', difficulty, items };
}

/* ------------------------------------------------------------------ */
/* Grading                                                             */
/* ------------------------------------------------------------------ */

/** An option id, a bank word (for `complete`), or proverb id → option id (for `match`). */
export type ExerciseAnswer = string | Readonly<Record<string, string>>;

export interface GradeResult {
  /** Right or wrong; `null` for judgement calls (`apply`), which are never either. */
  correct: boolean | null;
  /** The right answer in words, or null where there is none (`apply`). */
  correctAnswer: string | null;
  /** Always present: why the answer is what it is, or what the choice leads to. */
  explanation: string;
}

const optionText = (options: readonly ChoiceOption[], id: string) => {
  const option = options.find((o) => o.id === id);
  if (!option) throw new Error(`Unknown option ${id}`);
  return option;
};

function expectChoice(answer: ExerciseAnswer, options: readonly ChoiceOption[]): string {
  if (typeof answer !== 'string') throw new Error('Expected an option id');
  optionText(options, answer);
  return answer;
}

/** Grade an answer. Throws on an answer the item could not have offered. */
export function grade(item: ExerciseItem, answer: ExerciseAnswer): GradeResult {
  switch (item.type) {
    case 'meaning':
    case 'origin':
    case 'misreading': {
      const chosen = expectChoice(answer, item.options);
      const right = optionText(item.options, item.answerId);
      const text = right.reference ? `${right.reference}: ${right.text}` : right.text;
      return { correct: chosen === item.answerId, correctAnswer: text, explanation: item.explanation };
    }
    case 'complete': {
      if (typeof answer !== 'string') throw new Error('Expected a word');
      const chosen = item.bank.find((w) => w.toLowerCase() === answer.trim().toLowerCase());
      if (chosen === undefined) throw new Error(`"${answer}" is not in the word bank`);
      return { correct: chosen === item.answer, correctAnswer: item.answer, explanation: item.explanation };
    }
    case 'match': {
      if (typeof answer === 'string') throw new Error('Expected proverb → meaning pairs');
      for (const [proverbId, id] of Object.entries(answer)) {
        if (!item.pairs.some((p) => p.proverbId === proverbId)) throw new Error(`Unknown proverb ${proverbId}`);
        optionText(item.options, id);
      }
      const missed = item.pairs.filter((p) => answer[p.proverbId] !== p.proverbId);
      const line = (p: MatchPair) => `${p.reference}: ${p.gist}`;
      const target = item.pairs.find((p) => p.proverbId === item.proverbId) as MatchPair;
      return {
        correct: missed.length === 0,
        correctAnswer: item.pairs.map(line).join('\n'),
        explanation: (missed.length === 0 ? [target] : missed).map(line).join('\n'),
      };
    }
    case 'apply': {
      if (typeof answer !== 'string') throw new Error('Expected an option id');
      const chosen = item.options.find((o) => o.id === answer);
      if (!chosen) throw new Error(`Unknown option ${answer}`);
      return { correct: null, correctAnswer: null, explanation: chosen.feedback };
    }
  }
}

/* ------------------------------------------------------------------ */
/* Recording                                                           */
/* ------------------------------------------------------------------ */

/** The learning-record kind each item type is stored under (S2's `Attempt.kind`). */
export const ATTEMPT_KIND: Readonly<Record<ExerciseType, ExerciseKind>> = {
  meaning: 'meaning',
  match: 'match',
  complete: 'complete',
  origin: 'origin',
  misreading: 'misreading',
  apply: 'apply',
};

/**
 * What `learningStore.record` needs for a graded item (it adds the id and
 * timestamps itself).
 */
export function attemptInput(
  item: ExerciseItem,
  result: GradeResult,
  lessonId?: string,
): { proverbId: string; kind: ExerciseKind; correct: boolean | null; lessonId?: string } {
  return {
    proverbId: item.proverbId,
    kind: ATTEMPT_KIND[item.type],
    correct: item.type === 'apply' ? null : result.correct,
    ...(lessonId === undefined ? {} : { lessonId }),
  };
}

/** The full attempt for a graded item, for callers that assign ids and times themselves. */
export function attemptFor(
  item: ExerciseItem,
  result: GradeResult,
  meta: { id: string; answeredAt: string; dateKey: DateKey; lessonId?: string },
): Attempt {
  return {
    id: meta.id,
    proverbId: item.proverbId,
    kind: ATTEMPT_KIND[item.type],
    correct: item.type === 'apply' ? null : result.correct,
    answeredAt: meta.answeredAt,
    dateKey: meta.dateKey,
    ...(meta.lessonId === undefined ? {} : { lessonId: meta.lessonId }),
  };
}
