import { ArrowRight, CircleCheck, Play, RotateCcw } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router';
import { reviewLimitMessage, reviewTime, type ReviewStatus } from '../../domain/review';

interface Props {
  status: ReviewStatus;
  onStart: () => void;
  /**
   * `full` (Practise and the one-page view): every state with something to
   * say. `prompt` (the Done step): only when there is a review to do.
   */
  variant?: 'full' | 'prompt';
  /** `quiet` beside today's lesson, so the lesson stays the main action; `primary` on the Review screen. */
  emphasis?: 'primary' | 'quiet';
}

/**
 * Review on Today: "3 to review" with a Start button, a review to continue,
 * or a calm note once today's reviews are done. Shows nothing when nothing
 * has been learned or is due, so a new user never sees an empty card.
 */
export function ReviewCard({ status, onStart, variant = 'full', emphasis = 'primary' }: Props) {
  const headingId = useId();
  const actionable = status.kind === 'ready' || status.kind === 'in-progress';
  if (status.kind === 'empty' || (variant === 'prompt' && !actionable)) return null;

  const heading =
    status.kind === 'in-progress'
      ? 'Continue your review'
      : status.kind === 'ready'
        ? `${status.count} to review`
        : 'Reviewed for today';
  const body =
    status.kind === 'in-progress'
      ? `${status.answered} of ${status.total} done. ${reviewTime(status.total - status.answered)} to finish.`
      : status.kind === 'ready'
        ? `Proverbs you’ve learned, back just as they start to fade. ${reviewTime(status.count)}.`
        : status.kind === 'limit'
          ? reviewLimitMessage(status.reviewedToday)
          : `${status.reviewedToday} reviewed today. Nothing else is due.`;

  return (
    <section aria-labelledby={headingId} className="card overflow-hidden" data-review-card={status.kind}>
      <div className="flex items-start gap-4 px-5 py-5 md:px-7 md:py-6">
        <span
          aria-hidden
          className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${actionable ? 'bg-sage-wash text-sage-deep' : 'bg-cream text-sage-deep'}`}
        >
          {actionable ? <RotateCcw size={19} /> : <CircleCheck size={20} />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="eyebrow">Review</p>
          <h2 id={headingId} className="mt-1 font-serif text-[1.35rem] leading-tight text-forest text-balance">
            {heading}
          </h2>
          <p className="mt-1 text-[0.95rem] leading-relaxed text-muted text-pretty">{body}</p>
          {status.kind === 'in-progress' && (
            <div className="mt-3 h-2 max-w-48 overflow-hidden rounded-full bg-line" aria-hidden>
              <div className="h-full origin-left rounded-full bg-sage-deep" style={{ transform: `scaleX(${status.answered / status.total})` }} />
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-2 border-t border-line bg-cream/40 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-end md:px-7">
        {actionable ? (
          <button type="button" className={`${emphasis === 'primary' ? 'btn-primary' : 'btn-quiet'} min-h-12 sm:min-w-44`} onClick={onStart}>
            <Play size={15} aria-hidden />
            {status.kind === 'in-progress' ? 'Continue review' : 'Start review'}
          </button>
        ) : (
          <Link to="/review" className="btn-quiet">
            Your proverbs <ArrowRight size={15} aria-hidden />
          </Link>
        )}
      </div>
    </section>
  );
}
