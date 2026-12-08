import { ArrowRight, Check } from 'lucide-react';
import { forwardRef, useId, type CSSProperties, type ReactNode } from 'react';
import { completeMessage, type LessonSummary } from '../../domain/lessonRun';

interface Props {
  summary: LessonSummary;
  /** The heading (default "Lesson complete"). */
  title?: string;
  /** The line under the heading, chosen from how it went (default `completeMessage`). */
  message?: (summary: LessonSummary) => string;
  /** Play the celebration (when the lesson has just been finished, not on a later look). */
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
  /** Show the practised, answered-well and accuracy figures (default). The placement check hides them. */
  stats?: boolean;
}

const SPARKS = 10;

/**
 * The finish: a calm celebration (a badge that settles in while a ring of
 * light spreads once and fades), how it went in plain words, and what's
 * next. With reduced motion everything is simply there.
 */
export const LessonComplete = forwardRef<HTMLHeadingElement, Props>(function LessonComplete(
  { summary, title = 'Lesson complete', message = completeMessage, celebrate, reward, children, finishLabel, onFinish, stats = true },
  headingRef,
) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="animate-rise card px-6 py-8 text-center md:px-10 md:py-10">
      <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
        {celebrate &&
          Array.from({ length: SPARKS }, (_, i) => (
            <span
              key={i}
              aria-hidden
              className={`animate-glow-out absolute left-1/2 top-1/2 -ml-1 -mt-1 h-2 w-2 rounded-full ${i % 2 ? 'bg-sage' : 'bg-sage-deep'}`}
              style={{ '--angle': `${(360 / SPARKS) * i}deg`, '--reach': i % 2 ? '46px' : '58px' } as CSSProperties}
            />
          ))}
        <span className={`flex h-16 w-16 items-center justify-center rounded-full bg-sage-deep text-cream ${celebrate ? 'animate-badge-in' : ''}`}>
          <Check size={32} strokeWidth={2.5} aria-hidden />
        </span>
      </div>

      <h2 ref={headingRef} id={headingId} tabIndex={-1} className="mt-5 font-serif text-[1.8rem] leading-tight text-forest outline-none md:text-[2.1rem]">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-[0.98rem] leading-relaxed text-muted text-pretty">{message(summary)}</p>

      {stats && (
        <dl className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-2.5">
          <Stat label="Practised" value={String(summary.practised)} />
          <Stat label="Answered well" value={`${summary.correct} of ${summary.graded}`} />
          <Stat label="Accuracy" value={summary.accuracy === null ? '—' : `${summary.accuracy}%`} />
        </dl>
      )}
      {stats && summary.reflections > 0 && (
        <p className="mt-3 text-xs text-muted">
          Scenario choices are judgement calls, so they aren’t scored.
        </p>
      )}

      {/* XP earned by this lesson and today’s goal (S7). */}
      {reward && <div className="mt-6">{reward}</div>}

      {children && <div className="mt-7 text-left">{children}</div>}

      {/* On a phone the next step stays in reach above the tab bar while the finish is read. */}
      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 -mx-6 mt-7 flex justify-center bg-gradient-to-t from-paper from-70% to-transparent px-6 pb-1 pt-4 md:static md:mx-0 md:bg-none md:p-0">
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
      <dt className="mt-1 text-[0.72rem] font-medium leading-tight text-muted">{label}</dt>
      <dd className="font-serif text-[1.5rem] leading-none text-forest tabular-nums">{value}</dd>
    </div>
  );
}
