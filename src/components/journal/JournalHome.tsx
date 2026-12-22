import { PenLine } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { services } from '../../app/services';
import { isEntryEmpty } from '../../domain/journal';
import { pickLookBack } from '../../domain/lookBack';
import { useChanged } from '../../hooks/useChanged';
import { useJournalEntries } from '../../hooks/useStores';
import { useToday } from '../../hooks/useToday';
import { useWideLayout } from '../../hooks/useWideLayout';
import { EmptyArt } from '../EmptyArt';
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
      {/* The full stop stays with the link: a 44px-tall inline box would otherwise let it wrap alone. */}
      <span className="whitespace-nowrap">
        <Link to="/explore" className="-mx-1 -my-3.5 inline-flex min-h-11 items-center px-1 font-medium text-forest underline underline-offset-2 hover:no-underline">
          Explore
        </Link>
        .
      </span>
    </PageHeader>
  );
  // Above the search and not hidden while searching, so typing never shifts the field.
  const looking = lookBack && lookBackHiddenOn !== today ? <LookingBack lookBack={lookBack} onDismiss={dismissLookBack} /> : null;

  const open = (selectedId ? all.find((e) => e.id === selectedId) : undefined) ?? filters.results[0];
  // A filter can change which one is open; opening one from the list is a navigation (useScreenMotion).
  const openChanged = useChanged(open?.id);

  if (!wide) {
    return (
      <div className="mx-auto max-w-3xl">
        {header}
        {looking}
        <JournalBrowser filters={filters} />
      </div>
    );
  }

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
            <div key={open.id} data-screen-part className={openChanged ? 'animate-fade' : ''}>
              <JournalEntryDetail entry={open} titleLevel={2} />
            </div>
          ) : (
            <div className="flex flex-col items-center px-card py-10 text-center">
              <EmptyArt art="journal" />
              <p className="mt-4 font-serif text-title text-forest">Nothing to show here</p>
              <p className="mt-2 max-w-sm text-body-sm leading-relaxed text-muted">No reflection matches those filters. Clear them to see every entry.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
