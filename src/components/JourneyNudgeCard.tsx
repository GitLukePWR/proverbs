import { ArrowRight, CircleCheck, Route } from 'lucide-react';
import { Link } from 'react-router';
import { getProverb } from '../content/library';
import { journeyStepPath, type JourneyNudge } from '../domain/journeys';
import type { TranslationId } from '../domain/types';
import { JourneyProgressBar } from './JourneyProgressBar';

/**
 * On the Done panel: where today fits in a journey, the journey to pick back
 * up, or one to try. One card, one link, so finishing the day points to a
 * meaningful next step without adding noise. Links carry IDs only.
 */
export function JourneyNudgeCard({ nudge, translationId, isToday }: { nudge: JourneyNudge; translationId: TranslationId; isToday: boolean }) {
  const { journey, progress } = nudge;
  const total = journey.steps.length;
  const next = progress.nextIndex === null ? null : journey.steps[progress.nextIndex];
  const nextProverb = next && getProverb(next.proverbId, translationId);
  const day = isToday ? 'Today' : 'This day';
  const heading = nudge.kind === 'here' ? 'Part of a journey' : nudge.kind === 'continue' ? 'Keep going' : 'Try a journey';

  const nextNumber = (progress.nextIndex ?? 0) + 1;
  // Today's proverb may be a later step of a journey not yet begun: then the next open step is a start, not a "next".
  const startingOut = nudge.kind === 'here' && progress.doneCount === 1 && nextNumber < nudge.step;
  const reflected = `${progress.doneCount} of ${total} reflected`;

  return (
    <div className="mx-auto mt-7 max-w-md border-t border-line pt-6 text-left">
      <h3 className="eyebrow flex items-center justify-center gap-1.5">
        <Route size={16} aria-hidden /> {heading}
      </h3>
      {progress.complete ? (
        <Link
          to={`/journey/${journey.id}`}
          aria-label={`${journey.title} complete. You’ve reflected on every step. See the whole path.`}
          className="group mt-3 flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-sage-wash px-5 py-4 transition-colors hover:bg-sage-wash/70"
        >
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 font-serif text-title-sm text-forest">
              <CircleCheck size={16} className="shrink-0 text-sage-deep" aria-hidden /> {journey.title} complete
            </span>
            <span className="mt-0.5 block text-body-sm leading-relaxed text-forest/85">
              {nudge.kind === 'here' ? `${day}’s proverb was step ${nudge.step} of ${total}. ` : ''}
              You’ve reflected on every step. See the whole path.
            </span>
          </span>
          <ArrowRight size={20} className="shrink-0 text-forest transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      ) : nudge.kind === 'suggest' || !next || !nextProverb ? (
        <Link
          to={`/journey/${journey.id}`}
          aria-label={`${journey.title}: ${journey.summary} ${progress.doneCount === 0 ? `${total} steps` : reflected}. See the journey.`}
          className="group mt-3 flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-line bg-paper px-5 py-3.5 transition-colors hover:border-line-strong"
        >
          <div className="min-w-0 flex-1">
            <span className="block font-serif text-title-sm leading-snug text-forest">{journey.title}</span>
            <span className="mt-0.5 block text-body-sm leading-relaxed text-muted">{journey.summary}</span>
            <div className="mt-2">
              <JourneyProgressBar done={progress.doneCount} total={total} compact />
            </div>
          </div>
          <ArrowRight size={20} className="shrink-0 text-forest transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      ) : (
        <Link
          to={journeyStepPath(journey.id, next.proverbId)}
          aria-label={`${startingOut ? 'Start' : 'Next'} in ${journey.title}: step ${nextNumber}, ${next.title}, ${nextProverb.reference}. ${reflected}.`}
          className="group mt-3 flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-line bg-paper px-5 py-3.5 transition-colors hover:border-line-strong"
        >
          <div className="min-w-0 flex-1">
            <span className="block text-caption text-muted">
              {journey.title}
              {nudge.kind === 'here' && ` · ${day} was step ${nudge.step} of ${total}`}
            </span>
            <span className="mt-0.5 block font-medium text-ink">
              {startingOut ? 'Start at the beginning' : 'Next'}: {next.title}
            </span>
            <span className="block text-caption text-muted">
              Step {nextNumber} · {nextProverb.reference}
            </span>
            <div className="mt-2">
              <JourneyProgressBar done={progress.doneCount} total={total} compact />
            </div>
          </div>
          <ArrowRight size={20} className="shrink-0 text-forest transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}
    </div>
  );
}
