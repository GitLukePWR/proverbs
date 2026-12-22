import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check, ChevronRight, CircleCheck, Footprints, History, NotebookPen, PenLine, Play, ScrollText } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { formatLongDate } from '../domain/dates';
import type { DayCell } from '../domain/progress';
import type { Intention } from '../domain/followThrough';
import {
  isSessionComplete,
  nextStep,
  previousStep,
  SESSION_PROGRESS_STEPS,
  SESSION_STEP_LABELS,
  type SessionProgress,
  type SessionStep,
} from '../domain/session';
import type { JourneyNudge } from '../domain/journeys';
import type { TomorrowPreview } from '../domain/tomorrow';
import { topicLabel } from '../content/topics';
import type { DailyTime, DateKey, JournalEntry, Proverb, TranslationId } from '../domain/types';
import { useCelebrationHold } from '../hooks/useProgress';
import { useWideLayout } from '../hooks/useWideLayout';
import { IntentionCheckIn, useAnswerFollowThrough } from './IntentionCheckIn';
import { AchievementMoment } from './progress/AchievementList';
import { WeekStrip } from './progress/PracticeCalendar';
import { JourneyNudgeCard } from './JourneyNudgeCard';
import { ProverbCard } from './ProverbCard';
import { ReminderOffer } from './ReminderOffer';
import { ReflectionJournal, type JournalPrefill } from './ReflectionJournal';
import { MeaningSection, PracticeSection } from './StudySections';
import { services } from '../app/services';

interface Props {
  proverb: Proverb;
  entry: JournalEntry | undefined;
  date: DateKey;
  today: DateKey;
  isToday: boolean;
  editorKey: string;
  label: string;
  intro: ReactNode;
  /** Wisdom in Action for the day, if there is one. */
  activity?: ReactNode;
  /**
   * The Practise step's content: today's lesson. Without it, Practise shows
   * Live It Today and the activity.
   */
  practise?: ReactNode;
  /**
   * A lesson is under way on Practise. It owns the screen (focused practice):
   * the day's heading, the steps and the session's Back/Next give way to the
   * lesson's own progress and close control.
   */
  lessonOpen?: boolean;
  /** The page heading while the lesson is open, for screen readers: "Today’s lesson", then the date. */
  lessonHeading?: string;
  /** Today's lesson is finished (for the Done panel). */
  lessonDone?: boolean;
  /** Some of the day's lesson is answered already (for "Continue" rather than "Start"). */
  lessonStarted?: boolean;
  /** Open the day's lesson straight from Done, when it was skipped. */
  onStartLesson?: () => void;
  prefill: JournalPrefill | null;
  step: SessionStep;
  /** False when the step was worked out from progress rather than chosen (no step in the URL yet). */
  stepPinned: boolean;
  progress: SessionProgress;
  /**
   * The Monday-to-Sunday week around this day, from the same practice record
   * as the streak and Progress (thisWeek), so a day counts the same everywhere.
   */
  week: readonly DayCell[];
  /** The user's chosen daily time: Quick trims Reflect to one question, Deep opens up the background and chapter. */
  dailyTime: DailyTime;
  onStepChange: (step: SessionStep) => void;
  /** Record a resumed step without moving focus, so later progress can't change it underfoot. */
  onPinStep: (step: SessionStep) => void;
  onShowFull: () => void;
  /** A recent Act answer to check in on, shown above today's journal (today only). */
  intention?: { intention: Intention; dayName: string; followedUp: boolean } | null;
  /** Start today's notes with a follow-up line. */
  onFollowUp?: () => void;
  /** The journey to point to once the day is done (see journeyNudge). */
  journey?: JourneyNudge | null;
  /** What tomorrow brings, shown once today is done (today only). */
  tomorrow?: TomorrowPreview | null;
  /** A review to do, shown after the Done panel (today only). */
  review?: ReactNode;
  translationId: TranslationId;
}

const STEP_HINTS: Record<Exclude<SessionStep, 'done'>, string> = {
  read: 'Read slowly, then see what it means today.',
  practise: 'A short lesson to make it stick, then one thing to try today.',
  reflect: services.storageIsPersistent ? 'A line or two is plenty. It saves as you type.' : 'A line or two is plenty.',
};
/** The session's order, for which way a step change moves. */
const STEP_ORDER: readonly SessionStep[] = ['read', 'practise', 'reflect', 'done'];
const QUICK_REFLECT_HINT = 'A single line is enough. More questions are there if you want them.';

