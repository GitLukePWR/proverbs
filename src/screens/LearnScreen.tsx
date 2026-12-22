import { ChevronRight, Lock, Play, Sparkles } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { MasteryIndicator } from '../components/MasteryIndicator';
import { PathLesson } from '../components/path/PathLesson';
import { PathMap, collapsedUnitIds, nodeReference, nodeTitle, unitAnchor, type JustPractised } from '../components/path/PathMap';
import { useToast } from '../components/Toast';
import { services } from '../app/services';
import { getProverb } from '../content/library';
import { LEARNING_PATH, pathRoundStarted, pathRoundToOpen } from '../content/path';
import type { Attempt, MasteryLevel } from '../domain/learning';
import { masteryOf } from '../domain/review';
import { canOpen, parseRound, PATH_LIMIT_MESSAGE, unitOf, type PathLessonAllowance, type PathState } from '../domain/path';
import { paywallPath } from '../domain/entitlement';
import { GOING_BACK } from '../domain/navigation';
import { useLearnPath } from '../hooks/useLearnPath';
import { usePremium } from '../hooks/usePremium';
import { useLearning } from '../hooks/useStores';

interface Props {
  /**
   * Whether the user has Wize Premium (every unit open, unlimited lessons).
   * Read from the entitlement (`usePremium`) unless given (tests).
   */
  premium?: boolean;
}

export const LOCKED_LESSON_MESSAGE = 'That lesson is included with Wize Premium. Here’s its unit.';

type Verdict = 'ok' | 'unknown' | 'locked' | 'limit';

/** A round with any recorded answer: it can always be finished, whatever has changed since. */
const roundStarted = (attempts: readonly Attempt[], proverbId: string, round: number) => pathRoundStarted(attempts, proverbId, round);

/**
 * Learn: the path of every lesson, unit by unit. Units are the journeys and
 * themes; each lesson is one proverb, with its mastery. The suggested next
 * lesson is at the top and marked on the path, and the screen opens on the
 * unit you are in. With a lesson open (`?lesson=<proverb>&round=<n>`, so a
 * reload resumes it) the screen is the lesson itself.
 *
 * Access and the free daily allowance are checked when a lesson is opened,
 * never while it is open: a lesson stays until it is closed, even if
 * midnight changes today's unit, and a round already started can always be
 * finished.
 */
