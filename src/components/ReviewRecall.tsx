import { ArrowUpRight, Check, RotateCcw } from 'lucide-react';
import { useId, useState } from 'react';
import { Link } from 'react-router';
import { getTranslation } from '../content/translations';
import { reviewAgoLabel, type Review } from '../domain/review';
import type { TranslationId } from '../domain/types';

/**
 * A proverb from a few days back, as a quick recall exercise: read the
 * opening, choose how it ends. One try, then the answer, where each other
 * line comes from, and the user's own plan from that day. Nothing is stored
 * and nothing is scored.
 */
export function ReviewRecall({ review, translationId }: { review: Review; translationId: TranslationId }) {
  const headingId = useId();
  const questionId = useId();
  const [chosen, setChosen] = useState<number | null>(null);
  const answered = chosen !== null;
  const gotIt = answered && review.choices[chosen]?.correct === true;
  const plan = review.entry.answers.act.trim();
  const ago = reviewAgoLabel(review.daysAgo);
  const correct = review.choices.find((c) => c.correct);
  const translation = getTranslation(translationId);

  return (
    <section aria-labelledby={headingId} className="card px-5 pb-5 pt-5 md:px-7 md:pb-6 md:pt-6">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <RotateCcw size={15} className="text-sage-deep" aria-hidden />
        <h2 id={headingId} className="eyebrow">
          Remember this one?
        </h2>
        <span className="text-xs text-muted">
          <span aria-hidden>· </span>
          <span className="sr-only">, </span>
          optional
        </span>
      </div>
      <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">
        You reflected on <strong className="font-semibold text-forest">{review.reference}</strong> {ago}. Bringing it back to mind helps
        it stay.
      </p>

      <blockquote className="mt-4 rounded-2xl bg-sage-wash/70 px-5 py-4">
        <p className="font-serif text-[1.2rem] leading-snug text-forest text-pretty">
          {review.opening} <span aria-hidden>…</span>
        </p>
      </blockquote>
      <p id={questionId} className="mt-4 px-1 text-sm font-medium text-ink">
        How does it end?
      </p>

      <ul role="group" aria-labelledby={questionId} className="mt-2 space-y-2">
        {review.choices.map((choice, i) => {
          const isChosen = chosen === i;
          const reveal = answered && (choice.correct || isChosen);
          const state = !answered ? 'idle' : choice.correct ? 'answer' : isChosen ? 'missed' : 'other';
          return (
            <li key={choice.proverbId}>
              <button
                type="button"
                aria-disabled={answered || undefined}
                onClick={() => !answered && setChosen(i)}
                className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3.5 text-left transition-colors duration-200 ${
                  state === 'answer'
                    ? 'border-sage-deep bg-sage-wash/60'
                    : state === 'missed'
                      ? 'border-line-strong bg-paper'
                      : state === 'other'
                        ? 'cursor-default border-line bg-transparent'
                        : 'border-line bg-paper hover:border-line-strong hover:bg-cream/50'
                } ${answered ? 'cursor-default' : ''}`}
              >
                <span
                  aria-hidden
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs transition-colors ${
                    state === 'answer' ? 'border-sage-deep bg-sage-deep text-cream' : 'border-line-strong text-transparent'
                  }`}
                >
                  {state === 'answer' && <Check size={13} strokeWidth={2.5} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-[1.05rem] leading-snug text-ink">{choice.ending}</span>
                  {answered && (
                    <span className={`mt-1 block text-xs ${reveal && choice.correct ? 'font-medium text-sage-deep' : 'text-muted'}`}>
                      {choice.correct ? `How ${review.reference} ends` : `From ${choice.reference}`}
                      {isChosen && ' · your choice'}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 px-1 text-xs text-muted">
        The opening and all three endings are {translation.name} text. One ends {review.reference}; the others end other proverbs.
      </p>

      <div aria-live="polite">
        {answered && (
          <div className="animate-rise mt-4 space-y-4">
            <p className="px-1 text-[0.95rem] leading-relaxed text-ink">
              {gotIt
                ? 'Yes, that’s it. Recalling a proverb after a few days helps it stay with you.'
                : `Not quite: that line is from ${review.choices[chosen]?.reference}. ${review.reference} ends “${correct?.ending ?? ''}”`}
            </p>
            {plan && (
              <figure className="border-l-2 border-sage pl-4">
                <figcaption className="text-xs text-muted">What you planned then</figcaption>
                <blockquote className="mt-1 line-clamp-3 whitespace-pre-line font-serif text-[1.02rem] leading-snug text-forest">{plan}</blockquote>
              </figure>
            )}
            <Link
              to={`/journal/${encodeURIComponent(review.entry.id)}`}
              className="-mx-1 inline-flex min-h-11 items-center gap-1.5 rounded-full px-1 text-sm font-medium text-forest hover:underline"
            >
              Open that entry <ArrowUpRight size={14} aria-hidden />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
