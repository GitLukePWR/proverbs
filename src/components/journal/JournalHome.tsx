import { NotebookPen, PenLine } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { services } from '../../app/services';
import { isEntryEmpty } from '../../domain/journal';
import { pickLookBack } from '../../domain/lookBack';
import { useJournalEntries } from '../../hooks/useStores';
import { useToday } from '../../hooks/useToday';
import { useWideLayout } from '../../hooks/useWideLayout';
import { LookingBack } from '../LookingBack';
import { PageHeader } from '../PageHeader';
import { JournalBrowser, useJournalFilters } from './JournalBrowser';
import { JournalEntryDetail } from './JournalEntryDetail';

/** The day "Looking back" was put away with "Not now"; it returns the next day. Session only. */
let lookBackDismissedOn = '';

/**
 * The journal with at least one entry. On a phone: the list. On a wide
 * screen: the list and an entry side by side, like a mail app. The entry is
 * the one in the address (`selectedId`) or, on /journal, the newest match.
 */
export function JournalHome({ selectedId }: { selectedId?: string }) {
  const all = useJournalEntries();
  const today = useToday();
  const wide = useWideLayout();
  const entries = useMemo(() => all.filter((e) => !isEntryEmpty(e)), [all]);
  const filters = useJournalFilters(entries);
  const [edited, setEdited] = useState<{ id: string; filterKey: string } | null>(null);

  // After a delete the focused button is gone: put focus on the list, not the page top.
  const location = useLocation();
  const focusList = (location.state as { focusList?: boolean } | null)?.focusList === true;
  useEffect(() => {
    if (focusList) document.getElementById('journal-entries-heading')?.focus();
  }, [focusList, location.key]);

  const lookBack = useMemo(() => pickLookBack(entries, today), [entries, today]);
  const [lookBackHiddenOn, setLookBackHiddenOn] = useState(lookBackDismissedOn);
  const dismissLookBack = () => {
    lookBackDismissedOn = today;
    setLookBackHiddenOn(today);
    // The card held focus. Move it to the next heading, not the search box, so no keyboard pops up.
    requestAnimationFrame(() => document.getElementById('journal-entries-heading')?.focus());
  };

  const header = (
    <PageHeader
      eyebrow="Journal"
      title="Your reflections"
      action={
        // The journal's way in to writing: today's questions, in the daily session.
        <Link to="/?step=reflect" className="btn-quiet">
          <PenLine size={16} aria-hidden /> Today’s reflection
        </Link>
      }
    >
      {entries.length} {entries.length === 1 ? 'entry' : 'entries'}, {services.storageIsPersistent ? 'stored privately on this device' : 'kept only while this tab is open'}. To write about another proverb, open it in{' '}
      <Link to="/explore" className="font-medium text-forest underline underline-offset-2 hover:no-underline">
        Explore
      </Link>
      .
    </PageHeader>
  );
  // Above the search and not hidden while searching, so typing never shifts the field.
  const looking = lookBack && lookBackHiddenOn !== today ? <LookingBack lookBack={lookBack} onDismiss={dismissLookBack} /> : null;

  if (!wide) {
    return (
      <div className="mx-auto max-w-3xl">
        {header}
        {looking}
        <JournalBrowser filters={filters} />
      </div>
    );
  }

  // An entry being edited stays open even when its new words no longer match
  // the search, or another entry becomes the newest, until the filters change.
  const filterKey = [filters.text, filters.month, filters.proverbId].join('\n');
  const openId = selectedId ?? (edited?.filterKey === filterKey ? edited.id : undefined);
  const open = (openId ? all.find((e) => e.id === openId) : undefined) ?? filters.results[0];
  return (
    <div className="mx-auto max-w-6xl">
      {header}
      <div className="grid grid-cols-[minmax(0,25rem)_minmax(0,1fr)] items-start gap-10 xl:gap-14">
        <div className="min-w-0">
          {looking}
          <JournalBrowser filters={filters} selectedId={open?.id} split />
        </div>
        <section aria-label="Open reflection" className="min-w-0">
          {open ? (
            <div key={open.id} className="animate-rise">
              <JournalEntryDetail entry={open} titleLevel={2} onEditStart={() => setEdited({ id: open.id, filterKey })} />
            </div>
          ) : (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-line-strong px-6 py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sage-wash text-forest">
                <NotebookPen size={24} aria-hidden />
              </div>
              <p className="mt-4 font-serif text-title text-forest">Nothing to show here</p>
              <p className="mt-2 max-w-sm text-body-sm leading-relaxed text-muted">{filters.month || filters.proverbId ? 'No reflection matches those filters. Clear them to see every entry.' : 'No reflection matches that search. Clear it to see every entry.'}</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
