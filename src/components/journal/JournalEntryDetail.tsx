import { ArrowUpRight, Footprints, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { services } from '../../app/services';
import { getProverb } from '../../content/library';
import { getTranslation } from '../../content/translations';
import { compareDateKeys, formatLongDate } from '../../domain/dates';
import { entryDay } from '../../domain/journal';
import type { JournalEntry, Proverb } from '../../domain/types';
import { ReflectionJournal } from '../ReflectionJournal';
import { EntryReading } from './EntryReading';
import { MeaningSection } from '../StudySections';
import { useToday } from '../../hooks/useToday';
import { FollowThroughChoice, useAnswerFollowThrough } from '../IntentionCheckIn';
import { useToast } from '../Toast';
import { entryCardId } from '../EntryCard';
import { focusMainHeading } from '../../platform/scroll';

/**
 * One journal entry: the proverb as it was, its meaning, the reflection
 * (open for reading, with Edit) and delete. The whole screen on a phone; the right-hand pane
 * beside the list on a wide screen, where its title is a level-2 heading.
 */
export function JournalEntryDetail({ entry, titleLevel = 1, onEditStart }: { entry: JournalEntry; titleLevel?: 1 | 2; onEditStart?: () => void }) {
  const navigate = useNavigate();
  const { search } = useLocation();
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  // Null until Edit is first used, so opening an entry never moves focus.
  const [editing, setEditing] = useState<boolean | null>(null);

  // Prefer the live study (for the explanation); fall back to the snapshot saved with the entry.
  const live = getProverb(entry.proverbId, entry.snapshot.translationId);
  const proverb: Proverb = live
    ? { ...live, prompts: entry.snapshot.prompts }
    : {
        id: entry.proverbId,
        book: 'Proverbs',
        chapter: 0,
        verseStart: 0,
        reference: entry.proverbReference,
        translationId: entry.snapshot.translationId,
        verses: [{ number: 0, text: entry.snapshot.text }],
        text: entry.snapshot.text,
        meaning: '',
        // A study no longer in the library has no exercise content; nothing here shows these.
        gist: '',
        keyword: { word: '', distractors: ['', '', ''] },
        practice: '',
        prompts: entry.snapshot.prompts,
        topics: [],
      };
  const day = entryDay(entry);
  const today = useToday();
  const Title = titleLevel === 1 ? 'h1' : 'h2';

  const remove = () => {
    try {
      const removed = services.journal.remove(entry.id);
      if (removed) offerUndo(removed, toast);
      // Back to the list with its filters kept; the list then takes focus (see JournalHome).
      navigate({ pathname: '/journal', search }, { replace: true, state: { focusList: true } });
    } catch {
      toast('Could not delete — browser storage is unavailable');
    }
  };

  return (
    <>
      <header className="mb-6">
        <p className="eyebrow mb-1.5">{entry.dailyDate ? 'Daily reflection' : 'Reflection from Explore'}</p>
        <Title
          id="journal-entry-title"
          tabIndex={-1}
          className={`font-serif leading-tight tracking-[-0.015em] text-forest outline-none ${titleLevel === 1 ? 'text-display md:text-display-lg' : 'text-display'}`}
        >
          {entry.proverbReference}
        </Title>
        <p className="mt-1 text-body-sm text-muted">
          <time dateTime={day}>{formatLongDate(day)}</time>
        </p>
      </header>

      <div className="space-y-6">
        <figure className="card px-6 py-6 md:px-8">
          <blockquote className="scripture text-title text-ink md:text-title-lg">{entry.snapshot.text}</blockquote>
          <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 text-caption text-muted">
            <span>
              {entry.proverbReference} · {getTranslation(entry.snapshot.translationId).name}
            </span>
            {live && (
              <Link
                to={entry.dailyDate ? `/day/${entry.dailyDate}` : `/proverb/${live.id}`}
                className="inline-flex min-h-11 items-center gap-1 font-medium text-forest hover:underline"
              >
                Open full study <ArrowUpRight size={16} aria-hidden />
              </Link>
            )}
          </figcaption>
        </figure>

        {/* Coming back to an entry is coming back to your own words: they come first, the explanation after. */}
        <div key={editing ? 'edit' : 'read'} className={editing === null ? undefined : 'animate-skeleton'}>
          {editing ? (
            <ReflectionJournal
              proverb={proverb}
              entry={entry}
              dailyDate={entry.dailyDate}
              prompts={entry.snapshot.prompts}
              focusOnOpen
              onDone={() => setEditing(false)}
            />
          ) : (
            <EntryReading
              entry={entry}
              focusEdit={editing === false}
              onEdit={() => {
                onEditStart?.();
                setEditing(true);
              }}
            />
          )}
        </div>

        {/* A plan from an earlier day can say how it went, here as on Today. */}
        {entry.answers.act.trim() && compareDateKeys(day, today) < 0 && <PlanOutcome entry={entry} />}

        {live && <MeaningSection proverb={live} />}

        <div className="rounded-2xl border border-line px-5 py-4">
          {confirming ? (
            <div className="flex flex-wrap items-center justify-between gap-3" role="alertdialog" aria-labelledby="delete-confirm">
              <p id="delete-confirm" className="text-body-sm text-ink">
                Delete this reflection? You can undo it for a few seconds.
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-quiet" onClick={() => setConfirming(false)} autoFocus>
                  Keep it
                </button>
                <button type="button" className="btn-danger" onClick={remove}>
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="inline-flex min-h-11 items-center gap-2 text-body-sm text-clay hover:underline" onClick={() => setConfirming(true)}>
              <Trash2 size={16} aria-hidden /> Delete this entry
            </button>
          )}
        </div>
      </div>
    </>
  );
}

/**
 * "Entry deleted", with Undo. Nothing here belongs to the entry's screen, so
 * it works wherever the user has gone since.
 */
function offerUndo(removed: JournalEntry, toast: ReturnType<typeof useToast>, message = 'Entry deleted') {
  const undo = () => {
    try {
      toast(services.journal.restore(removed) ? 'Entry restored' : 'That entry is already in your journal');
      requestAnimationFrame(() => focusRestored(removed.id));
    } catch {
      offerUndo(removed, toast, 'Couldn’t restore it: browser storage is unavailable');
    }
  };
  toast(message, { label: 'Undo', onClick: undo }, { duration: 10_000 });
}

/** The Undo button held focus and is gone: go to the entry in the list, or to the screen's heading elsewhere. */
function focusRestored(id: string) {
  if (document.activeElement && document.activeElement !== document.body) return;
  const card = document.getElementById(entryCardId(id));
  if (card) card.focus();
  else focusMainHeading();
}

/** How the entry's plan (its Act answer) went: answered on Today's check-in, or here at any time. */
function PlanOutcome({ entry }: { entry: JournalEntry }) {
  const answer = useAnswerFollowThrough();
  return (
    <section aria-labelledby="entry-plan" className="card px-5 py-5 md:px-6" data-entry-plan>
      <h2 id="entry-plan" className="eyebrow flex items-center gap-1.5">
        <Footprints size={16} aria-hidden /> Your plan
      </h2>
      <FollowThroughChoice outcome={entry.followThrough?.outcome ?? null} onAnswer={(o) => answer(entry.id, o)} className="mt-2" />
    </section>
  );
}