export function LearnScreen({ premium: override }: Props) {
  const { canUse } = usePremium();
  // Every unit (`allUnits`) and unlimited lessons (`unlimitedLessons`) are separate features; `premium` overrides both (tests).
  const premium = override ?? canUse('allUnits');
  const unlimitedLessons = override ?? canUse('unlimitedLessons');
  const { state, todayProverbId, allowance } = useLearnPath({ premium, unlimitedLessons });
  const record = useLearning();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [returnTo, setReturnTo] = useState<LessonReturn | null>(null);
  // Where the open lesson was started from: closing it comes back there.
  const [openedFromUpNext, setOpenedFromUpNext] = useState(false);
  // The lesson opened in this visit: kept on screen until it is closed.
  const [held, setHeld] = useState<HeldLesson | null>(null);
  // The lesson last left, by its own close or the browser's Back: what it earned fills in on the path.
  const [practised, setPractised] = useState<JustPractised | null>(null);
  const [wasOpen, setWasOpen] = useState(false);
  // Lessons' history entries already left: opened again with Forward, their level before has had its moment.
  const [leftKeys, setLeftKeys] = useState<readonly string[]>([]);
  // A unit to bring into view because a locked lesson's address led here.
  const [lockedUnit, setLockedUnit] = useState<string | null>(null);

  const lessonParam = params.get('lesson');
  const round = parseRound(params.get('round'));

  const verdict = (proverbId: string, r: number): Verdict => {
    if (!getProverb(proverbId)) return 'unknown';
    if (roundStarted(record.attempts, proverbId, r)) return 'ok';
    if (!canOpen(LEARNING_PATH, { proverbId }, { premium, todayProverbId })) return 'locked';
    if (!allowance.canStartNew) return 'limit';
    return 'ok';
  };

  const isHeld = held !== null && held.proverbId === lessonParam && held.round === round;
  const addressVerdict: Verdict | null = lessonParam === null ? null : isHeld ? 'ok' : round === null ? (getProverb(lessonParam) ? 'ok' : 'unknown') : verdict(lessonParam, round);
  const lessonOpen = lessonParam !== null && round !== null && addressVerdict === 'ok';
  // The level before the lesson travels with its history entry, so a reload part-way keeps it.
  const openedAt = location.state as OpenedLesson | null;
  if (lessonOpen && !isHeld) setHeld({ proverbId: lessonParam, round, from: (leftKeys.includes(location.key) ? undefined : openedAt?.levelBefore) ?? masteryOf(record.mastery, lessonParam), key: location.key });
  // Opened from the path, its entry's key is known only once it is on screen.
  else if (lessonOpen && held && held.key !== location.key) setHeld({ ...held, key: location.key });
  if (lessonOpen !== wasOpen) {
    setWasOpen(lessonOpen);
    if (!lessonOpen && held) {
      setPractised({ proverbId: held.proverbId, from: held.from });
      if (held.key) setLeftKeys([...leftKeys, held.key]);
      setHeld(null);
    }
  }
  // A locked lesson's address brings its unit into view instead.
  const lockedTarget = addressVerdict === 'locked' && lessonParam ? (unitOf(LEARNING_PATH, lessonParam)?.id ?? null) : null;
  if (lockedTarget && lockedTarget !== lockedUnit) setLockedUnit(lockedTarget);

  // An address that can't open shows the path instead (with a word on why);
  // one with no round gets the round to open.
  useEffect(() => {
    if (lessonParam === null || lessonOpen) return;
    if (addressVerdict === 'ok' && round === null) {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('round', String(pathRoundToOpen(services.learning.repository.getSnapshot().attempts, lessonParam)));
          return next;
        },
        { replace: true, preventScrollReset: true },
      );
      return;
    }
    if (addressVerdict === 'locked') {
      toast(LOCKED_LESSON_MESSAGE, { label: 'See Premium', onClick: () => navigate(paywallPath('allUnits')) });
    } else if (addressVerdict === 'limit') {
      toast(PATH_LIMIT_MESSAGE, { label: 'See Premium', onClick: () => navigate(paywallPath('unlimitedLessons')) });
    }
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('lesson');
        next.delete('round');
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  }, [lessonParam, lessonOpen, addressVerdict, round, setParams, toast, navigate]);

  const start = (proverbId: string, fromUpNext = false) => {
    const r = pathRoundToOpen(record.attempts, proverbId);
    const v = verdict(proverbId, r);
    if (v === 'limit') {
      toast(PATH_LIMIT_MESSAGE, { label: 'See Premium', onClick: () => navigate(paywallPath('unlimitedLessons')) });
      return;
    }
    if (v !== 'ok') return;
    const from = masteryOf(record.mastery, proverbId);
    setHeld({ proverbId, round: r, from });
    setOpenedFromUpNext(fromUpNext);
    const next = new URLSearchParams(params);
    next.delete('unit');
    next.set('lesson', proverbId);
    next.set('round', String(r));
    navigate({ search: `?${next}` }, { state: { lessonPushed: true, levelBefore: from } satisfies OpenedLesson });
  };

  const close = () => {
    if (lessonParam) setReturnTo({ proverbId: lessonParam, fromUpNext: openedFromUpNext });
    setOpenedFromUpNext(false);
    if (openedAt?.lessonPushed) navigate(-1);
    else
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete('lesson');
          next.delete('round');
          return next;
        },
        { replace: true, preventScrollReset: true, state: GOING_BACK },
      );
  };

  if (lessonOpen) {
    const unit = unitOf(LEARNING_PATH, lessonParam);
    return (
      <PathLesson
        proverbId={lessonParam}
        round={round}
        reference={nodeReference(lessonParam)}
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
      allowance={allowance}
      onStart={start}
      practised={practised}
      returnTo={returnTo}
      onReturned={() => setReturnTo(null)}
      requestedUnit={lockedUnit ?? params.get('unit')}
    />
  );
}

/** The lesson on screen, and how well its proverb was known when it was opened. */
interface HeldLesson {
  proverbId: string;
  round: number;
  from: MasteryLevel;
  /** Its history entry. */
  key?: string;
}

/** Location state of a lesson opened from the path. */
interface OpenedLesson {
  lessonPushed?: boolean;
  levelBefore?: MasteryLevel;
}

/** The lesson just closed, and whether Up next (rather than its node on the path) started it. */
interface LessonReturn {
  proverbId: string;
  fromUpNext: boolean;
}

interface OverviewProps {
  state: PathState;
  premium: boolean;
  allowance: PathLessonAllowance;
  onStart: (proverbId: string, fromUpNext?: boolean) => void;
  practised: JustPractised | null;
  /** The lesson just closed: focus goes back to what started it. */
  returnTo: LessonReturn | null;
  onReturned: () => void;
  /** A unit asked for (`?unit=`, or a locked lesson's): brought into view whenever it changes. */
  requestedUnit: string | null;
}

interface ScrollRequest {
  unitId: string;
  smooth: boolean;
  focus: boolean;
}

