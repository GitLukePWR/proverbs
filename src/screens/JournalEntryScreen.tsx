import { Link, useLocation, useParams } from 'react-router';
import { BackLink } from '../components/BackLink';
import { EmptyState } from '../components/EmptyState';
import { JournalEntryDetail } from '../components/journal/JournalEntryDetail';
import { JournalHome } from '../components/journal/JournalHome';
import { useJournalEntries } from '../hooks/useStores';
import { useWideLayout } from '../hooks/useWideLayout';

export function JournalEntryScreen() {
  const { id = '' } = useParams();
  // Opened from Profile, Back goes there, so it can't say "Journal".
  const backLabel = (useLocation().state as { backLabel?: string } | null)?.backLabel ?? 'Journal';
  const entry = useJournalEntries().find((e) => e.id === id);
  const wide = useWideLayout();

  if (!entry) {
    return (
      <EmptyState
        art="lost"
        title="Entry not found"
        headingLevel={1}
        action={
          <Link to="/journal" className="btn-primary">
            Back to journal
          </Link>
        }
      >
        It may have been deleted, or it was written in a different browser.
      </EmptyState>
    );
  }

  // On a wide screen the entry opens beside the list.
  if (wide) return <JournalHome selectedId={entry.id} />;

  return (
    <div className="mx-auto max-w-3xl">
      <BackLink fallback="/journal" label={backLabel} />
      <JournalEntryDetail key={entry.id} entry={entry} />
    </div>
  );
}
