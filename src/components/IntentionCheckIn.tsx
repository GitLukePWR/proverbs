import { ArrowUpRight, Check, History, PenLine, X } from 'lucide-react';
import { useCallback, useId } from 'react';
import { Link } from 'react-router';
import { services } from '../app/services';
import { useToday } from '../hooks/useToday';
import { useToast } from './Toast';
import { FOLLOW_THROUGH_LABELS, FOLLOW_THROUGH_OUTCOMES, FOLLOW_THROUGH_REPLIES, withFollowThrough, type Intention } from '../domain/followThrough';
import type { FollowThroughOutcome } from '../domain/types';

interface Props {
  intention: Intention;
  /** "yesterday" or a weekday name. */
  dayName: string;
  /** The follow-up line has been added to today's notes during this visit. */
  added: boolean;
  onFollowUp: () => void;
  /** Say how the plan went (saved on the plan's own entry). Returns false if it couldn't be saved. */
  onAnswer: (outcome: FollowThroughOutcome) => boolean;
  onHide: () => void;
}

/**
 * A gentle check-in on the user's own recent "Act" answer, shown above today's
 * journal. One tap says how it went (tried, partly, not yet), and a line in
 * today's notes is there for anyone with more to say. It asks, never judges:
 * every answer gets the same calm reply, and none is required.
 */
export function IntentionCheckIn({ intention, dayName, added, onFollowUp, onAnswer, onHide }: Props) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="card relative px-5 pb-4 pt-5 md:px-6" data-check-in>
      <div className="flex items-center gap-2 pr-10">
        <History size={16} className="text-sage-deep" aria-hidden />
        <h2 id={headingId} className="eyebrow">
          Your plan from {dayName}
        </h2>
      </div>
      <button type="button" className="icon-btn absolute right-2 top-2 text-muted" onClick={onHide} aria-label={`Hide your plan from ${dayName} for now`}>
        <X size={20} aria-hidden />
      </button>
      <blockquote className="mt-3 border-l-2 border-sage pl-4">
        <p className="line-clamp-4 whitespace-pre-line font-serif text-lead leading-snug text-forest text-pretty">{intention.text}</p>
        <footer className="mt-1.5 text-caption text-faint">Your Act answer for {intention.proverbReference}</footer>
      </blockquote>

      <FollowThroughChoice outcome={intention.followThrough?.outcome ?? null} onAnswer={onAnswer} className="mt-4" />

      <div className="mt-1 flex flex-wrap items-center gap-x-4">
        {/* Focus moves to the notes field, which announces the new line itself. */}
        {added ? (
          <span className="inline-flex min-h-11 items-center gap-2 text-body-sm font-medium text-sage-deep">
            <Check size={16} aria-hidden /> Started in your notes below
          </span>
        ) : (
          <button type="button" className="inline-flex min-h-11 items-center gap-2 text-body-sm font-medium text-forest hover:underline" onClick={onFollowUp}>
            <PenLine size={16} aria-hidden /> Add a line about it
          </button>
        )}
        <Link to={`/journal/${intention.entryId}`} className="inline-flex min-h-11 items-center gap-1.5 text-body-sm text-muted hover:text-forest hover:underline">
          Open that entry <ArrowUpRight size={16} aria-hidden />
        </Link>
      </div>
    </section>
  );
}

/**
 * "Did you get to try it?" with three answers, and a calm reply. Shared by
 * Today's check-in and a journal entry's plan, so a plan reads and answers the
 * same everywhere. The reply's line is always there, so answering never moves
 * what follows.
 */
export function FollowThroughChoice({
  outcome,
  onAnswer,
  question = 'Did you get to try it?',
  className = '',
}: {
  outcome: FollowThroughOutcome | null;
  onAnswer: (outcome: FollowThroughOutcome) => boolean;
  question?: string;
  className?: string;
}) {
  const questionId = useId();
  return (
    <div className={className} data-follow-through>
      <p id={questionId} className="text-body-sm font-medium text-ink">
        {question}
      </p>
      <div role="group" aria-labelledby={questionId} className="mt-2 flex flex-wrap gap-2">
        {FOLLOW_THROUGH_OUTCOMES.map((o) => (
          <button
            key={o}
            type="button"
            className="chip gap-1.5 font-medium"
            aria-pressed={outcome === o}
            data-outcome={o}
            onClick={() => {
              if (outcome !== o) onAnswer(o);
            }}
          >
            {outcome === o && <Check size={16} className="animate-pop" aria-hidden />}
            {FOLLOW_THROUGH_LABELS[o]}
          </button>
        ))}
      </div>
      <p className="mt-2.5 min-h-[1.5em] text-body-sm text-muted text-pretty" aria-live="polite">
        {outcome ? FOLLOW_THROUGH_REPLIES[outcome] : 'However it went, it’s worth noticing.'}
      </p>
    </div>
  );
}

/**
 * Save how a plan went on the plan's own entry. The entry is read fresh from
 * the store, so nothing written since is overwritten. Says so if storage fails.
 */
export function useAnswerFollowThrough(): (entryId: string, outcome: FollowThroughOutcome) => boolean {
  const today = useToday();
  const toast = useToast();
  return useCallback(
    (entryId, outcome) => {
      const entry = services.journal.get(entryId);
      if (!entry) return false;
      try {
        services.journal.save(withFollowThrough(entry, outcome, today));
        return true;
      } catch {
        toast('Couldn’t save that — browser storage is unavailable');
        return false;
      }
    },
    [today, toast],
  );
}
