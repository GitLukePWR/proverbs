import { ArrowRight, BookOpen, Play, RotateCcw, Snowflake, X } from 'lucide-react';
import { useId } from 'react';
import { addDays, dayNumber, fromDateKey } from '../domain/dates';
import type { WelcomeBack } from '../domain/habit';
import type { DateKey, Proverb } from '../domain/types';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "yesterday", "on Tuesday", or "the 3 days you were away". */
export function coveredPhrase(days: readonly DateKey[], today: DateKey, locale = 'en-GB'): string {
  if (days.length !== 1) return `the ${days.length} days you were away`;
  const day = days[0]!;
  if (day === addDays(today, -1)) return 'yesterday';
  if (dayNumber(today) - dayNumber(day) < 7) return fromDateKey(day).toLocaleDateString(locale, { weekday: 'long' });
  return fromDateKey(day).toLocaleDateString(locale, { day: 'numeric', month: 'long' });
}

/**
 * "Welcome back" after at least one missed day, with a short catch-up:
 * today's proverb, then up to three of the proverbs the next review session
 * takes, with a button that opens that session (S6). Never says a
 * streak was lost: if freezes covered the gap it says so; otherwise it
 * simply welcomes the user back.
 */
export function WelcomeBackPanel({
  info,
  today,
  todayProverb,
  reviews,
  levelName,
  practiceDays,
  onStart,
  review = null,
  onClose,
}: {
  info: WelcomeBack;
  today: DateKey;
  todayProverb: Proverb;
  reviews: readonly Proverb[];
  /** e.g. "level 3, Seeker"; null while still at level 1, where it says nothing. */
  levelName: string | null;
  practiceDays: number;
  onStart: () => void;
  /** Open the review session: "Start review", or "Continue review" for one under way. Null when there is no review to do today. */
  review?: { label: string; onStart: () => void } | null;
  onClose: () => void;
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="card animate-rise relative mt-6 p-card md:mt-8">
      <button type="button" onClick={onClose} className="icon-btn absolute right-2 top-2 md:right-3 md:top-3" aria-label="Close welcome back">
        <X size={20} aria-hidden />
      </button>
      <p className="eyebrow pr-12">Welcome back</p>
      <h2 id={titleId} className="mt-1 pr-10 font-serif text-title-lg leading-snug text-forest">
        {info.streakKept ? 'Your streak carried on' : 'Good to see you again'}
      </h2>

      {info.streakKept ? (
        <p className="mt-2 flex gap-2.5 text-body-sm leading-relaxed text-muted">
          <Snowflake size={20} className="mt-0.5 shrink-0 text-sage-deep" aria-hidden />
          <span>
            {info.coveredDays.length === 1 ? 'A streak freeze' : 'Streak freezes'} covered {coveredPhrase(info.coveredDays, today)}, so your {info.streak}-day streak carries on.
          </span>
        </p>
      ) : (
        <p className="mt-2 text-body-sm leading-relaxed text-muted">
          Everything you’ve done is still here: {plural(practiceDays, 'day', 'days')} of practice{levelName ? <>, and you’re at {levelName}</> : null}. Here’s a short way back in.
        </p>
      )}

      <h3 className="mt-5 text-body-sm font-semibold text-ink">A short catch-up</h3>
      <ol className="mt-2 divide-y divide-line rounded-xl border border-line">
        <li className="flex items-start gap-3 px-4 py-3">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-wash text-forest">
            <BookOpen size={16} aria-hidden />
          </span>
          <p className="min-w-0 text-body-sm leading-relaxed">
            <span className="block font-semibold text-ink">Today’s proverb · <span className="whitespace-nowrap">{todayProverb.reference}</span></span>
            <span className="block text-muted">{todayProverb.gist}</span>
          </p>
        </li>
        {reviews.map((p) => (
          <li key={p.id} className="flex items-start gap-3 px-4 py-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-wash text-forest">
              <RotateCcw size={16} aria-hidden />
            </span>
            <p className="min-w-0 flex-1 text-body-sm leading-relaxed">
              <span className="block font-semibold text-ink">
                {p.reference}
                <span className="ml-2 text-caption font-medium text-sage-deep">Due for review</span>
              </span>
              <span className="block text-muted">{p.gist}</span>
            </p>
          </li>
        ))}
      </ol>

      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={onStart} className="btn-primary">
          Start with today’s proverb <ArrowRight size={16} aria-hidden />
        </button>
        {review && reviews.length > 0 && (
          <button type="button" onClick={review.onStart} className="btn-quiet min-h-11">
            <Play size={16} aria-hidden /> {review.label}
          </button>
        )}
      </div>
    </section>
  );
}
