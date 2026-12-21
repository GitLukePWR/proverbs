import { ChevronRight, History } from 'lucide-react';
import { Link } from 'react-router';
import { entryDay, PROMPT_LABELS } from '../domain/journal';
import { formatShortDate } from '../domain/dates';
import type { LookBack } from '../domain/lookBack';

/**
 * One past reflection, in the user's own words, at the top of the Journal.
 * Shows a single answer (see `pickLookBack`), links to the full entry, and can
 * be put away with "Not now".
 */
export function LookingBack({ lookBack, onDismiss }: { lookBack: LookBack; onDismiss: () => void }) {
  const { entry, label, part, text } = lookBack;
  const day = entryDay(entry);
  const partLabel = part === 'notes' ? 'Notes' : PROMPT_LABELS[part];

  return (
    <section aria-labelledby="looking-back-heading" className="mb-6 rounded-2xl bg-sage-wash px-5 pt-5 pb-2 md:px-6">
      <h2 id="looking-back-heading" className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <History size={16} className="text-sage-deep" aria-hidden />
        <span className="eyebrow">Looking back</span>
        <span className="sr-only">, </span>
        <span className="text-caption font-normal text-muted">
          <span aria-hidden>· </span>
          {label}
        </span>
      </h2>

      <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <span className="font-serif text-title-sm text-forest">{entry.proverbReference}</span>
        <span className="text-caption text-muted">
          <time dateTime={day}>{formatShortDate(day)}</time> · {partLabel}
        </span>
      </p>

      <blockquote className="mt-2 border-l-2 border-sage pl-4">
        <p className="line-clamp-3 font-serif text-lead leading-relaxed whitespace-pre-line text-ink">{text}</p>
      </blockquote>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4">
        <Link
          to={`/journal/${encodeURIComponent(entry.id)}`}
          className="-mx-1 inline-flex min-h-11 items-center gap-1 rounded-full px-1 text-body-sm font-medium text-forest hover:underline"
        >
          Read the whole entry
          <ChevronRight size={16} aria-hidden />
        </Link>
        <button
          type="button"
          onClick={onDismiss}
          className="-mx-1 inline-flex min-h-11 items-center rounded-full px-1 text-body-sm text-muted hover:text-forest hover:underline"
        >
          Not now
        </button>
      </div>
    </section>
  );
}