function PathOverview({ state, premium, allowance, onStart, practised, returnTo, onReturned, requestedUnit }: OverviewProps) {
  const collapsed = useMemo(() => (premium ? new Set<string>() : collapsedUnitIds(state)), [premium, state]);
  // Where Learn opens (the scroll policy):
  // - arriving (the tab, a link): at the top, where Up next leads into the
  //   next lesson, so the page never jumps on its own;
  // - Back/Forward: where you were (the router restores it);
  // - a lesson closed: its node, with focus, to show the mastery just earned;
  // - a requested unit (`?unit=`, a locked lesson's address, the unit index):
  //   that unit, unfolded first if folded.
  const [request, setRequest] = useState<ScrollRequest | null>(null);
  const [expanded, setExpanded] = useState(false);
  const ask = (next: ScrollRequest) => {
    setRequest(next);
    if (collapsed.has(next.unitId)) setExpanded(true);
  };
  const [seenRequested, setSeenRequested] = useState<string | null>(null);
  if (requestedUnit !== seenRequested) {
    setSeenRequested(requestedUnit);
    if (requestedUnit) ask({ unitId: requestedUnit, smooth: false, focus: false });
  }

  useLayoutEffect(() => {
    if (!request) return;
    const section = document.getElementById(unitAnchor(request.unitId));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    section?.scrollIntoView({ block: 'start', behavior: request.smooth && !reduce ? 'smooth' : 'auto' });
    if (request.focus) section?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }, [request]);

  // Back from a lesson: you land where you started it. Closing goes Back, so
  // the router restores the scroll; focus returns to Up next or to the
  // lesson's node (showing its new mastery), scrolled only if out of view.
  useEffect(() => {
    if (!returnTo) return;
    const frame = requestAnimationFrame(() => {
      const target = returnTo.fromUpNext
        ? document.querySelector<HTMLElement>('[data-up-next-start]')
        : document.querySelector<HTMLElement>(`[data-node="${returnTo.proverbId}"]`);
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: 'nearest' });
      onReturned();
    });
    return () => cancelAnimationFrame(frame);
  }, [returnTo, onReturned]);

  const locked = state.units.filter((u) => !u.open).length;
  const started = state.practised > 0;

  return (
    <div className="mx-auto max-w-[44rem] lg:grid lg:max-w-none lg:grid-cols-[16rem_minmax(0,44rem)] lg:justify-center lg:gap-12">
      <UnitIndex state={state} onGo={(unitId) => ask({ unitId, smooth: true, focus: true })} />

      <div>
        {/* Before the first lesson, what Learn is. After it, one line of where you are, so Up next leads. */}
        <header className={started ? 'mb-5 md:mb-6' : 'mb-6 md:mb-8'}>
          <h1 className="font-serif text-display leading-tight tracking-[-0.015em] text-forest md:text-display-lg">Learn</h1>
          {!started && (
            <p className="mt-1 max-w-prose text-ui leading-relaxed text-muted text-pretty">
              Every proverb in Wize, theme by theme. Each lesson takes about three minutes, and what you practise comes back in Review.
            </p>
          )}
          <OverallProgress practised={state.practised} total={state.total} oneLine={started} />
        </header>

        <UpNext state={state} premium={premium} locked={locked} allowance={allowance} onStart={onStart} />

        <div className="mt-section">
          <PathMap state={state} onStart={onStart} practised={practised} collapsed={collapsed} expanded={expanded} onToggleExpanded={() => setExpanded((e) => !e)} />
        </div>
      </div>
    </div>
  );
}

function OverallProgress({ practised, total, oneLine }: { practised: number; total: number; oneLine: boolean }) {
  return (
    <div className={oneLine ? 'mt-1.5 flex max-w-md flex-wrap items-center gap-x-4 gap-y-1.5' : 'mt-4 max-w-sm'}>
      <p className="text-body-sm text-muted tabular-nums">
        <span className="font-medium text-forest">{practised}</span> of {total} proverbs practised
      </p>
      <div aria-hidden className={`h-1.5 overflow-hidden rounded-full bg-sage-wash ${oneLine ? 'min-w-16 flex-1' : 'mt-1.5'}`}>
        <div
          className="h-full origin-left rounded-full bg-sage-deep transition-transform duration-[var(--motion-slow)] ease-settle"
          style={{ transform: `scaleX(${total ? practised / total : 0})` }}
        />
      </div>
    </div>
  );
}

/** The free allowance in a few calm words, or nothing for premium. */
function allowanceLine(allowance: PathLessonAllowance): string | null {
  if (allowance.unlimited || allowance.remaining === null) return null;
  return allowance.remaining === 1 ? '1 extra lesson left today' : `${allowance.remaining} extra lessons left today`;
}

