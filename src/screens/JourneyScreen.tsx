import { ArrowRight, Check, ChevronRight, GraduationCap, Route, SearchX } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useParams } from 'react-router';
import { BackLink } from '../components/BackLink';
import { EmptyState } from '../components/EmptyState';
import { JourneyProgressBar } from '../components/JourneyProgressBar';
import { JourneyRecap } from '../components/JourneyRecap';
import { fromJourneyState } from '../components/JourneyStep';
import { getJourney } from '../content/journeys';
import { getProverb } from '../content/library';
import { topicLabel } from '../content/topics';
import { journeyReflections } from '../domain/journeyRecap';
import { journeyProgress, journeyStepPath, reflectedProverbIds } from '../domain/journeys';
import { useJournalEntries, usePreferences } from '../hooks/useStores';

/**
 * A journey's map: what it is for, how far you are, and every step in order.
 * Progress comes from the journal, so it is always in step with what the
 * user has actually written.
 */
export function JourneyScreen() {
  const { id = '' } = useParams();
  const prefs = usePreferences();
  const entries = useJournalEntries();
  const journey = getJourney(id);
  const reflected = useMemo(() => reflectedProverbIds(entries), [entries]);
  const reflections = useMemo(() => (journey ? journeyReflections(journey, entries) : []), [journey, entries]);

  if (!journey) {
    return (
      <EmptyState
        icon={<SearchX size={24} />}
        title="Journey not found"
        headingLevel={1}
        action={<Link to="/explore" className="btn-primary">Explore</Link>}
      >
        This journey isn’t available. Browse the journeys in Explore instead.
      </EmptyState>
    );
  }

  const progress = journeyProgress(journey, reflected);
  const next = progress.nextIndex === null ? null : journey.steps[progress.nextIndex];
  const total = journey.steps.length;

  return (
    <div className="mx-auto max-w-[44rem] animate-rise">
      <BackLink fallback="/explore" />

      <header className="px-1">
        <p className="eyebrow inline-flex items-center gap-1.5">
          <Route size={16} aria-hidden /> Journey · {topicLabel(journey.topic)}
        </p>
        <h1 className="mt-2 font-serif text-display leading-tight tracking-[-0.015em] text-balance text-forest md:text-display-lg">
          {journey.title}
        </h1>
        <p className="mt-2 text-lead leading-relaxed text-pretty text-muted">{journey.summary}</p>
      </header>

      <section aria-labelledby="journey-progress" className="card mt-6 p-5 md:p-6">
        <h2 id="journey-progress" className="eyebrow">
          What you’ll practise
        </h2>
        <p className="prose-body mt-2 text-pretty text-ink/90">{journey.outcome}</p>
        <p className="mt-2 text-caption text-faint">Journey and step titles are written for Wize — interpretation, not Scripture.</p>

        <div className="mt-5">
          <JourneyProgressBar done={progress.doneCount} total={total} />
        </div>

        {next ? (
          <Link to={journeyStepPath(journey.id, next.proverbId)} state={fromJourneyState(journey.id)} className="btn-primary mt-5 w-full sm:w-auto">
            {progress.doneCount === 0 ? 'Start with step 1' : `Continue with step ${(progress.nextIndex ?? 0) + 1}`}
            <ArrowRight size={16} aria-hidden />
          </Link>
        ) : (
          <p className="mt-5 rounded-xl bg-sage-wash px-4 py-3 text-body-sm leading-relaxed text-forest">
            <strong className="font-semibold">Journey complete.</strong> You’ve reflected on every step. What you wrote is
            below, and any step is here to revisit.
          </p>
        )}
      </section>

      {progress.complete && <JourneyRecap journey={journey} reflections={reflections} complete />}

      <section aria-labelledby="journey-steps" className="mt-8">
        <h2 id="journey-steps" className="eyebrow mb-3 px-1">
          {total} steps
        </h2>
        <ol className="space-y-2.5">
          {journey.steps.map((step, i) => {
            const proverb = getProverb(step.proverbId, prefs.translationId);
            if (!proverb) return null;
            const done = progress.done[i];
            const isNext = progress.nextIndex === i;
            return (
              <li key={step.proverbId}>
                <Link
                  to={journeyStepPath(journey.id, step.proverbId)}
                  state={fromJourneyState(journey.id)}
                  aria-current={isNext ? 'step' : undefined}
                  className={`group flex min-h-[4.5rem] items-center gap-4 rounded-2xl border bg-paper px-4 py-3 transition-colors hover:border-line-strong md:px-5 ${
                    isNext ? 'border-forest/60' : 'border-line'
                  }`}
                >
                  <span
                    aria-hidden
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-body-sm font-semibold tabular-nums ${
                      done ? 'bg-sage-deep text-cream' : isNext ? 'border-2 border-forest text-forest' : 'border border-line-strong text-muted'
                    }`}
                  >
                    {done ? <Check size={16} strokeWidth={2.5} /> : i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium leading-snug text-ink">
                      <span className="sr-only">Step {i + 1}: </span>
                      {step.title}
                    </span>
                    <span className="mt-0.5 block text-caption text-muted">
                      {proverb.reference}
                      {done && <> · <span className="font-medium text-sage-deep">Reflected</span></>}
                      {isNext && <> · <span className="font-medium text-forest">Up next</span></>}
                    </span>
                  </span>
                  <ChevronRight size={16} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 px-1 text-caption leading-relaxed text-faint">
          Take the steps in any order, one a day or all at once. A step is ticked once you write anything about that proverb in your
          journal, including entries you wrote before starting this journey.
        </p>
        <Link
          to={`/learn?unit=${journey.id}`}
          className="mt-4 flex min-h-14 items-center gap-3.5 rounded-2xl border border-line bg-paper px-4 py-3 transition-colors hover:border-line-strong hover:bg-sage-wash/40 md:px-5"
        >
          <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-wash text-sage-deep">
            <GraduationCap size={16} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-medium text-forest">Practise these proverbs in Learn</span>
            <span className="block text-body-sm text-muted">A short lesson on each step, with how well you know it</span>
          </span>
          <ChevronRight size={20} className="shrink-0 text-faint" aria-hidden />
        </Link>
      </section>

      {!progress.complete && <JourneyRecap journey={journey} reflections={reflections} complete={false} />}
    </div>
  );
}
