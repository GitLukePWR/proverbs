import { Lock, Play, Sparkles } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router';
import { MasteryIndicator } from '../components/MasteryIndicator';
import { PathLesson } from '../components/path/PathLesson';
import { PathMap, nodeReference, nodeTitle, unitAnchor } from '../components/path/PathMap';
import { services } from '../app/services';
import { getProverb } from '../content/library';
import { LEARNING_PATH, pathRoundToOpen } from '../content/path';
import { canOpen, parseRound, unitOf, type PathState } from '../domain/path';
import { useLearnPath } from '../hooks/useLearnPath';
import { useLearning } from '../hooks/useStores';

interface Props {
  /**
   * Whether the user has Wize Premium (every unit open). Free by default.
   * TODO(S11): pass the entitlement from the EntitlementProvider here.
   */
  premium?: boolean;
}

/**
 * Learn: the path of every lesson, unit by unit. Units are the journeys and
 * themes; each lesson is one proverb, with its mastery. The suggested next
 * lesson is at the top and marked on the path, and the screen opens on the
 * unit you are in. With a lesson open (`?lesson=<proverb>&round=<n>`, so a
 * reload resumes it) the screen is the lesson itself.
 */
export function LearnScreen({ premium = false }: Props) {
  const { state, todayProverbId } = useLearnPath({ premium });
  const record = useLearning();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();
  const [returnTo, setReturnTo] = useState<string | null>(null);

  const lessonParam = params.get('lesson');
  const round = parseRound(params.get('round'));
  const access = { premium, todayProverbId };
  // A lesson opens only for a known proverb the user can open, so an old or
  // shared address never gets round the free rule.
  const lessonId = lessonParam && getProverb(lessonParam) && canOpen(LEARNING_PATH, { proverbId: lessonParam }, access) ? lessonParam : null;
  const lessonOpen = lessonId !== null && round !== null;

  // An address with no usable lesson drops it; one with no round gets the round to open.
  const unusable = lessonParam !== null && (lessonId === null || round === null);
  useEffect(() => {
    if (!unusable) return;
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (lessonId === null) {
          next.delete('lesson');
          next.delete('round');
        } else next.set('round', String(pathRoundToOpen(services.learning.repository.getSnapshot().attempts, lessonId)));
        return next;
      },
      { replace: true },
    );
  }, [unusable, lessonId, setParams]);

  const start = (proverbId: string) => {
    const next = new URLSearchParams(params);
    next.delete('unit');
    next.set('lesson', proverbId);
    next.set('round', String(pathRoundToOpen(record.attempts, proverbId)));
    navigate({ search: `?${next}` }, { state: { lessonPushed: true } });
  };

  const close = () => {
    if (lessonId) setReturnTo(lessonId);
    if ((location.state as { lessonPushed?: boolean } | null)?.lessonPushed) navigate(-1);
    else
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete('lesson');
          next.delete('round');
          return next;
        },
        { replace: true },
      );
  };

  if (lessonOpen) {
    const unit = unitOf(LEARNING_PATH, lessonId);
    return (
      <PathLesson
        proverbId={lessonId}
        round={round}
        reference={nodeReference(lessonId)}
        unitTitle={unit?.title ?? 'Learn'}
        onClose={close}
        onFinish={close}
      />
    );
  }

  return (
    <PathOverview
      state={state}
      premium={premium}
      onStart={start}
      returnTo={returnTo}
      onReturned={() => setReturnTo(null)}
      // Open on the current unit when arriving (not on Back, which restores the scroll), or on a unit asked for.
      scrollToUnit={params.get('unit') ?? (navigationType !== 'POP' || location.key === 'default' ? state.currentUnitId : null)}
    />
  );
}

interface OverviewProps {
  state: PathState;
  premium: boolean;
  onStart: (proverbId: string) => void;
  /** The lesson just closed: its node takes focus, so the learner sees its new mastery. */
  returnTo: string | null;
  onReturned: () => void;
  scrollToUnit: string | null;
}

function PathOverview({ state, premium, onStart, returnTo, onReturned, scrollToUnit }: OverviewProps) {
  // Bring the current unit into view once, when the screen opens.
  const scrolled = useRef(false);
  useLayoutEffect(() => {
    if (scrolled.current || returnTo) return;
    scrolled.current = true;
    if (!scrollToUnit || scrollToUnit === state.units[0]?.unit.id) return;
    document.getElementById(unitAnchor(scrollToUnit))?.scrollIntoView({ block: 'start' });
  }, [scrollToUnit, returnTo, state.units]);

  // Back from a lesson: focus its node (scrolling it into view if needed).
  useEffect(() => {
    if (!returnTo) return;
    const frame = requestAnimationFrame(() => {
      const node = document.querySelector<HTMLElement>(`[data-node="${returnTo}"]`);
      node?.focus({ preventScroll: true });
      node?.scrollIntoView({ block: 'center' });
      onReturned();
    });
    return () => cancelAnimationFrame(frame);
  }, [returnTo, onReturned]);

  const locked = state.units.filter((u) => !u.open).length;

  return (
    <div className="animate-rise mx-auto max-w-[44rem] lg:grid lg:max-w-none lg:grid-cols-[16rem_minmax(0,44rem)] lg:justify-center lg:gap-12">
      <UnitIndex state={state} />

      <div>
        <header className="mb-6 px-1 md:mb-8">
          <h1 className="font-serif text-[2.1rem] leading-tight tracking-[-0.015em] text-forest md:text-[2.6rem]">Learn</h1>
          <p className="mt-1 max-w-prose text-[0.98rem] leading-relaxed text-muted text-pretty">
            Every proverb in Wize, theme by theme. Each lesson takes about three minutes, and what you practise comes back in Review.
          </p>
          <OverallProgress practised={state.practised} total={state.total} />
        </header>

        <UpNext state={state} premium={premium} locked={locked} onStart={onStart} />

        <div className="mt-10">
          <PathMap state={state} onStart={onStart} />
        </div>
      </div>
    </div>
  );
}

