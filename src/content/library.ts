import type { LibraryEdition } from '../domain/daily';
import { focusPool, selectPersonalDaily, selectPersonalDailyId } from '../domain/personalise';
import { relatedProverbs, type RelatedProverb } from '../domain/related';
import { formatReference, versesOf } from '../domain/reference';
import { curlyContent } from '../domain/typography';
import type { DateKey, Proverb, ProverbStudy, TopicId, TranslationId } from '../domain/types';
import { confusableWith } from './confusableGists';
import { STUDIES } from './studies';
import { DEFAULT_TRANSLATION_ID, getVerseText } from './translations';

/**
 * Read-only access to the content library. UI code should use these functions
 * rather than importing raw data, so the source could later move to a
 * downloadable or remote content pack without touching screens. Text leaves
 * here with curly quotes and apostrophes (`domain/typography.ts`); `STUDIES`
 * itself keeps the straight ones it is written with.
 */

export function resolveStudy(study: ProverbStudy, translationId: TranslationId = DEFAULT_TRANSLATION_ID): Proverb {
  const verses = versesOf(study).map((number) => {
    const text = getVerseText(translationId, study.chapter, number);
    if (text === undefined) {
      throw new Error(`Missing ${translationId} text for Proverbs ${study.chapter}:${number} (${study.id})`);
    }
    return { number, text };
  });
  return {
    ...curlyContent(study),
    reference: formatReference(study),
    translationId,
    verses,
    text: verses.map((v) => v.text).join(' '),
  };
}

const studyById = new Map(STUDIES.map((s) => [s.id, s]));

export const STUDY_IDS: readonly string[] = STUDIES.map((s) => s.id);

/**
 * How the daily rotation grows. When you append studies to `STUDIES`, append
 * an edition here with the new total and a `from` date at least two days
 * after the change will be deployed (time zones ahead of the UK reach a date
 * sooner); check the date again just before merging. On that date the new
 * studies join the unshown rest of the current cycle, so no earlier date's
 * proverb changes and no cycle is cut short. Until then they are in Explore
 * only. Never edit or remove an existing edition; `editions.test.ts` checks
 * this list.
 */
export const LIBRARY_EDITIONS: readonly LibraryEdition[] = [
  { size: 55, from: '1970-01-01' },
  // Batch 2 (PR #8): 8 studies join the daily rotation from this date.
  { size: 63, from: '2026-12-08' },
  // Content growth batch 1 (S14): 20 studies join the daily rotation from this date.
  { size: 83, from: '2026-12-14' },
  // Content growth batch 2 (S14): 25 studies join the daily rotation from this date.
  { size: 108, from: '2026-12-21' },
];

export function getProverb(id: string, translationId?: TranslationId): Proverb | undefined {
  const study = studyById.get(id);
  return study ? resolveStudy(study, translationId) : undefined;
}

export function listProverbs(translationId?: TranslationId): Proverb[] {
  return STUDIES.map((s) => resolveStudy(s, translationId)).sort(
    (a, b) => a.chapter - b.chapter || a.verseStart - b.verseStart,
  );
}

const poolCache = new Map<string, string[]>();
function focusPoolFor(focus: readonly TopicId[]): string[] {
  const key = [...focus].sort().join(',');
  let pool = poolCache.get(key);
  if (!pool) {
    pool = focusPool(STUDIES, focus);
    poolCache.set(key, pool);
  }
  return pool;
}

/**
 * The proverb for a date. With focus topics it leans toward them (see
 * selectPersonalDailyId); with none it is the standard rotation.
 */
export function getDailyProverbId(date: DateKey, focusTopics: readonly TopicId[] = []): string {
  return selectPersonalDailyId(STUDY_IDS, focusPoolFor(focusTopics), date, LIBRARY_EDITIONS);
}

/**
 * The focus area to give as the reason for a day's proverb, or null when
 * there is none to give: no focus areas, a day that draws from the whole
 * library, or a proverb kept from before the areas changed.
 */
export function chosenForTopic(date: DateKey, proverbId: string, focusTopics: readonly TopicId[]): TopicId | null {
  const pick = selectPersonalDaily(STUDY_IDS, focusPoolFor(focusTopics), date, LIBRARY_EDITIONS);
  if (!pick.fromFocus || pick.id !== proverbId) return null;
  const study = STUDIES.find((s) => s.id === proverbId);
  return focusTopics.find((t) => study?.topics.includes(t)) ?? null;
}

/** Studies that include the given chapter (for highlighting in the chapter reader). */
export function studiesInChapter(chapter: number): ProverbStudy[] {
  return STUDIES.filter((s) => s.chapter === chapter)
    .sort((a, b) => a.verseStart - b.verseStart)
    .map(curlyContent);
}

export const STUDY_COUNT = STUDIES.length;

/**
 * Three proverbs to read next from a study page: shared topics first, then
 * ones whose gist is close (see `relatedProverbs`). Studies whose words are
 * in the library only; an unknown ID gives none.
 */
export function getRelatedProverbs(id: string, translationId?: TranslationId, count = 3): (RelatedProverb & { proverb: Proverb })[] {
  return relatedProverbs(id, STUDIES, confusableWith(id), count).flatMap((r) => {
    const proverb = getProverb(r.id, translationId);
    return proverb ? [{ ...r, proverb }] : [];
  });
}
