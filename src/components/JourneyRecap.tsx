import { ChevronDown, ChevronRight, PenLine } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { formatShortDate } from '../domain/dates';
import { PROMPT_LABELS } from '../domain/journal';
import type { StepReflection } from '../domain/journeyRecap';
import type { Journey } from '../domain/journeys';

/**
 * "In your own words": one line from the user's journal for each step they
 * have reflected on. On a finished journey it is the ending, "What you took
 * from it", and starts open; while the journey is in progress it starts
 * closed, because this screen is reached from Explore and Today, not only the
 * Journal, and journal text should not appear unasked. Either way the user
 * can open or close it. The text stays on this screen; links carry the entry
 * ID only.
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
  const [open, setOpen] = useState(complete);
  const shown = reflections.flatMap((r, i) => (r ? [{ r, i }] : []));
  if (shown.length === 0) return null;

  const count = shown.length === 1 ? '1 step' : `${shown.length} steps`;

  return (
    <details
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className={`group ${complete ? 'mt-6' : 'mt-8'} rounded-2xl bg-sage-wash px-5 md:px-6`}
    >
      <summary className="-mx-5 flex min-h-14 cursor-pointer list-none items-center gap-2 rounded-2xl px-5 md:-mx-6 md:px-6 [&::-webkit-details-marker]:hidden">
        <PenLine size={16} className="shrink-0 text-sage-deep" aria-hidden />
        <h2 className="min-w-0 flex-1">
          <span className="eyebrow">{complete ? 'What you took from it' : 'In your own words'}</span>
          {!complete && (
            <>
              <span className="sr-only">, </span>
              <span className="ml-2 inline-block text-caption whitespace-nowrap text-muted">
                <span aria-hidden>· </span>
                {count}
              </span>
            </>
          )}
        </h2>
        <span className="text-caption text-muted" aria-hidden>
          {open ? 'Hide' : 'Show'}
        </span>
        <ChevronDown size={16} className="shrink-0 text-muted transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
      </summary>

      <div className="pb-3">
        <p className="text-body-sm leading-relaxed text-pretty text-muted">
          {complete
            ? 'One line from what you wrote at each step, together in one place.'
            : 'One line from what you’ve written at the steps you’ve reflected on.'}
        </p>

        <ol className="mt-1 divide-y divide-line">
          {shown.map(({ r, i }) => {
            const step = journey.steps[i];
            const partLabel = r.part === 'notes' ? 'Notes' : PROMPT_LABELS[r.part];
            return (
              <li key={step?.proverbId ?? i} className="pt-4 pb-1">
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="text-body-sm font-medium text-forest">
                    <span className="tabular-nums">Step {i + 1}</span>
                    <span aria-hidden> · </span>
                    <span className="sr-only">: </span>
                    {step?.title}
                  </span>
                  <span className="text-caption text-muted">
                    <time dateTime={r.day}>{formatShortDate(r.day)}</time> · {partLabel}
                    {r.entryCount > 1 && <> · latest of {r.entryCount} entries</>}
                  </span>
                </p>
                <blockquote className="mt-2 border-l-2 border-sage pl-4">
                  <p className="line-clamp-3 font-serif text-lead leading-relaxed whitespace-pre-line text-ink">{r.text}</p>
                </blockquote>
                <Link
                  to={`/journal/${encodeURIComponent(r.entryId)}`}
                  className="-mx-1 mt-0.5 inline-flex min-h-11 items-center gap-1 rounded-full px-1 text-body-sm font-medium text-forest hover:underline"
                >
                  Open entry<span className="sr-only"> for step {i + 1}</span>
                  <ChevronRight size={16} aria-hidden />
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </details>
  );
}
