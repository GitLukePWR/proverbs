import { BarChart3, Milestone, Snowflake, Sprout } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { DAILY_GOAL_LABELS, PRACTICE_DAYS_PER_FREEZE, XP } from '../domain/habit';
import { paywallPath } from '../domain/entitlement';
import { useHabit } from '../hooks/useHabit';
import { usePremium } from '../hooks/usePremium';
import { usePreferences } from '../hooks/useStores';
import { GoalRing } from './GoalRing';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "12 of 20 XP today. 5 days in a row." The header button's accessible name. */
export function habitLabel(xp: number, target: number, met: boolean, streak: number): string {
  const goal = met ? `Daily goal reached, ${xp} XP today.` : `Today: ${xp} of ${target} XP.`;
  return streak > 0 ? `${goal} ${plural(streak, 'day', 'days')} in a row.` : goal;
}

/**
 * The goal ring in the header, with the streak beside it. Opens a small
 * panel: today's progress, the streak and freezes, and the level. Closes on
 * Escape (focus returns to the button), on a click elsewhere or on
 * navigation.
 */
export function HabitMenu() {
  const habit = useHabit();
  const { canUse } = usePremium();
  const { dailyGoal } = usePreferences();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const panelId = useId();
  const headingId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const wasMet = useRef(habit.goal.met);

  const { goal, streak, level } = habit;

  // Reaching the goal during a visit: a brief pulse of the ring and a polite announcement.
  useEffect(() => {
    if (goal.met && !wasMet.current) {
      setCelebrate(true);
      setAnnouncement('Daily goal reached.');
      const timer = window.setTimeout(() => setCelebrate(false), 700);
      wasMet.current = true;
      return () => window.clearTimeout(timer);
    }
    wasMet.current = goal.met;
  }, [goal.met]);

  // Moving to another screen closes the panel.
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    headingRef.current?.focus();
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={habitLabel(goal.xp, goal.target, goal.met, streak.streak)}
        title={habitLabel(goal.xp, goal.target, goal.met, streak.streak)}
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-xs font-medium text-sage-deep transition-colors duration-200 hover:bg-sage-wash ${open ? 'bg-sage-wash' : ''}`}
      >
        <GoalRing fraction={goal.fraction} met={goal.met} size={26} className={celebrate ? 'animate-goal-met' : ''} />
        {streak.streak > 0 && (
          <span className="inline-flex items-center gap-1 pr-1" aria-hidden>
            <Sprout size={15} />
            {streak.streak}
            <span className="hidden sm:inline"> {streak.streak === 1 ? 'day' : 'days'}</span>
          </span>
        )}
      </button>
      {/* A live region without the status role, so it never competes with the app's toasts. */}
      <span aria-live="polite" className="sr-only" data-testid="habit-announcement">
        {announcement}
      </span>

      {open && (
        <section
          id={panelId}
          aria-labelledby={headingId}
          className="animate-pop-open fixed inset-x-4 top-[calc(4.5rem+env(safe-area-inset-top))] z-40 max-h-[calc(100dvh-10rem)] overflow-y-auto rounded-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:max-h-none sm:w-[22rem] border border-line bg-paper p-5 text-left shadow-[0_12px_32px_-12px_rgb(0_0_0/0.25)]"
        >
          <h2 ref={headingRef} id={headingId} tabIndex={-1} className="font-serif text-lg text-forest outline-none">
            Your practice
          </h2>

          <div className="mt-4 flex items-center gap-4">
            <GoalRing
              fraction={goal.fraction}
              met={goal.met}
              size={64}
              stroke={6}
              label="Today’s goal"
              value={Math.min(goal.xp, goal.target)}
              max={goal.target}
              valueText={`${goal.xp} of ${goal.target} XP`}
            />
            <div className="min-w-0">
              <p className="text-[0.95rem] font-semibold text-ink">
                {goal.xp} of {goal.target} XP today
              </p>
              <p className="text-sm text-muted">{goal.met ? 'Daily goal reached. Well done.' : `${goal.remaining} XP to your daily goal.`}</p>
              <p className="mt-1 text-xs text-muted">
                Your goal: {DAILY_GOAL_LABELS[dailyGoal].label}, {goal.target} XP a day
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-3 border-t border-line pt-4 text-sm">
            <Row icon={<Sprout size={17} aria-hidden />}>
              {streak.streak > 0 ? (
                <>
                  <span className="font-semibold text-ink">{plural(streak.streak, 'day', 'days')} in a row</span>
                  <span className="block text-muted">{streak.practisedToday ? 'Today counts already.' : 'Any practice today adds a day.'}</span>
                </>
              ) : (
                <>
                  <span className="font-semibold text-ink">A new run starts with any practice</span>
                  <span className="block text-muted">A reflection, an exercise or a scenario counts.</span>
                </>
              )}
            </Row>
            <Row icon={<Snowflake size={17} aria-hidden />}>
              <span className="font-semibold text-ink">
                {streak.freezesHeld > 0 ? `${plural(streak.freezesHeld, 'streak freeze', 'streak freezes')} ready` : 'No streak freeze yet'}
              </span>
              <span className="block text-muted">
                {streak.nextFreezeIn === null
                  ? `It covers a missed day for you. You can hold ${habit.maxFreezes} at a time.`
                  : `You earn one with every ${PRACTICE_DAYS_PER_FREEZE} days of practice: ${plural(streak.nextFreezeIn, 'day', 'days')} to go.`}
              </span>
              {streak.nextFreezeIn === null && !canUse('extraFreezes') && (
                <Link to={paywallPath('extraFreezes')} className="mt-0.5 inline-flex min-h-11 items-center font-medium text-forest underline decoration-1 underline-offset-4">
                  Hold up to 3 with Premium
                </Link>
              )}
            </Row>
            <Row icon={<Milestone size={17} aria-hidden />}>
              <span className="font-semibold text-ink">
                Level {level.level} · {level.name}
              </span>
              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-sage-wash" aria-hidden>
                <span className="block h-full rounded-full bg-sage-deep transition-[width] duration-500 ease-calm" style={{ width: `${Math.round(level.fraction * 100)}%` }} />
              </span>
              <span className="mt-1 block text-muted">
                {habit.totalXp} XP in all · {level.toNext} XP to {level.nextName === level.name ? `level ${level.level + 1}` : level.nextName}
              </span>
            </Row>
          </ul>

          <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-muted">
            XP comes only from practice: {XP.reflectionAnswer} for each reflection question you answer, {XP.exercise} for each exercise ({XP.exerciseMissed} if missed) and {XP.scenario} for a Wisdom
            in Action scenario.
          </p>
          <div className="mt-3 grid gap-2">
            <Link to="/progress" className="btn-primary">
              <BarChart3 size={16} aria-hidden /> Your progress
            </Link>
            <Link to="/settings#daily-goal" className="btn-quiet">
              Change daily goal
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

function Row({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-wash text-forest">{icon}</span>
      <p className="min-w-0 flex-1 leading-snug">{children}</p>
    </li>
  );
}
