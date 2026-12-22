import { Bookmark, Check, ChevronRight, Footprints, PenLine } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { formatShortDate } from '../../domain/dates';
import type { Intention } from '../../domain/followThrough';
import type { DateKey } from '../../domain/types';

/**
 * What the user wrote and kept: their latest plan, in their words, with what
 * they said about it, and counts that open the Journal and Saved. Shown only
 * once there is something in it. Links carry ids, never the words.
 */
export function OwnWords({ plan, reflections, saved, today }: { plan: Intention | null; reflections: number; saved: number; today: DateKey }) {
  if (reflections === 0 && saved === 0) return null;
  const asks = !!plan && asksHowItWent(plan, today);
  return (
    <section aria-labelledby="profile-words" data-profile-words>
      <h2 id="profile-words" className="eyebrow mb-3">
        {reflections > 0 ? 'In your words' : 'Kept by you'}
      </h2>
      <div className="card overflow-hidden">
        {plan && (
          <Link
            to={`/journal/${encodeURIComponent(plan.entryId)}`}
            // The row asks "How did it go?", so the entry opens at the place to answer.
            state={asks ? { backLabel: 'Back', toPlan: true } : { backLabel: 'Back' }}
            className="group flex items-start gap-3 border-b border-line p-card transition-colors duration-200 ease-calm hover:bg-sage-wash/60"
            data-profile-plan
          >
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-body-sm text-muted">
                <Footprints size={16} className="shrink-0 text-sage-deep" aria-hidden />
                <span>
                  Your latest plan
                  {plan.day !== today && !plan.editedToday && (
                    <>
                      , <time dateTime={plan.day}>{formatShortDate(plan.day)}</time>
                    </>
                  )}
                </span>
              </span>
              <span className="own-words mt-2 line-clamp-4 whitespace-pre-line text-ink text-pretty">{plan.text}</span>
              <PlanStatus plan={plan} today={today} />
            </span>
            <ChevronRight size={20} className="mt-0.5 shrink-0 text-faint transition-transform duration-200 ease-calm group-hover:translate-x-0.5" aria-hidden />
          </Link>
        )}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-px bg-line">
          {reflections > 0 && (
            <Count to="/journal" icon={<PenLine size={16} aria-hidden />} value={reflections} label={reflections === 1 ? 'reflection' : 'reflections'} name="reflections" />
          )}
          {saved > 0 && (
            <Count to="/explore?tab=saved" icon={<Bookmark size={16} aria-hidden />} value={saved} label="saved" more={saved === 1 ? 'proverb' : 'proverbs'} name="saved" />
          )}
        </div>
      </div>
    </section>
  );
}

/** A plan from an earlier day with no answer yet. One edited today may have only just been written. */
function asksHowItWent(plan: Intention, today: DateKey): boolean {
  return !plan.followThrough && plan.day !== today && !plan.editedToday;
}

/** What the user has said about the plan. Never a guess: unanswered, it asks (the entry takes the answer). */
function PlanStatus({ plan, today }: { plan: Intention; today: DateKey }) {
  const outcome = plan.followThrough?.outcome;
  if (outcome === 'tried' || outcome === 'partly') {
    return (
      <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-sage-wash px-2.5 py-0.5 text-caption font-medium text-sage-deep" data-plan-status>
        <Check size={16} aria-hidden />
        {outcome === 'tried' ? 'You tried it' : 'You partly tried it'}
      </span>
    );
  }
  return (
    <span className={`mt-3 block text-body-sm ${asksHowItWent(plan, today) ? 'font-medium text-forest' : 'text-muted'}`} data-plan-status>
      {asksHowItWent(plan, today) ? 'How did it go?' : outcome ? 'Not tried yet' : plan.editedToday ? 'Edited today' : 'Written today'}
    </span>
  );
}

function Count({ to, icon, value, label, more, name }: { to: string; icon: ReactNode; value: number; label: string; /** The rest of the label, where there is no room to show it. */ more?: string; name: string }) {
  return (
    <Link to={to} className="flex min-h-14 items-center gap-2 bg-paper px-card py-3 text-body-sm text-muted transition-colors duration-200 ease-calm hover:bg-sage-wash" data-profile-count={name}>
      <span className="shrink-0 text-sage-deep">{icon}</span>
      <span>
        <span className="font-semibold tabular-nums text-ink">{value}</span> {label}{more && ' '}
        {more && <span className="sr-only">{more}</span>}
      </span>
    </Link>
  );
}