function OverallProgress({ practised, total }: { practised: number; total: number }) {
  return (
    <div className="mt-4 max-w-sm">
      <p className="text-sm text-muted tabular-nums">
        <span className="font-medium text-forest">{practised}</span> of {total} proverbs practised
      </p>
      <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sage-wash">
        <div
          className="h-full origin-left rounded-full bg-sage-deep transition-transform duration-[var(--motion-slow)] ease-settle"
          style={{ transform: `scaleX(${total ? practised / total : 0})` }}
        />
      </div>
    </div>
  );
}

/** The suggested next lesson, so the way on is obvious without scrolling. */
function UpNext({ state, premium, locked, onStart }: { state: PathState; premium: boolean; locked: number; onStart: (proverbId: string) => void }) {
  const headingId = useId();
  const next = state.next;

  if (!next) {
    return (
      <section aria-labelledby={headingId} className="card px-5 py-6 md:px-7">
        <p className="eyebrow inline-flex items-center gap-1.5">
          <Sparkles size={13} aria-hidden /> Up next
        </p>
        <h2 id={headingId} className="mt-2 font-serif text-[1.45rem] leading-tight text-forest">
          {premium || locked === 0 ? 'Every lesson practised' : 'Every open lesson practised'}
        </h2>
        <p className="mt-1.5 text-[0.98rem] leading-relaxed text-muted text-pretty">
          {premium || locked === 0
            ? 'Lessons come back in Review as they start to fade, and you can practise any of them again below.'
            : 'Each day’s proverb opens its unit for that day, and every unit is included with Wize Premium. You can practise any open lesson again below.'}
          {/* TODO(S11): for free users, a calm way into the paywall here. */}
        </p>
      </section>
    );
  }

  const unit = state.units.find((u) => u.unit.id === next.unitId)!;
  const node = unit.nodes.find((n) => n.proverbId === next.proverbId)!;
  return (
    <section aria-labelledby={headingId} className="card overflow-hidden" data-up-next={node.proverbId}>
      <div className="px-5 pb-5 pt-6 md:px-7">
        <p className="eyebrow inline-flex items-center gap-1.5">
          <Sparkles size={13} aria-hidden /> {node.inProgress ? 'Pick up where you left off' : 'Up next'}
        </p>
        <h2 id={headingId} className="mt-2 font-serif text-[1.5rem] leading-tight text-forest text-balance">
          {nodeTitle(node)}
        </h2>
        <p className="mt-1 text-[0.98rem] text-muted">
          {nodeReference(node.proverbId)} · Unit {unit.number}, {unit.unit.title}
        </p>
      </div>
      <div className="flex flex-col gap-3 border-t border-line bg-cream/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-7">
        <MasteryIndicator level={node.level} />
        <button type="button" className="btn-primary min-h-12 sm:min-w-44" onClick={() => onStart(node.proverbId)}>
          <Play size={15} aria-hidden />
          {node.inProgress ? 'Continue the lesson' : 'Start the lesson'}
          <span className="sr-only"> on {nodeReference(node.proverbId)}</span>
        </button>
      </div>
    </section>
  );
}

/** On a wide screen, every unit at a glance beside the path; choosing one brings it into view. */
function UnitIndex({ state }: { state: PathState }) {
  const go = (unitId: string) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = document.getElementById(unitAnchor(unitId));
    section?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    section?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  };
  return (
    <nav aria-label="Units" className="hidden lg:block">
      <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pb-6 pr-1 [scrollbar-width:thin]">
        <p className="eyebrow px-3">Units</p>
        <ol className="mt-2 space-y-0.5">
          {state.units.map((u) => {
            const current = state.currentUnitId === u.unit.id;
            return (
              <li key={u.unit.id}>
                <button
                  type="button"
                  onClick={() => go(u.unit.id)}
                  aria-current={current ? 'step' : undefined}
                  className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-left text-sm transition-colors ${
                    current ? 'bg-sage-wash text-forest' : 'text-muted hover:bg-sage-wash/50 hover:text-forest'
                  }`}
                >
                  <span className="w-5 shrink-0 text-xs tabular-nums text-faint">{u.number}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{u.unit.title}</span>
                  {u.open ? (
                    <span className="shrink-0 text-xs tabular-nums">
                      {u.practised}/{u.total}
                      <span className="sr-only"> practised</span>
                    </span>
                  ) : (
                    <>
                      <Lock size={13} className="shrink-0 text-faint" aria-hidden />
                      <span className="sr-only">, included with Wize Premium</span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}
