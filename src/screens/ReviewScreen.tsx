import { ChevronRight, CircleCheck, Lock, RotateCcw, Sunrise, TrendingDown } from 'lucide-react';
import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { MasteryIndicator } from '../components/MasteryIndicator';
import { ReviewCard } from '../components/review/ReviewCard';
import { ReviewSession } from '../components/review/ReviewSession';
import { useOpenReview } from '../components/review/useOpenReview';
import { getProverb } from '../content/library';
import { topicLabel } from '../content/topics';
import { isDue, MASTERY_LABELS, masteryLevel, type MasteryLevel, type MasteryState } from '../domain/learning';
import { paywallPath } from '../domain/entitlement';
import { GOING_BACK } from '../domain/navigation';
import { DRILL_SIZE, drillTopics, masteryCounts, nextDueDate, nextDueLabel, reviewLimitMessage, type ReviewSession as Session } from '../domain/review';
import { isKnownProverb, reviewTopicsOf, useReview } from '../hooks/useReview';
import { useLearning, usePreferences } from '../hooks/useStores';

/**
 * Review: proverbs already learned, back just as they start to fade. With a
 * session open (`?session=<id>`, so a reload resumes it) it is the session
 * itself; otherwise where review stands today (something to start or
 * continue, today's limit reached, or nothing due) and how well each
 * practised proverb is known.
 */
export function ReviewScreen() {
  const review = useReview();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const openReview = useOpenReview(review.start);

  const openId = params.get('session');
  const stored = review.session;
  // A session is opened only by its id, so a stale address never opens a different review.
  const live = openId && stored && stored.id === openId && stored.proverbs.some((p) => isKnownProverb(p.proverbId)) ? stored : null;
  // The session this tab opened stays on screen even if another tab replaces
  // the stored one (a new review after midnight, say): its items are fixed and
  // its answers are recorded against its own id, so nothing is lost.
  const [held, setHeld] = useState<Session | null>(null);
  if (live && held?.id !== live.id) setHeld(live);
  const session = live ?? (held && held.id === openId ? held : null);

  // An address for a session that is no longer stored (cleared, or replaced in
  // another tab) shows the overview instead, and drops the stale id.
  useEffect(() => {
    if (openId && !session) {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete('session');
          return next;
        },
        { replace: true },
      );
    }
  }, [openId, session, setParams]);

  const close = () => {
    if ((location.state as { reviewPushed?: boolean } | null)?.reviewPushed) navigate(-1);
    else
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete('session');
          return next;
        },
        { replace: true, state: GOING_BACK },
      );
  };

  if (session) {
    return (
      <div className="mx-auto max-w-[44rem]">
        {/* The player's own headings are the questions; this keeps the page's one h1. */}
        <h1 className="sr-only">Review</h1>
        <ReviewSession session={session} onClose={close} onFinish={close} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[44rem]">
      <header className="mb-6 md:mb-8">
        <h1 className="font-serif text-display leading-tight tracking-[-0.015em] text-forest md:text-display-lg">Review</h1>
        <p className="mt-1 max-w-prose text-ui leading-relaxed text-muted">
          Proverbs you’ve learned come back just as they start to fade. A few minutes keeps them with you.
        </p>
      </header>

      <div className="space-y-8 md:space-y-10">
        <Status review={review} onStart={openReview} />
        <AdvancedReview review={review} />
        <YourProverbs today={review.today} atLimit={review.status.kind === 'limit'} />
      </div>
    </div>
  );
}