/** The suggested next lesson, so the way on is obvious without scrolling. */
function UpNext({
  state,
  premium,
  locked,
  allowance,
  onStart,
}: {
  state: PathState;
  premium: boolean;
  locked: number;
  allowance: PathLessonAllowance;
  onStart: (proverbId: string, fromUpNext?: boolean) => void;
}) {
  const headingId = useId();
  const next = state.next;

  if (!next) {
    return (
      <section aria-labelledby={headingId} className="card p-card">
        <p className="eyebrow inline-flex items-center gap-1.5">
          <Sparkles size={16} aria-hidden /> Up next
        </p>
        <h2 id={headingId} className="mt-2 font-serif text-title-lg leading-tight text-forest">
          {premium || locked === 0 ? 'Every lesson practised' : 'Every open lesson practised'}
        </h2>
        <p className="mt-1.5 text-ui leading-relaxed text-muted text-pretty">
          {premium || locked === 0
            ? 'Lessons come back in Review as they start to fade, and you can practise any of them again below.'
            : 'Each day’s proverb opens its unit for that day, and every unit is included with Wize Premium. You can practise any open lesson again below.'}
        </p>
        {!premium && locked > 0 && <PremiumLink from="allUnits" className="mt-3">See what Premium includes</PremiumLink>}
      </section>
    );
  }

  const unit = state.units.find((u) => u.unit.id === next.unitId)!;
  const node = unit.nodes.find((n) => n.proverbId === next.proverbId)!;
  // A started lesson can always be finished; a new one needs the day's allowance.
  const atLimit = !node.inProgress && !allowance.canStartNew;
  const line = allowanceLine(allowance);
  return (
    <section aria-labelledby={headingId} className="card overflow-hidden" data-up-next={node.proverbId} data-at-limit={atLimit || undefined}>
      <div className="p-card">
        <p className="eyebrow inline-flex items-center gap-1.5">
          <Sparkles size={16} aria-hidden /> {node.inProgress ? 'Pick up where you left off' : 'Up next'}
        </p>
        <h2 id={headingId} className="mt-2 font-serif text-title-lg leading-tight text-forest text-balance">
          {nodeTitle(node)}
        </h2>
        <p className="mt-1 text-ui text-muted">
          {nodeReference(node.proverbId)} · Unit {unit.number}, {unit.unit.title}
        </p>
      </div>
      <div className="flex flex-col gap-3 border-t border-line bg-cream/40 px-card py-4 sm:flex-row sm:items-center sm:justify-between">
        {atLimit ? (
          <div className="flex flex-col gap-1">
            <p className="text-body-sm leading-relaxed text-muted text-pretty">{PATH_LIMIT_MESSAGE}</p>
            <PremiumLink from="unlimitedLessons">See what Premium includes</PremiumLink>
          </div>
        ) : (
          <>
            <span className="flex flex-col gap-1">
              <MasteryIndicator level={node.level} />
              {line && !node.inProgress && <span className="text-caption text-muted">{line}</span>}
            </span>
            <button type="button" data-up-next-start className="btn-primary min-h-12 sm:min-w-44" onClick={() => onStart(node.proverbId, true)}>
              <Play size={16} aria-hidden />
              {node.inProgress ? 'Continue the lesson' : 'Start the lesson'}
              <span className="sr-only"> on {nodeReference(node.proverbId)}</span>
            </button>
          </>
        )}
      </div>
    </section>
  );
}

/** A quiet text link into the paywall, saying which feature led there. */
function PremiumLink({ from, children, className = '' }: { from: Parameters<typeof paywallPath>[0]; children: string; className?: string }) {
  return (
    <Link
      to={paywallPath(from)}
      data-premium-link={from}
      className={`-ml-1 inline-flex min-h-11 items-center gap-1 self-start rounded-full px-1 text-body-sm font-medium text-forest underline decoration-1 underline-offset-4 ${className}`}
    >
      {children}
      <ChevronRight size={16} aria-hidden />
    </Link>
  );
}

/** On a wide screen, every unit at a glance beside the path; choosing one brings it into view. */
function UnitIndex({ state, onGo }: { state: PathState; onGo: (unitId: string) => void }) {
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
                  onClick={() => onGo(u.unit.id)}
                  aria-current={current ? 'step' : undefined}
                  className={`flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 py-1.5 text-left text-body-sm transition-colors ${
                    current ? 'bg-sage-wash text-forest' : 'text-muted hover:bg-sage-wash/50 hover:text-forest'
                  }`}
                >
                  <span className="w-5 shrink-0 text-caption tabular-nums text-faint">{u.number}</span>
                  <span className="min-w-0 flex-1 font-medium leading-snug">{u.unit.title}</span>
                  {u.open ? (
                    <span className="shrink-0 text-caption tabular-nums">
                      {u.practised}/{u.total}
                      <span className="sr-only"> practised</span>
                    </span>
                  ) : (
                    <>
                      <Lock size={16} className="shrink-0 text-faint" aria-hidden />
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