/**
 * Today as a short guided session: Read → Practise → Reflect → Done.
 * One step at a time, with a clear finish. The full page stays one tap away.
 */
export function DailySession(props: Props) {
  const { proverb, entry, date, isToday, editorKey, label, intro, activity, practise, lessonOpen = false, lessonHeading = 'Lesson', prefill, step, stepPinned, progress, dailyTime, onStepChange, onPinStep, onShowFull, intention, onFollowUp } = props;
  // Decided once per visit: a check-in already answered or followed up stays
  // away (its entry in the journal keeps the answer, and can change it), and
  // one answered now stays put (showing it's done) so the journal never jumps
  // while you type. Hiding it lasts for this visit only; nothing is stored.
  const [checkInHidden, setCheckInHidden] = useState(() => !!intention?.followedUp || !!intention?.intention.followThrough);
  const answerFollowThrough = useAnswerFollowThrough();
  const [followUpAdded, setFollowUpAdded] = useState(false);
  const stepRef = useRef<HTMLDivElement>(null);
  const wide = useWideLayout();
  const shownStep = useRef(step);
  // Which way the session last moved, so a new step slides in from the side
  // it comes from (forward from the right, back from the left). Nothing
  // slides on first show: the screen's own entrance covers that.
  const [motion, setMotion] = useState<{ step: SessionStep; direction: 'forward' | 'back' | null }>({ step, direction: null });
  // Closing the lesson brings this step back with the whole screen, so the step itself stays still.
  if (lessonOpen && motion.direction) setMotion({ step, direction: null });
  else if (motion.step !== step) setMotion({ step, direction: lessonOpen ? null : STEP_ORDER.indexOf(step) > STEP_ORDER.indexOf(motion.step) ? 'forward' : 'back' });

  // A resumed step is pinned straight away. Otherwise the first autosave on
  // Reflect would mark the day done and swap the journal out mid-sentence.
  useEffect(() => {
    if (!stepPinned) onPinStep(step);
  }, [stepPinned, step, onPinStep]);

  // When the step changes (not on first show), start it at the top and move
  // focus to it, so keyboard and screen-reader users land in the new content.
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    stepRef.current?.focus({ preventScroll: true });
  }, [step]);

  // An achievement reached by writing waits for Done, which shows it in its
  // card. Tapping Finish takes focus from the editor first, so without this
  // the toast would slip out just before Done and land on it. Leaving Reflect
  // for anywhere else still brings the toast.
  useCelebrationHold(step === 'reflect');

  const index = SESSION_PROGRESS_STEPS.indexOf(step as (typeof SESSION_PROGRESS_STEPS)[number]);
  const stepName = step === 'done' ? 'Finished' : `Step ${index + 1} of ${SESSION_PROGRESS_STEPS.length}: ${SESSION_STEP_LABELS[step]}`;

  // Focused practice: the lesson alone, in one column at every width (as on
  // Learn and Review). Its exercises ask you to recall the words, so the
  // proverb is out of view until it ends. The page keeps one heading.
  if (step === 'practise' && lessonOpen) {
    return (
      <div className="mx-auto max-w-[44rem]">
        <h1 id="day-heading" tabIndex={-1} className="sr-only">
          {lessonHeading}, <time dateTime={date}>{formatLongDate(date)}</time>
        </h1>
        <div ref={stepRef} tabIndex={-1} role="region" aria-label={stepName} className="outline-none">
          {practise}
        </div>
      </div>
    );
  }

  // On a wide screen the proverb stays beside the session at every step, so
  // you can practise and reflect with it in view. On a phone, Reflect keeps
  // the words in view in a quiet reminder above the questions.
  const sideBySide = wide;
  const stepMotion = motion.direction === 'forward' ? 'animate-step-in' : motion.direction === 'back' ? 'animate-step-back' : '';

  const session = (
    <div className="min-w-0">
      <StepIndicator step={step} progress={progress} onStepChange={onStepChange} />

      <div
        key={step}
        ref={stepRef}
        tabIndex={-1}
        role="region"
        aria-label={stepName}
        className={`mt-5 space-y-section outline-none md:mt-6 ${stepMotion}`}
      >
        {step !== 'done' && <p className="mb-4 text-body-sm text-muted">{step === 'reflect' && dailyTime === 'quick' ? QUICK_REFLECT_HINT : STEP_HINTS[step]}</p>}

        {step === 'read' && (
          <>
            {!sideBySide && <ProverbCard proverb={proverb} label={label} />}
            <MeaningSection proverb={proverb} openBackground={dailyTime === 'deep'} />
          </>
        )}

        {step === 'practise' &&
          (practise ?? (
            <>
              <PracticeSection proverb={proverb} />
              {activity}
            </>
          ))}

        {step === 'reflect' && !sideBySide && <ProverbReminder proverb={proverb} onOpen={() => onStepChange('read')} />}

        {step === 'reflect' && intention && onFollowUp && !checkInHidden && (
          <IntentionCheckIn
            intention={intention.intention}
            dayName={intention.dayName}
            added={followUpAdded}
            onAnswer={(outcome) => answerFollowThrough(intention.intention.entryId, outcome)}
            onFollowUp={() => {
              setFollowUpAdded(true);
              onFollowUp();
            }}
            onHide={() => {
              setCheckInHidden(true);
              // The button disappears, so keep focus inside the step.
              stepRef.current?.focus({ preventScroll: true });
            }}
          />
        )}

        {step === 'reflect' && (
          <ReflectionJournal key={editorKey} proverb={proverb} entry={entry} dailyDate={date} prefill={prefill} anchorId="today-journal" compact={dailyTime === 'quick'} />
        )}

        {step === 'done' && <DonePanel {...props} />}
        {step === 'done' && props.review}

        {step !== 'done' && (
          <nav aria-label="Session" className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            {step === 'read' ? (
              <span />
            ) : (
              <button type="button" className="btn-quiet" onClick={() => onStepChange(previousStep(step))}>
                <ArrowLeft size={16} aria-hidden /> Back
              </button>
            )}
            <button type="button" className="btn-primary ml-auto" onClick={() => onStepChange(nextStep(step))}>
              {step === 'reflect' && progress.reflected ? (
                <>
                  Finish <Check size={16} aria-hidden />
                </>
              ) : (
                <>
                  Next: {SESSION_STEP_LABELS[nextStep(step)]} <ArrowRight size={16} aria-hidden />
                </>
              )}
            </button>
          </nav>
        )}
      </div>

      <p className="mt-section text-center">
        <button type="button" className="inline-flex min-h-11 items-center gap-2 px-2 text-body-sm text-muted hover:text-forest hover:underline" onClick={onShowFull}>
          <ScrollText size={16} aria-hidden /> Show {isToday ? 'today' : 'this day'} as one page
        </button>
      </p>
    </div>
  );

  if (!sideBySide) {
    return (
      <div className="mx-auto max-w-[44rem]">
        {intro}
        {session}
      </div>
    );
  }
  return (
    // The aside comes after the session in reading order (the day's heading
    // stays first) but sits in the left column.
    <div className="mx-auto grid max-w-[70rem] grid-cols-[minmax(0,24rem)_minmax(0,1fr)] items-start gap-10 xl:gap-14">
      <div className="col-start-2 row-start-1 min-w-0">
        {intro}
        {session}
      </div>
      <aside aria-label={label} className="sticky top-24 col-start-1 row-start-1 lg:mt-1">
        <ProverbCard proverb={proverb} label={label} />
      </aside>
    </div>
  );
}

