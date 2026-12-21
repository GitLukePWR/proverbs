import { ChevronRight, Footprints } from 'lucide-react';
import { Link } from 'react-router';
import { formatShortDate } from '../domain/dates';
import { entryDay, entryPreview, FOLLOW_THROUGH_STATUS } from '../domain/journal';
import type { JournalEntry } from '../domain/types';

/** The DOM id of an entry's card, so focus can go to it (after Undo). */
export const entryCardId = (entryId: string) => `journal-entry-${entryId}`;

/**
 * A journal entry in a list. `current` marks the one open beside the list
 * (wide screens); `search` carries the list's filters into the link, and
 * `replace` swaps the open entry without adding to history.
 */
export function EntryCard({
  entry,
  compact = false,
  current = false,
  search = '',
  replace = false,
}: {
  entry: JournalEntry;
  compact?: boolean;
  current?: boolean;
  search?: string;
  replace?: boolean;
}) {
  const { words, plan } = entryPreview(entry, compact ? 110 : 180);
  return (
    <Link
      id={entryCardId(entry.id)}
      to={{ pathname: `/journal/${encodeURIComponent(entry.id)}`, search }}
      replace={replace}
      preventScrollReset={replace}
      aria-current={current ? 'page' : undefined}
      className={`card group flex scroll-mb-28 scroll-mt-24 items-start gap-4 px-5 py-4 transition-colors hover:border-line-strong md:px-6 ${
        current ? 'border-forest/60 bg-sage-wash/60 shadow-[inset_3px_0_0_var(--color-forest)]' : ''
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <span className="font-serif text-title-sm text-forest">{entry.proverbReference}</span>
          <span className="text-caption text-muted">
            <time dateTime={entryDay(entry)}>{formatShortDate(entryDay(entry))}</time>
            {entry.dailyDate ? ' · Daily' : ' · From Explore'}
          </span>
        </div>
        {words && <p className="mt-1.5 line-clamp-2 font-serif text-lead leading-snug text-ink">{words}</p>}
        {plan && (
          <p className="mt-2 flex items-start gap-2 text-body-sm leading-snug text-muted" data-entry-plan-line>
            <Footprints size={16} className="mt-0.5 shrink-0 text-sage-deep" aria-hidden />
            <span className={`min-w-0 font-serif ${words ? 'line-clamp-1' : 'line-clamp-2'}`}>
              <span className="sr-only">Your plan: </span>
              {plan}
            </span>
          </p>
        )}
        {!words && !plan && <p className="mt-1.5 text-body-sm text-muted">No text yet</p>}
        {/* Only a plan that was tried is marked: the list notes follow-through, it doesn't keep score. */}
        {entry.followThrough && entry.followThrough.outcome !== 'not-yet' && (
          <p className="mt-2.5 inline-flex rounded-full bg-sage-wash px-2.5 py-0.5 text-caption font-medium text-sage-deep" data-entry-tried>
            {FOLLOW_THROUGH_STATUS[entry.followThrough.outcome]}
          </p>
        )}
      </div>
      <ChevronRight size={20} className="mt-1.5 shrink-0 text-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
