import { ArrowRight, Route } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { getProverb } from '../content/library';
import { type Journey, journeyProgress, journeyStepPath, reflectedProverbIds } from '../domain/journeys';
import { GOING_BACK } from '../domain/navigation';
import { useJournalEntries, usePreferences } from '../hooks/useStores';

/** Marks history entries opened from a journey map, so returning to the map can go Back instead of stacking. */
export const fromJourneyState = (journeyId: string) => ({ fromJourney: journeyId });

/**
 * Return to the journey map without growing history: Back when this step was
 * opened from the map (directly or via "Next", which replaces), otherwise
 * replace this page with the map.
 */
function useBackToJourney(journeyId: string) {
  const navigate = useNavigate();
  const location = useLocation();
  const fromMap = (location.state as { fromJourney?: string } | null)?.fromJourney === journeyId;
  return (e: React.MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (fromMap) navigate(-1);
    else navigate(`/journey/${journeyId}`, { replace: true, state: GOING_BACK });
  };
}

/** Above a study opened from a journey: which journey, and which step. `step` is 1-based. */
export function JourneyStepBar({ journey, step }: { journey: Journey; step: number }) {
  const current = journey.steps[step - 1];
  const backToMap = useBackToJourney(journey.id);
  return (
    <Link
      to={`/journey/${journey.id}`}
      onClick={backToMap}
      className="mb-4 flex min-h-12 items-center gap-3 rounded-2xl border border-line bg-paper px-4 py-2.5 transition-colors hover:border-line-strong"
    >
      <Route size={16} className="shrink-0 text-sage-deep" aria-hidden />
      <span className="min-w-0 flex-1 text-body-sm leading-snug">
        <span className="font-medium text-forest">{journey.title}</span>
        <span className="text-muted">
          {' '}
          · Step {step} of {journey.steps.length}
        </span>
        {current && <span className="block text-caption text-muted">{current.title}</span>}
      </span>
    </Link>
  );
}

/**
 * After the journal on a journey step: the next step in order. On the last
 * step: a completion moment, a skipped step, or the way back to the map.
 * Moving between steps replaces this page in history, so Back returns to the
 * map rather than through every step.
 */
export function JourneyStepNav({ journey, step }: { journey: Journey; step: number }) {
  const entries = useJournalEntries();
  const prefs = usePreferences();
  const progress = useMemo(() => journeyProgress(journey, reflectedProverbIds(entries)), [journey, entries]);
  const location = useLocation();
  const backToMap = useBackToJourney(journey.id);
  const next = journey.steps[step];
  const nextProverb = next && getProverb(next.proverbId, prefs.translationId);
  // On the last step, point at a skipped step if there is one.
  const skipped = progress.nextIndex !== null && progress.nextIndex !== step - 1 ? journey.steps[progress.nextIndex] : undefined;

  return (
    <nav aria-label={`${journey.title} journey`}>
      {next && nextProverb ? (
        <Link
          to={journeyStepPath(journey.id, next.proverbId)}
          replace
          state={location.state}
          className="group flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-line bg-paper px-5 py-3.5 transition-colors hover:border-line-strong"
        >
          <span className="min-w-0">
            <span className="block text-caption text-muted">
              Next in {journey.title} · Step {step + 1} of {journey.steps.length}
            </span>
            <span className="mt-0.5 block font-medium text-ink">{next.title}</span>
            <span className="block text-caption text-muted">{nextProverb.reference}</span>
          </span>
          <ArrowRight size={20} className="shrink-0 text-forest transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      ) : progress.complete ? (
        <Link
          to={`/journey/${journey.id}`}
          onClick={backToMap}
          className="group flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-sage-wash px-5 py-4 transition-colors hover:bg-sage-wash/70 animate-rise"
        >
          <span className="min-w-0">
            <span className="block font-serif text-title-sm text-forest">Journey complete</span>
            <span className="mt-0.5 block text-body-sm leading-relaxed text-forest/85">
              You’ve reflected on every step of {journey.title}. See the whole path; your entries stay in your journal.
            </span>
          </span>
          <ArrowRight size={20} className="shrink-0 text-forest transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      ) : (
        <Link
          to={skipped ? journeyStepPath(journey.id, skipped.proverbId) : `/journey/${journey.id}`}
          replace={!!skipped}
          state={skipped ? location.state : undefined}
          onClick={skipped ? undefined : backToMap}
          className="group flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-line bg-paper px-5 py-3.5 transition-colors hover:border-line-strong"
        >
          <span className="min-w-0">
            <span className="block text-caption text-muted">
              Last step of {journey.title} · {progress.doneCount} of {journey.steps.length} reflected
            </span>
            <span className="mt-0.5 block font-medium text-ink">
              {skipped ? `Step ${(progress.nextIndex ?? 0) + 1}: ${skipped.title}` : 'Back to the journey'}
            </span>
            {skipped && <span className="block text-caption text-muted">Still open in this journey</span>}
          </span>
          <ArrowRight size={20} className="shrink-0 text-forest transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}
    </nav>
  );
}
