import { ArrowUpRight, Check, History, PenLine, X } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router';
import type { Intention } from '../domain/followThrough';

interface Props {
  intention: Intention;
  /** "yesterday" or a weekday name. */
  dayName: string;
  /** The follow-up line has been added to today's notes during this visit. */
  added: boolean;
  onFollowUp: () => void;
  onHide: () => void;
}

/**
 * A gentle check-in on the user's own recent "Act" answer, shown above today's
 * journal. It asks, never judges: trying, not trying and "it went
 * differently" are all worth a line.
 */
export function IntentionCheckIn({ intention, dayName, added, onFollowUp, onHide }: Props) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="card relative px-5 pb-4 pt-5 md:px-6">
      <div className="flex items-center gap-2 pr-10">
        <History size={16} className="text-sage-deep" aria-hidden />
        <h2 id={headingId} className="eyebrow">
          Your plan from {dayName}
        </h2>
      </div>
      <button type="button" className="icon-btn absolute right-2 top-2 text-muted" onClick={onHide} aria-label={`Hide your plan from ${dayName} for now`}>
        <X size={18} aria-hidden />
      </button>
      <blockquote className="mt-3 border-l-2 border-sage pl-4">
        <p className="line-clamp-4 whitespace-pre-line font-serif text-[1.08rem] leading-snug text-forest text-pretty">{intention.text}</p>
        <footer className="mt-1.5 text-xs text-faint">Your Act answer for {intention.proverbReference}</footer>
      </blockquote>
      <p className="mt-3 text-[0.95rem] text-muted">Did you get to try it? However it went, it’s worth a line.</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-4">
        {/* Focus moves to the notes field, which announces the new line itself. */}
        {added ? (
          <span className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-sage-deep">
            <Check size={16} aria-hidden /> Started in your notes below
          </span>
        ) : (
          <button type="button" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-forest hover:underline" onClick={onFollowUp}>
            <PenLine size={16} aria-hidden /> Note how it went
          </button>
        )}
        <Link to={`/journal/${intention.entryId}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted hover:text-forest hover:underline">
          Open that entry <ArrowUpRight size={14} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
