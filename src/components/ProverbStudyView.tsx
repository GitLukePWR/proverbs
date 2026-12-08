import type { ReactNode } from 'react';
import { isEntryEmpty } from '../domain/journal';
import type { DateKey, JournalEntry, Proverb } from '../domain/types';
import { useJournalEntries } from '../hooks/useStores';
import { EntryCard } from './EntryCard';
import { ProverbCard } from './ProverbCard';
import { ReflectionJournal, type JournalPrefill } from './ReflectionJournal';
import { MeaningSection, PracticeSection, TopicLinks } from './StudySections';

interface Props {
  proverb: Proverb;
  entry: JournalEntry | undefined;
  dailyDate: DateKey | null;
  /** Remount key for the editor (changes when the date/proverb context changes). */
  editorKey: string;
  label?: string;
  intro?: ReactNode;
  /** Wisdom in Action (or other activity) shown after the study, before the journal. */
  activity?: ReactNode;
  prefill?: JournalPrefill | null;
  /** The proverb reference is the page's h1 when nothing else is. */
  cardHeading?: 'h1' | 'h2';
  /** Shown under the proverb's reference (how well it is known). */
  cardMeta?: ReactNode;
  /** id for the journal section, so shortcuts can jump to it. */
  journalAnchorId?: string;
  /** Shown after the journal, e.g. the next step of a journey. */
  footer?: ReactNode;
  /**
   * Secondary reading (related proverbs). After the study on a phone; a
   * column beside it on a wide screen.
   */
  aside?: ReactNode;
}

/**
 * The full study experience: Scripture → meaning → practice → reflection.
 * One centred reading column at every size, in order: Scripture → meaning →
 * practice → activity (Wisdom in Action) → journal. Wide screens get more
 * whitespace rather than wider lines.
 */
export function ProverbStudyView({ proverb, entry, dailyDate, editorKey, label, intro, activity, prefill, cardHeading = 'h2', cardMeta, journalAnchorId, footer, aside }: Props) {
  const entries = useJournalEntries();
  const history = entries.filter((e) => e.proverbId === proverb.id && e.id !== entry?.id && !isEntryEmpty(e));

  return (
    <div
      className={`animate-rise mx-auto max-w-[44rem] ${aside ? 'lg:grid lg:max-w-[68rem] lg:grid-cols-[minmax(0,44rem)_minmax(0,1fr)] lg:items-start lg:gap-12' : ''}`}
    >
      <div className="min-w-0">
        {intro}
        <div className="space-y-6 md:space-y-8">
          <ProverbCard proverb={proverb} label={label} headingLevel={cardHeading} meta={cardMeta} />
          <MeaningSection proverb={proverb} />
          <PracticeSection proverb={proverb} />
          <TopicLinks proverb={proverb} />
          {activity}
          <ReflectionJournal key={editorKey} proverb={proverb} entry={entry} dailyDate={dailyDate} prefill={prefill} anchorId={journalAnchorId} />
          {footer}

          {history.length > 0 && (
            <section aria-labelledby={`history-${proverb.id}`}>
              <h2 id={`history-${proverb.id}`} className="eyebrow mb-3 px-1">
                Your earlier reflections on {proverb.reference}
              </h2>
              <ul className="space-y-3">
                {history.map((e) => (
                  <li key={e.id}>
                    <EntryCard entry={e} compact />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
      {aside && <div className="mt-10 min-w-0 lg:sticky lg:top-24 lg:mt-0">{aside}</div>}
    </div>
  );
}