/**
 * The proverb's words above the reflection questions on a phone, where the
 * card itself is on Read: you write with the words in view. Quiet, so the
 * questions stay the focus; the reference leads back to the full card.
 */
function ProverbReminder({ proverb, onOpen }: { proverb: Proverb; onOpen: () => void }) {
  return (
    <figure className="border-l-2 border-sage pl-4" aria-label={`${proverb.reference}, the words you are reflecting on`}>
      <blockquote className="font-serif text-lead leading-relaxed text-ink text-pretty">
        {proverb.verses.map((v) => v.text).join(' ')}
      </blockquote>
      <figcaption className="mt-1">
        <button type="button" onClick={onOpen} className="-ml-1 inline-flex min-h-11 items-center gap-1 rounded-md px-1 text-caption font-medium text-sage-deep hover:text-forest hover:underline">
          {proverb.reference}
          <span className="sr-only">: read the full card</span>
          <ChevronRight size={16} aria-hidden />
        </button>
      </figcaption>
    </figure>
  );
}

/** Three labelled steps. Finished steps are ticked; any step can be opened directly. */
function StepIndicator({ step, progress, onStepChange }: { step: SessionStep; progress: SessionProgress; onStepChange: (step: SessionStep) => void }) {
  const current = SESSION_PROGRESS_STEPS.indexOf(step as (typeof SESSION_PROGRESS_STEPS)[number]);
  // Read is done once you've moved past it; Practise and Reflect only when actually done.
  const finished = (s: (typeof SESSION_PROGRESS_STEPS)[number]) =>
    s === 'read' ? step === 'done' || current > 0 : s === 'practise' ? progress.practised : progress.reflected;

  return (
    <nav aria-label="Session steps">
      <ol className="-mx-1 flex flex-wrap gap-x-0 gap-y-2">
        {SESSION_PROGRESS_STEPS.map((s) => {
          const isCurrent = s === step;
          const done = finished(s);
          return (
            <li key={s} className="min-w-fit flex-[1_1_0]">
              <button
                type="button"
                onClick={() => onStepChange(s)}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`${SESSION_STEP_LABELS[s]}${done ? ', done' : ''}`}
                className="group flex min-h-11 w-full flex-col justify-center gap-1.5 rounded-lg px-1 text-left"
              >
                <span
                  className={`h-1.5 w-full rounded-full transition-colors duration-300 ${
                    isCurrent ? 'bg-forest' : done ? 'bg-sage-deep' : 'bg-line-strong group-hover:bg-muted/60'
                  }`}
                  aria-hidden
                />
                <span className={`flex items-center gap-1 text-caption font-medium ${isCurrent ? 'text-forest' : 'text-muted'}`}>
                  {done && <Check size={16} className="text-sage-deep" aria-hidden />}
                  {SESSION_STEP_LABELS[s]}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function DonePanel({ proverb, entry, date, isToday, progress, week, dailyTime, onStepChange, journey, tomorrow, translationId, practise, lessonDone = false, lessonStarted = false, onStartLesson }: Props) {
  const complete = isSessionComplete(progress);
  const plan = entry?.answers.act.trim() ?? '';
  const practisedThisWeek = week.filter((d) => d.state === 'practised').length;

  return (
    <section aria-labelledby="session-done" className="card p-card text-center">
      <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${complete ? 'bg-sage-wash text-sage-deep' : 'bg-cream text-muted'}`}>
        {complete ? <CircleCheck size={30} aria-hidden /> : <PenLine size={24} aria-hidden />}
      </span>
      <h2 id="session-done" className="mt-4 font-serif text-display-sm leading-tight text-forest md:text-display">
        {complete ? (isToday ? 'Done for today' : 'Done for this day') : 'One step to go'}
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-ui leading-relaxed text-muted">
        {complete
          ? `You spent time with ${proverb.reference} and put it into your own words.`
          : 'A line or two of reflection completes the day. It doesn’t need to be polished.'}
      </p>

      <ul className="mx-auto mt-6 max-w-xs space-y-2 text-left text-body-sm" aria-label="What you did">
        <DoneItem done>Read {proverb.reference}</DoneItem>
        <DoneItem
          done={progress.practised}
          optional
          action={
            // A day finished without its lesson can still take it: one tap, straight in.
            !progress.practised && practise && onStartLesson ? (
              <button type="button" className="group -ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-forest" onClick={onStartLesson} data-done-lesson>
                <Play size={16} aria-hidden />
                <span className="font-medium underline decoration-1 underline-offset-4 group-hover:no-underline">{lessonStarted ? 'Continue the lesson' : 'Start it'}</span>
                <span className="text-muted">· about 3 minutes</span>
              </button>
            ) : null
          }
        >
          {lessonDone
            ? `Finished ${isToday ? 'today’s' : 'the day’s'} lesson`
            : progress.practised || !practise
              ? 'Practised it in Wisdom in Action'
              : `${isToday ? 'Today’s' : 'The day’s'} lesson`}
        </DoneItem>
        <DoneItem done={progress.reflected}>Wrote a reflection</DoneItem>
      </ul>

      <AchievementMoment className="mt-6" />

      {complete && plan && <PlanNote plan={plan} />}
      {complete && !plan && dailyTime !== 'quick' && (
        <p className="mx-auto mt-5 max-w-xs text-body-sm text-muted">
          <button type="button" className="inline-flex min-h-11 items-center gap-1.5 font-medium text-forest underline decoration-1 underline-offset-4" onClick={() => onStepChange('reflect')} data-plan-add>
            <Footprints size={16} aria-hidden /> Add one small thing to try
          </button>
        </p>
      )}

      <div className="mt-7 border-t border-line pt-6">
        <h3 className="eyebrow">This week</h3>
        <div className="mx-auto mt-3 max-w-xs">
          <WeekStrip days={week} current={date} />
        </div>
        <p className="mt-3 text-body-sm text-muted">
          {practisedThisWeek === 0 ? 'Every day is a fresh start.' : `You’ve practised on ${practisedThisWeek} ${practisedThisWeek === 1 ? 'day' : 'days'} this week.`}
          {isToday && complete && !tomorrow && (journey ? ' A new proverb arrives tomorrow.' : ' Come back tomorrow for the next proverb.')}
        </p>
        {isToday && complete && tomorrow && <TomorrowNote preview={tomorrow} />}
      </div>

      {complete && journey && <JourneyNudgeCard nudge={journey} translationId={translationId} isToday={isToday} />}

      <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
        {complete ? (
          <button type="button" className="btn-quiet" onClick={() => onStepChange('reflect')}>
            <PenLine size={16} aria-hidden /> Review your reflection
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={() => onStepChange('reflect')}>
            <PenLine size={16} aria-hidden /> Write a reflection
          </button>
        )}
        <Link to="/journal" className="btn-quiet">
          <NotebookPen size={16} aria-hidden /> Your journal
        </Link>
      </div>
      {isToday && complete && <ReminderOffer />}
      {dailyTime === 'deep' && (
        <p className="mt-5 border-t border-line pt-5 text-body-sm text-muted">
          Going deeper?{' '}
          <Link to={`/explore/chapter/${proverb.chapter}`} className="inline-flex min-h-11 items-center gap-1.5 font-medium text-forest underline-offset-2 hover:underline">
            <BookOpen size={16} aria-hidden /> Read all of Proverbs {proverb.chapter}
          </Link>
        </p>
      )}
    </section>
  );
}

/**
 * What you said you'd try (your Act answer), handed back as the session
 * ends: the one concrete thing the day leaves you with. Tomorrow's Reflect
 * step asks how it went, so the plan closes the loop it opens.
 */
function PlanNote({ plan }: { plan: string }) {
  return (
    <figure className="mx-auto mt-6 max-w-sm rounded-2xl bg-sage-wash px-card py-4 text-left" data-done-plan>
      <figcaption className="eyebrow flex items-center gap-1.5">
        <Footprints size={16} aria-hidden /> Your one thing to try
      </figcaption>
      <blockquote className="mt-2 line-clamp-4 whitespace-pre-line font-serif text-title-sm leading-snug text-forest">{plan}</blockquote>
    </figure>
  );
}

/** A topic label mid-sentence: "Trust in God" → "trust in God". */
const inSentence = (label: string) => label.charAt(0).toLowerCase() + label.slice(1);

/** A calm look ahead: tomorrow's theme, and the check-in on today's plan. */
function TomorrowNote({ preview }: { preview: TomorrowPreview }) {
  return (
    <div className="mx-auto mt-5 w-fit max-w-xs text-left">
      <h3 className="eyebrow text-center">Tomorrow</h3>
      <ul className="mt-2.5 space-y-2 text-body-sm text-muted">
        <li className="flex items-start gap-2.5">
          <CalendarDays size={16} className="mt-0.5 shrink-0 text-sage-deep" aria-hidden />
          <span>
            A proverb on {inSentence(topicLabel(preview.topic))}
            {preview.fromFocus && ', one of your focus areas'}
          </span>
        </li>
        {preview.planCheckIn && (
          <li className="flex items-start gap-2.5">
            <History size={16} className="mt-0.5 shrink-0 text-sage-deep" aria-hidden />
            <span>When you reflect, a look back at the plan you wrote today</span>
          </li>
        )}
      </ul>
    </div>
  );
}

function DoneItem({ done, optional = false, action = null, children }: { done: boolean; optional?: boolean; action?: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${done ? 'bg-sage-deep text-cream' : 'border border-muted'}`}
        aria-hidden
      >
        {done && <Check size={16} />}
      </span>
      <span className={done ? 'text-ink' : 'text-muted'}>
        {children}
        {!done && optional && <span className="text-faint"> (optional)</span>}
        <span className="sr-only">{done ? ', done' : ', not yet'}</span>
        {action && <span className="-mb-2 block">{action}</span>}
      </span>
    </li>
  );
}
