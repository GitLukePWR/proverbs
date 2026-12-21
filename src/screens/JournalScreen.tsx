import { BookOpen, NotebookPen } from 'lucide-react';
import { Link } from 'react-router';
import { EmptyState } from '../components/EmptyState';
import { JournalHome } from '../components/journal/JournalHome';
import { PageHeader } from '../components/PageHeader';
import { isEntryEmpty } from '../domain/journal';
import { useJournalEntries } from '../hooks/useStores';
import { services } from '../app/services';

export function JournalScreen() {
  const hasEntries = useJournalEntries().some((e) => !isEntryEmpty(e));

  if (!hasEntries) {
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

  return <JournalHome />;
}
