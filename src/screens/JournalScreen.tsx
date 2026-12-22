import { BookOpen, NotebookPen } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { EmptyState } from '../components/EmptyState';
import { JournalHome } from '../components/journal/JournalHome';
import { PageHeader } from '../components/PageHeader';
import { isEntryEmpty } from '../domain/journal';
import { useJournalEntries } from '../hooks/useStores';
import { services } from '../app/services';
import { focusMainHeading } from '../platform/scroll';

export function JournalScreen() {
  // An entry being edited here keeps the journal open, even while all its words are cleared.
  const [editingId, setEditingId] = useState<string | null>(null);
  const hasEntries = useJournalEntries().some((e) => !isEntryEmpty(e) || e.id === editingId);
  const [arrivedEmpty] = useState(!hasEntries);
  const afterDelete = (useLocation().state as { focusList?: boolean } | null)?.focusList === true;

  if (!hasEntries) return <EmptyJournal takeFocus={afterDelete || !arrivedEmpty} />;
  return <JournalHome onEditing={setEditingId} />;
}

/** `takeFocus`: the last entry has just gone, and the control that had focus with it. */
function EmptyJournal({ takeFocus }: { takeFocus: boolean }) {
  useEffect(() => {
    if (takeFocus && (!document.activeElement || document.activeElement === document.body)) focusMainHeading();
  }, [takeFocus]);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader eyebrow="Journal" title="Your reflections" />
      <EmptyState
        icon={<NotebookPen size={24} />}
        title="Nothing written yet"
        action={
          <Link to="/" className="btn-primary">
            <BookOpen size={16} aria-hidden /> Read today’s proverb
          </Link>
        }
      >
        Each day’s proverb comes with three short questions. Your answers will collect here,{' '}
        {services.storageIsPersistent ? 'private to this device.' : 'but only while this tab is open.'}
      </EmptyState>
    </div>
  );
}
