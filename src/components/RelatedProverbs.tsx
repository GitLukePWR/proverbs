import { ChevronRight, Scale, Shapes } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router';
import { getRelatedProverbs } from '../content/library';
import { topicLabel } from '../content/topics';
import type { TranslationId } from '../domain/types';

/**
 * "Read alongside": three proverbs related to the one on screen, by shared
 * topic or by a close meaning worth comparing (see `relatedProverbs`).
 * Renders nothing when no proverb is related.
 */
export function RelatedProverbs({ proverbId, translationId }: { proverbId: string; translationId?: TranslationId }) {
  const headingId = useId();
  const related = getRelatedProverbs(proverbId, translationId);
  if (related.length === 0) return null;

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="eyebrow mb-3 flex items-center gap-2">
        <Shapes size={16} aria-hidden /> Read alongside
      </h2>
      <ul className="space-y-stack">
        {related.map(({ id, proverb, sharedTopics, similarMeaning }) => (
          <li key={id}>
            <Link to={`/proverb/${id}`} className="card group flex items-start gap-3 px-card py-4 transition-colors hover:border-line-strong">
              <span className="min-w-0 flex-1">
                <span className="block font-serif text-title-sm leading-snug text-forest">{proverb.reference}</span>
                <span className="mt-1 line-clamp-3 font-serif text-ui leading-relaxed text-ink/85">{proverb.text}</span>
                <span className="mt-2 flex items-center gap-1.5 text-caption text-muted">
                  {similarMeaning ? (
                    <>
                      <Scale size={16} className="shrink-0 text-sage-deep" aria-hidden /> A similar thought, to compare
                    </>
                  ) : (
                    <>Also on {sharedTopics.map(topicLabel).join('\u00a0· ')}</>
                  )}
                </span>
              </span>
              <ChevronRight size={16} className="mt-1 shrink-0 text-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
