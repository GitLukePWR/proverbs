import { ArrowRight, Check } from 'lucide-react';
import { forwardRef, useId, type ReactNode } from 'react';
import { completeMessage, type LessonSummary } from '../../domain/lessonRun';

interface Props {
  summary: LessonSummary;
  /** The heading (default "Lesson complete"). */
  title?: string;
  /** The line under the heading, chosen from how it went (default `completeMessage`). */
  message?: (summary: LessonSummary) => string;
  /** Settle the tick in (when the lesson has just been finished, not on a later look). */
  celebrate: boolean;
  /**
   * Rewards earned by the lesson (S7: XP and today’s goal). Rendered
   * between the results and what comes next.
   */
  reward?: ReactNode;
  /** What to take into the day (Live It Today). */
  children?: ReactNode;
  finishLabel: string;
  onFinish: () => void;
  /** Show the practised and answered-well counts (default). The placement check hides them. */
  stats?: boolean;
}

/**
 * The finish: a small tick, how it went in plain words, and what's next.
 * Quiet on purpose: the day's one celebration is at Done (DoneMark).
 */
export const LessonComplete = forwardRef<HTMLHeadingElement, Props>(function LessonComplete(
  { summary, title = 'Lesson complete', message = completeMessage, celebrate, reward, children, finishLabel, onFinish, stats = true },
  headingRef,
) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="animate-rise card px-6 py-8 text-center md:px-10 md:py-10">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage-wash text-sage-deep">
        <Check size={24} strokeWidth={2.5} className={celebrate ? 'animate-tick' : ''} aria-hidden />
      </span>

      <h2 ref={headingRef} id={headingId} tabIndex={-1} className="mt-4 font-serif text-display leading-tight text-forest outline-none">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-ui leading-relaxed text-muted text-pretty">{message(summary)}</p>

      {stats && (
        <dl className={`mx-auto mt-6 grid gap-2.5 ${summary.graded > 0 ? 'max-w-xs grid-cols-2' : 'max-w-40'}`}>
          <Stat label="Practised" value={String(summary.practised)} />
          {summary.graded > 0 && <Stat label="Answered well" value={`${summary.correct} of ${summary.graded}`} />}
        </dl>
      )}
      {stats && summary.reflections > 0 && (
        <p className="mt-3 text-caption text-muted">
          Scenario choices are judgement calls, so they aren’t scored.
        </p>
      )}

      {/* XP earned by this lesson and today’s goal (S7). */}
      {reward && <div className="mt-6">{reward}</div>}

      {children && <div className="mt-7 text-left">{children}</div>}

      {/*
        The next step comes after what to take into the day, in the page's own
        flow: nothing floats over the takeaway, and the finish reads top to
        bottom like the rest of the lesson.
      */}
      <div className="mt-7 flex justify-center">
        <button type="button" className="btn-primary min-h-12 w-full sm:w-auto sm:min-w-48" onClick={onFinish}>
          {finishLabel} <ArrowRight size={16} aria-hidden />
        </button>
      </div>
    </section>
  );
});

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col-reverse rounded-2xl bg-sage-wash/70 px-2 py-3.5">
      <dt className="mt-1 text-micro font-medium leading-tight text-muted">{label}</dt>
      <dd className="font-serif text-title-lg leading-none text-forest tabular-nums">{value}</dd>
    </div>
  );
}