function Status({ review, onStart }: { review: ReturnType<typeof useReview>; onStart: () => void }) {
  const { status, today } = review;
  const record = useLearning();
  const next = useMemo(() => nextDueDate(Object.values(record.mastery).filter((s) => isKnownProverb(s.proverbId)), today), [record, today]);
  const nextLine = next ? `The next one comes round ${nextDueLabel(next, today)}.` : '';

  switch (status.kind) {
    case 'ready':
    case 'in-progress':
      return <ReviewCard status={status} onStart={onStart} />;
    case 'limit':
      return (
        <Resting icon={<Sunrise size={24} />} title="Reviewed for today" state="limit">
          <p>{reviewLimitMessage(status.reviewedToday)}</p>
          <p className="mt-3">
            <Link
              to={paywallPath('unlimitedReview')}
              data-premium-link="unlimitedReview"
              className="inline-flex min-h-11 items-center gap-1 font-medium text-forest underline decoration-1 underline-offset-4"
            >
              Unlimited review is part of Premium
              <ChevronRight size={16} aria-hidden />
            </Link>
          </p>
        </Resting>
      );
    case 'done':
      return (
        <Resting icon={<CircleCheck size={24} />} title="Reviewed for today" state="done">
          <p>
            {status.reviewedToday} reviewed today. Nothing else is due. {nextLine}
          </p>
        </Resting>
      );
    case 'empty':
      return (
        <Resting
          icon={<RotateCcw size={24} />}
          title="Nothing due"
          state="empty"
          action={
            status.learned === 0 && (
              <Link to="/?step=practise" className="btn-primary">
                Go to today’s lesson
              </Link>
            )
          }
        >
          <p>
            {status.learned > 0
              ? `Your proverbs are holding. ${nextLine}`
              : 'As you practise proverbs in today’s lesson, they’ll come back here just before they start to fade.'}
          </p>
        </Resting>
      );
  }
}

/**
 * Advanced review (Premium): "weakest first" and a drill on one topic, for
 * extra practice whatever is due. Free users see what it is, quietly, with
 * one link to Premium. Shown once something has been learned.
 */
function AdvancedReview({ review }: { review: ReturnType<typeof useReview> }) {
  const record = useLearning();
  const headingId = useId();
  const states = useMemo(() => Object.values(record.mastery).filter((s) => isKnownProverb(s.proverbId)), [record]);
  const topics = useMemo(() => drillTopics(states, reviewTopicsOf), [states]);
  const start = useOpenReview(review.startDrill);
  if (topics.length === 0) return null;

  if (!review.unlimited) {
    return (
      <section aria-labelledby={headingId} data-advanced-review="locked" className="rounded-2xl border border-dashed border-line-strong bg-cream/60 px-5 py-5 md:px-6">
        <div className="flex items-start gap-3">
          <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-wash text-sage-deep">
            <Lock size={16} />
          </span>
          <div className="min-w-0">
            <h2 id={headingId} className="font-serif text-title leading-snug text-forest">
              Advanced review
            </h2>
            <p className="mt-1 text-body-sm leading-relaxed text-muted text-pretty">
              Practise your weakest proverbs first, or drill one topic, whenever you like. Included with Wize Premium.
            </p>
            <Link
              to={paywallPath('weakestFirst')}
              data-premium-link="weakestFirst"
              className="-ml-1 mt-1 inline-flex min-h-11 items-center gap-1 rounded-full px-1 text-body-sm font-medium text-forest underline decoration-1 underline-offset-4"
            >
              See what Premium includes
              <ChevronRight size={16} aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby={headingId} data-advanced-review="open" className="card px-5 py-6 md:px-7">
      <p className="eyebrow">Premium</p>
      <h2 id={headingId} className="mt-1.5 font-serif text-title-lg leading-tight text-forest">
        More practice
      </h2>
      <p className="mt-1 text-body-sm leading-relaxed text-muted text-pretty">
        Up to {DRILL_SIZE} proverbs, whatever is due. Extra practice never rushes a proverb’s next review.
      </p>
      <button type="button" className="btn-quiet mt-4 min-h-12 w-full sm:w-auto" onClick={() => start({ kind: 'weakest' })}>
        <TrendingDown size={16} aria-hidden /> Weakest first
      </button>
      <fieldset className="mt-5">
        <legend className="mb-2 text-body-sm font-medium text-ink">Or drill one topic</legend>
        <div className="flex flex-wrap gap-2">
          {topics.map(({ topic, count }) => (
            <button key={topic} type="button" className="chip gap-1.5" onClick={() => start({ kind: 'topic', topic })}>
              {topicLabel(topic)}
              <span className="text-caption tabular-nums text-muted">
                {count}
                <span className="sr-only"> learned</span>
              </span>
            </button>
          ))}
        </div>
      </fieldset>
    </section>
  );
}

function Resting({ icon, title, state, children, action }: { icon: ReactNode; title: string; state: string; children: ReactNode; action?: ReactNode }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} data-review-state={state} className="card flex flex-col items-center px-6 py-10 text-center md:py-12">
      <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-full bg-sage-wash text-sage-deep">
        {icon}
      </span>
      <h2 id={headingId} className="mt-4 font-serif text-title-lg leading-tight text-forest">
        {title}
      </h2>
      <div className="mt-2 max-w-sm text-ui leading-relaxed text-muted text-pretty">{children}</div>
      {action && <div className="mt-6">{action}</div>}
    </section>
  );
}

