import { ChevronRight, PenLine } from 'lucide-react';
import { Link } from 'react-router';
import { formatShortDate } from '../domain/dates';
import { PROMPT_LABELS } from '../domain/journal';
import type { StepReflection } from '../domain/journeyRecap';
import type { Journey } from '../domain/journeys';

/**
 * "In your own words": one line from the user's journal for each step they
 * have reflected on. On a finished journey it is the ending, "What you took
 * from it". The text stays on this screen; links carry the entry ID only.
 */
export function JourneyRecap({
  journey,
  reflections,
  complete,
}: {
  journey: Journey;
  reflections: readonly (StepReflection | null)[];
  complete: boolean;
}) {
  const shown = reflections.flatMap((r, i) => (r ? [{ r, i }] : []));
  if (shown.length === 0) return null;

  return (
    <section aria-labelledby="journey-recap" className={`${complete ? 'mt-6' : 'mt-8'} rounded-2xl bg-sage-wash px-5 pt-5 pb-3 md:px-6`}>
      <h2 id="journey-recap" className="flex items-center gap-2">
        <PenLine size={15} className="text-sage-deep" aria-hidden />
        <span className="eyebrow">{complete ? 'What you took from it' : 'In your own words'}</span>
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-pretty text-muted">
        {complete
          ? 'One line from what you wrote at each step. Read them together: which one do you want to keep practising?'
          : 'One line from what you’ve written at each step so far.'}
      </p>

      <ol className="mt-3 divide-y divide-line">
        {shown.map(({ r, i }) => {
          const step = journey.steps[i];
          const partLabel = r.part === 'notes' ? 'Notes' : PROMPT_LABELS[r.part];
          return (
            <li key={step?.proverbId ?? i} className="py-3">
              <p className="text-xs text-muted">
                <span className="font-semibold text-sage-deep tabular-nums">Step {i + 1}</span>
                <span aria-hidden> · </span>
                <span className="sr-only">: </span>
                {step?.title}
              </p>
              <blockquote className="mt-1.5 border-l-2 border-sage pl-4">
                <p className="line-clamp-3 font-serif text-[1.0625rem] leading-relaxed whitespace-pre-line text-ink">{r.text}</p>
              </blockquote>
              <div className="mt-0.5 flex flex-wrap items-center justify-between gap-x-4">
                <p className="text-xs text-muted">
                  {partLabel} · <time dateTime={r.day}>{formatShortDate(r.day)}</time>
                  {r.entryCount > 1 && <> · latest of {r.entryCount}</>}
                </p>
                <Link
                  to={`/journal/${encodeURIComponent(r.entryId)}`}
                  className="-mx-1 inline-flex min-h-11 items-center gap-1 rounded-full px-1 text-sm font-medium text-forest hover:underline"
                >
                  Open entry<span className="sr-only"> for step {i + 1}</span>
                  <ChevronRight size={16} aria-hidden />
                </Link>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
