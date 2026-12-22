import { ArrowUpRight, Footprints, Trash2 } from 'lucide-react';
import { useEffect, useEffectEvent, useLayoutEffect, useState, type MouseEvent } from 'react';
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router';
import { services } from '../../app/services';
import { getProverb } from '../../content/library';
import { getTranslation } from '../../content/translations';
import { compareDateKeys, formatLongDate } from '../../domain/dates';
import { entryDay } from '../../domain/journal';
import { GOING_BACK } from '../../domain/navigation';
import type { JournalEntry, Proverb } from '../../domain/types';
import { curlyContent } from '../../domain/typography';
import { ReflectionJournal } from '../ReflectionJournal';
import { EntryReading } from './EntryReading';
import { holdEditing, journalVisit } from './journalVisit';
import { MeaningSection } from '../StudySections';
import { useToday } from '../../hooks/useToday';
import { FollowThroughChoice, useAnswerFollowThrough } from '../IntentionCheckIn';
import { useToast } from '../Toast';
import { entryCardId } from '../EntryCard';
import { focusMainHeading, scrollToElement } from '../../platform/scroll';

/** The entry's "Your plan" section, where a plan says how it went. */
const PLAN_ID = 'entry-plan-section';

/**
 * One journal entry: the proverb as it was, its meaning, the reflection
 * (open for reading, with Edit) and delete. The whole screen on a phone; the right-hand pane
 * beside the list on a wide screen, where its title is a level-2 heading.
 * `onEditing` hears when the editor opens and closes.
 */
export function JournalEntryDetail({ entry, titleLevel = 1, onEditing }: { entry: JournalEntry; titleLevel?: 1 | 2; onEditing?: (now: boolean) => void }) {
  const navigate = useNavigate();
  const { search, state } = useLocation();
  const arrivedBy = useNavigationType();
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  // Null until Edit is first used, so opening an entry never moves focus.
  // An editor already open for this entry carries on (the tablet was turned, or its own card tapped).
  const [editing, setEditing] = useState<boolean | null>(() => (journalVisit.editing?.entryId === entry.id ? true : null));
  useLayoutEffect(() => (editing ? holdEditing(entry.id) : undefined), [editing, entry.id]);
  const tellEditing = useEffectEvent((now: boolean) => onEditing?.(now));
  useEffect(() => {
    if (editing !== null) tellEditing(editing);
  }, [editing]);

  // Prefer the live study (for the explanation); fall back to the snapshot saved with the entry.
  const live = getProverb(entry.proverbId, entry.snapshot.translationId);
  // Entries saved before Wize showed curly quotes hold straight ones: made curly here, and left as stored.
  const prompts = curlyContent(entry.snapshot.prompts);
  const proverb: Proverb = live
    ? { ...live, prompts }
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
        prompts,
        topics: [],
      };
  const day = entryDay(entry);
  const today = useToday();
  // A plan from an earlier day can say how it went, here as on Today.
  const planAnswerable = !!entry.answers.act.trim() && compareDateKeys(day, today) < 0;

  // Opened from Profile's "How did it go?": the question is on screen, with the
  // user's words above it. Only on arriving: Back, Forward and a reload keep
  // their place, and an editor carried on by turning a tablet keeps its caret.
  const showPlan = useEffectEvent(() => {
    const asked = (state as { toPlan?: boolean } | null)?.toPlan === true;
    if (asked && arrivedBy !== 'POP' && editing === null && planAnswerable && !entry.followThrough) scrollToElement(PLAN_ID, { focus: true, block: 'nearest' });
  });
  useEffect(() => showPlan(), []);

  const Title = titleLevel === 1 ? 'h1' : 'h2';

  const remove = (event: MouseEvent) => {
    try {
      const removed = services.journal.remove(entry.id);
      onEditing?.(false);
      // By keyboard (a click with no pointer behind it), Undo takes focus: it
      // could be dozens of Tabs away otherwise, and focus holds it there.
      if (removed) offerUndo(removed, toast, event.detail === 0);
      // Back to the list with its filters kept; focus not on Undo goes there (see JournalHome, JournalScreen).
      navigate({ pathname: '/journal', search }, { replace: true, state: { focusList: true, ...GOING_BACK } });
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

      <div className="space-y-section">
        <figure className="card p-card">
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
              prompts={prompts}
              openAt={() => journalVisit.editing?.place ?? null}
              onDone={() => setEditing(false)}
            />
          ) : (
            <EntryReading
              entry={entry}
              prompts={prompts}
              focusEdit={editing === false}
              onEdit={() => setEditing(true)}
            />
          )}
        </div>

        {planAnswerable && <PlanOutcome entry={entry} />}

        {live && <MeaningSection proverb={live} />}

        <div className="rounded-2xl border border-line px-card py-4">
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
function offerUndo(removed: JournalEntry, toast: ReturnType<typeof useToast>, focusAction: boolean, message = 'Entry deleted') {
  const undo = () => {
    try {
      toast(services.journal.restore(removed) ? 'Entry restored' : 'That entry is already in your journal');
      requestAnimationFrame(() => focusRestored(removed.id));
    } catch {
      offerUndo(removed, toast, focusAction, 'Couldn’t restore it: browser storage is unavailable');
    }
  };
  toast(message, { label: 'Undo', onClick: undo }, { duration: 10_000, focusAction });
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
    <section id={PLAN_ID} tabIndex={-1} aria-labelledby="entry-plan" className="card scroll-mb-28 scroll-mt-24 p-card outline-none" data-entry-plan>
      <h2 id="entry-plan" className="eyebrow flex items-center gap-1.5">
        <Footprints size={16} aria-hidden /> Your plan
      </h2>
      <FollowThroughChoice outcome={entry.followThrough?.outcome ?? null} onAnswer={(o) => answer(entry.id, o)} className="mt-2" />
    </section>
  );
}
