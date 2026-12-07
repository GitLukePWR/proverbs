import type { ReviewSource } from '../domain/review';
import type { TranslationId } from '../domain/types';
import { listProverbs } from './library';

const cache = new Map<TranslationId, ReviewSource[]>();

/** Every study as the review needs it, with its Scripture from the translation file. Cached per translation. */
export function reviewSources(translationId: TranslationId): ReviewSource[] {
  let sources = cache.get(translationId);
  if (!sources) {
    sources = listProverbs(translationId).map((p) => ({ proverbId: p.id, reference: p.reference, verses: p.verses.map((v) => v.text) }));
    cache.set(translationId, sources);
  }
  return sources;
}