const LEVELS: readonly MasteryLevel[] = [1, 2, 3, 4, 5];

/** How well each practised proverb is known: a count per level, then each proverb with its level. */
function YourProverbs({ today, atLimit }: { today: string; atLimit: boolean }) {
  const record = useLearning();
  const prefs = usePreferences();
  const headingId = useId();
  const counts = useMemo(() => masteryCounts(record.mastery, isKnownProverb), [record]);
  const proverbs = useMemo(() => {
    const known = Object.values(record.mastery).filter((s) => isKnownProverb(s.proverbId));
    return known
      .map((state) => ({ state, proverb: getProverb(state.proverbId, prefs.translationId) }))
      .filter((p): p is { state: MasteryState; proverb: NonNullable<typeof p.proverb> } => p.proverb !== undefined)
      .sort(
        (a, b) =>
          masteryLevel(b.state) - masteryLevel(a.state) ||
          a.proverb.chapter - b.proverb.chapter ||
          a.proverb.verseStart - b.proverb.verseStart,
      );
  }, [record, prefs.translationId]);

  if (proverbs.length === 0) return null;
  const learned = proverbs.filter((p) => p.state.box > 0).length;

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="eyebrow px-1">
        Your proverbs
      </h2>
      <p className="mt-1.5 px-1 text-body-sm text-muted">
        {learned} learned{counts[0] > 0 && `, ${counts[0]} still new`}.
      </p>

      <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5" aria-label="Proverbs at each level">
        {LEVELS.map((level) => (
          <li key={level} className={`flex flex-col gap-2 rounded-2xl bg-sage-wash/60 px-3.5 py-3 ${level === 5 ? 'col-span-2 sm:col-span-1' : ''}`}>
            <span className="font-serif text-title-lg leading-none text-forest tabular-nums">{counts[level]}</span>
            <MasteryIndicator level={level} />
          </li>
        ))}
      </ul>

      <ul className="mt-5 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper" aria-label="Each proverb’s level">
        {proverbs.map(({ state, proverb }) => (
          <li key={proverb.id}>
            <Link
              to={`/proverb/${proverb.id}`}
              className="group flex min-h-14 items-center gap-3 px-4 py-3 transition-colors hover:bg-sage-wash/50 md:px-5"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-serif text-lead text-forest">{proverb.reference}</span>
                <span className="mt-0.5 block text-body-sm text-muted">{proverb.topics.slice(0, 3).map(topicLabel).join(' · ')}</span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1">
                <MasteryIndicator level={masteryLevel(state)} />
                {isDue(state, today) && (
                  // At today's free limit a due proverb waits for tomorrow.
                  <span className={`text-caption font-medium ${atLimit ? 'text-muted' : 'text-sage-deep'}`}>{atLimit ? 'Back tomorrow' : 'Due for review'}</span>
                )}
              </span>
              <ChevronRight size={16} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 px-1 text-caption text-muted">
        Levels: {LEVELS.map((l) => MASTERY_LABELS[l]).join(', ')}. A proverb moves up when you recall it after a gap, and back to {MASTERY_LABELS[1]} if it slips.
      </p>
    </section>
  );
}
