import { ArrowDown, ChevronLeft, ChevronRight, CircleCheck, ListChecks, PenLine, Signpost } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { chosenForTopic, getDailyProverbId, getProverb } from '../content/library';
import { DailySession } from '../components/DailySession';
import { DailyLesson } from '../components/lesson/DailyLesson';
import { PracticeSection } from '../components/StudySections';
import { buildLesson, originSectionOf } from '../content/lessons';
import { dailyLessonRequest, dailyLessonSeedFor, lessonProgress, openLessonDate } from '../domain/lessonRun';
import type { Difficulty } from '../domain/exercises';
import { difficultyForLesson } from '../domain/difficulty';
import { ProverbStudyView } from '../components/ProverbStudyView';
import { ReviewCard } from '../components/review/ReviewCard';
import { useOpenReview } from '../components/review/useOpenReview';
import type { JournalPrefill } from '../components/ReflectionJournal';
import { GreetingLine } from '../components/GreetingLine';
import { WelcomeBackPanel } from '../components/WelcomeBackPanel';
import { WelcomeInvite } from '../components/onboarding/WelcomeInvite';
import { WisdomInAction } from '../components/WisdomInAction';
import { JOURNEYS } from '../content/journeys';
import { topicInSentence, topicLabel } from '../content/topics';
import { getDailyScenario } from '../content/scenarioLibrary';
import { journalStarter } from '../domain/scenarios';
import { scrollToElement } from '../platform/scroll';
import { addDays, compareDateKeys, formatDayHeading, formatLongDate, isValidDateKey } from '../domain/dates';
import { followUpStarter, hasFollowedUp, intentionDayName, latestIntention } from '../domain/followThrough';
import { greetingFor, isReturnGreeting, type GreetingFacts } from '../domain/greeting';
import { welcomeBackFor, type WelcomeBack } from '../domain/habit';
import { isEntryEmpty } from '../domain/journal';
import { journeyNudge } from '../domain/journeys';
import { isSessionComplete, isSessionStep, returnStep, type SessionStep } from '../domain/session';
import { GOING_BACK, GOING_FORWARD } from '../domain/navigation';
import { previewTopic, tomorrowPreview } from '../domain/tomorrow';
import { shouldShowWelcome } from '../domain/welcome';
import { services } from '../app/services';
import { useHabit } from '../hooks/useHabit';
import { useDailyXp } from '../hooks/useProgress';
import { thisWeek } from '../domain/progress';
import { useAdaptiveLevel } from '../hooks/useDifficulty';
import { useReview } from '../hooks/useReview';
import { useBookmarks, useJournalEntries, useLearning, usePreferences, useScenarioProgress } from '../hooks/useStores';
import { useDayPart, useToday } from '../hooks/useToday';
import type { DateKey, JournalEntry, TopicId, TranslationId } from '../domain/types';

interface ViewPatch {
  step?: SessionStep;
  full?: boolean;
  /** Forget the chosen step, so the session resumes from progress. */
  resume?: boolean;
  /**
   * Open the lesson for a date (the date is held in the URL, so the lesson
   * stays put if midnight passes while it is open), or close it (false).
   */
  lesson?: DateKey | false;
}

function patchView(prev: URLSearchParams, patch: ViewPatch): URLSearchParams {
  const next = new URLSearchParams(prev);
  if (patch.resume) next.delete('step');
  if (patch.step) next.set('step', patch.step);
  if (patch.full === true) next.set('view', 'full');
  if (patch.full === false) next.delete('view');
  // Any other change of step or view leaves the lesson; its answers are already saved.
  if (patch.lesson) next.set('lesson', patch.lesson);
  else if (patch.lesson === false || patch.step || patch.full !== undefined || patch.resume) next.delete('lesson');
  return next;
}

/**
 * The step last open on each day, for this visit only (never stored). The
 * Today tab and the wordmark link to "/", with no step: without this, leaving
 * mid-session for another tab and coming back would jump to wherever progress
 * says (Done, as soon as one answer is written) instead of where you were.
 */
const lastSessionStep = new Map<DateKey, SessionStep>();
/** Tests only: start each test with no remembered steps. */
export function forgetSessionSteps(): void {
  lastSessionStep.clear();
}

const scenarioCache = new Map<string, ReturnType<typeof getDailyScenario>>();
/** Selection is pure, so cache it rather than recomputing on every render. */
function getDailyScenarioMemo(date: string, proverbId: string, focus: readonly TopicId[]) {
  const key = `${date}|${proverbId}|${focus.join(',')}`;
  let hit = scenarioCache.get(key);
  if (!hit) {
    hit = getDailyScenario(date, proverbId, focus);
    scenarioCache.set(key, hit);
  }
  return hit;
}

export function TodayScreen() {
  const params = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const today = useToday();
  const prefs = usePreferences();
  const entries = useJournalEntries();
  const navigate = useNavigate();
  const location = useLocation();
  const scenarioProgress = useScenarioProgress();
  const learning = useLearning();
  const review = useReview();
  const openReview = useOpenReview(review.start);
  // Prefill requests are tied to the editor they were made for, so moving to
  // another day never carries one across.
  const [prefill, setPrefill] = useState<(JournalPrefill & { editorKey: string }) | null>(null);
  const bookmarks = useBookmarks();
  // Decided once when Today opens (see shouldShowWelcome). After that it closes
  // only when dismissed, here or in another open tab.
  const [welcomeOpen, setWelcomeOpen] = useState(() =>
    shouldShowWelcome({
      dismissed: prefs.welcomeDismissed,
      hasUsedWize: entries.some((e) => !isEntryEmpty(e)) || bookmarks.list.length > 0 || Object.keys(scenarioProgress).length > 0,
      isToday: params.date === undefined,
    }),
  );
  const habit = useHabit();
  const dayPart = useDayPart();
  const [onArrival, setOnArrival] = useState<{ key: string; facts: Omit<GreetingFacts, 'dayPart'> } | null>(null);
  const [exploredOnOpen, setExploredOnOpen] = useState<{ id: string; explored: boolean }>({ id: '', explored: false });
  // Each day's practice, as the streak and Progress count it, for the Done panel's week.
  const dailyXp = useDailyXp();
  // The replay of the learner's answers, memoised; each lesson only adds a cheap check of its own answers.
  const adaptiveLevel = useAdaptiveLevel();
  // Welcome back after a missed day: decided once for each day Today is open
  // (so also when the app wakes on a later day), and never alongside the
  // first-run welcome.
  const [arrival, setArrival] = useState<{ day: DateKey; welcomeBack: WelcomeBack | null } | null>(null);
  if (params.date === undefined && arrival?.day !== habit.today) {
    setArrival({
      day: habit.today,
      welcomeBack: welcomeOpen ? null : welcomeBackFor(habit, habit.today, services.habit.repository.getSnapshot().welcomeBackSeenOn),
    });
  }
  const welcomeBack = params.date === undefined ? (arrival?.welcomeBack ?? null) : null;
  const closeWelcomeBack = () => setArrival((prev) => prev && { ...prev, welcomeBack: null });
  // Shown once a day: remember it as soon as it appears, so a reload doesn't bring it back.
  // Back from onboarding: start at the day's heading, so the proverb is next.
  // The state outlives a reload, so it carries its day: a tab restored tomorrow is not an arrival.
  const fromWelcome = params.date === undefined && (location.state as { fromWelcome?: string } | null)?.fromWelcome === today;
  useEffect(() => {
    if (fromWelcome) document.getElementById('day-heading')?.focus();
  }, [fromWelcome]);
  // Remember the guided session's step for the day, so coming back to "/" returns to it.
  const rememberDate = params.date ?? today;
  const rememberStep = searchParams.get('view') === 'full' ? null : searchParams.get('step');
  useEffect(() => {
    if (isSessionStep(rememberStep)) lastSessionStep.set(rememberDate, rememberStep);
  }, [rememberDate, rememberStep]);
  // Changing between the guided session and the one-page view is a new way of
  // reading the day, so it starts at the top with the day's heading, not at
  // the scroll position of the control that changed it (at the very bottom).
  const isFullView = searchParams.get('view') === 'full';
  const shownView = useRef(isFullView);
  const [fromFullView, setFromFullView] = useState(false);
  useEffect(() => {
    if (shownView.current === isFullView) return;
    shownView.current = isFullView;
    window.scrollTo({ top: 0 });
    document.getElementById('day-heading')?.focus({ preventScroll: true });
  }, [isFullView]);
  useEffect(() => {
    if (!welcomeBack) return;
    try {
      services.habit.markWelcomeBackSeen(habit.today);
    } catch {
      // Storage unavailable: it may show again on the next visit, which is harmless.
    }
  }, [welcomeBack, habit.today]);

  const requested = params.date;
  if (requested !== undefined && (!isValidDateKey(requested) || compareDateKeys(requested, today) > 0)) {
    return <Navigate to="/" replace />;
  }
  if (requested === today) return <Navigate to="/" replace />;

  // An open lesson holds its date: if midnight passes mid-lesson, the lesson
  // (and the day around it) stays until it is closed.
  const heldDate = searchParams.get('step') === 'practise' ? openLessonDate(searchParams.get('lesson'), requested ?? today, today) : undefined;
  const date = requested ?? heldDate ?? today;
  const isToday = date === today;

  // An existing entry pins the proverb for that date, so history stays intact
  // even if the library (and therefore the daily rotation) changes later.
  const dayEntry = entries.find((e) => e.dailyDate === date && getProverb(e.proverbId));
  const proverbId = dayEntry?.proverbId ?? getDailyProverbId(date, prefs.focusTopics);
  const proverb = getProverb(proverbId, prefs.translationId);
  if (!proverb) return null; // unreachable: daily IDs come from the library

  const editorKey = `daily-${date}-${proverb.id}`;
  const { scenario, matchesProverb } = getDailyScenarioMemo(date, proverb.id, prefs.focusTopics);
  const scenarioProverb = matchesProverb ? proverb : getProverb(scenario.proverbId, prefs.translationId);
  const reflected = !!dayEntry && !isEntryEmpty(dayEntry);
  // The day's lesson: seeded by the date, so it is the same lesson all day and on every return.
  // Its difficulty adapts to the learner until it has an answer, then stays as it started.
  // Once the question on where this proverb sits in the book is answered (on
  // an earlier day), the day's lesson leaves it out rather than repeating it.
  const lessonSeed = dailyLessonSeedFor({ date, proverbId: proverb.id, attempts: learning.attempts, sectionOf: originSectionOf });
  const difficulty = difficultyForLesson({
    level: adaptiveLevel,
    attempts: learning.attempts,
    mastery: learning.mastery,
    proverbId: proverb.id,
    seed: lessonSeed,
  });
  const lesson = lessonFor(date, proverb.id, difficulty, lessonSeed);
  const lessonRun = lessonProgress(lesson, learning.attempts);
  const lessonDone = lessonRun.complete;
  const progress = { reflected, practised: lessonDone || !!scenarioProgress[scenario.id] };

  // The guided session is the default. The step and the one-page view live in
  // the URL (replaced, not pushed), so a refresh keeps your place and Back
  // still leaves Today in one step. With no step given, resume where you are.
  const fullPage = searchParams.get('view') === 'full';
  const stepParam = searchParams.get('step');
  const step: SessionStep = isSessionStep(stepParam) ? stepParam : returnStep(lastSessionStep.get(date), progress);
  const setView = (patch: ViewPatch, state?: unknown) => setSearchParams((prev) => patchView(prev, patch), { replace: true, preventScrollReset: true, state });
  const pinStep = (s: SessionStep) => setView({ step: s });
  // Changing between the guided session and the one-page view is a new way of
  // reading the day, so it starts at the top with the day's heading, not at
  // the scroll position of the control (which sits at the very bottom).
  const switchView = (full: boolean) => {
    setFromFullView(!full);
    setView(full ? { full: true } : { full: false, resume: true });
  };

  const scenarioActivity = scenarioProverb && (
    <WisdomInAction
      key={scenario.id}
      scenario={scenario}
      proverb={scenarioProverb}
      context={matchesProverb ? 'today' : 'today-other'}
      isToday={isToday}
      foldWhenExplored={!fullPage}
      onRevisitProverb={() => {
        if (!matchesProverb) navigate(`/proverb/${scenario.proverbId}`);
        else if (fullPage) scrollToElement(`proverb-${proverb.id}`, { focus: true });
        else setView({ step: 'read' });
      }}
      onReflect={() => {
        if (!matchesProverb) {
          navigate(`/proverb/${scenario.proverbId}`, { state: { reflectOnScenario: scenario.id } });
          return;
        }
        setPrefill((prev) => ({ key: 'reflect', text: journalStarter(scenario), nonce: (prev?.nonce ?? 0) + 1, editorKey }));
        if (!fullPage) setView({ step: 'reflect' });
      }}
    />
  );

  // Proverbs learned before come back for review (today only). The card shows
  // nothing when nothing is due, so a new user never meets an empty card.
  const reviewCard = isToday && review.status.kind !== 'empty' ? <ReviewCard status={review.status} onStart={openReview} emphasis={lessonDone ? 'primary' : 'quiet'} /> : null;
  const activity = (scenarioActivity || reviewCard) && (
    <>
      {scenarioActivity}
      {reviewCard}
    </>
  );
  // In the guided session the lesson asks today's scenario itself, so the full
  // Wisdom in Action card (compare, Scripture, reflect) waits until it is done.
  const lessonAsksScenario = lesson.items.some((i) => i.type === 'apply' && i.scenarioId === scenario.id);
  // What is still to do comes first: a review waiting goes above a scenario
  // already explored (which folds to one line), and below one still to try.
  const scenarioShown = lessonDone || !lessonAsksScenario ? scenarioActivity : null;
  // Decided when the scenario first shows, so choosing an option never swaps the cards under you.
  const scenarioExplored = exploredOnOpen.id === scenario.id ? exploredOnOpen.explored : !!scenarioProgress[scenario.id];
  if (exploredOnOpen.id !== scenario.id) setExploredOnOpen({ id: scenario.id, explored: !!scenarioProgress[scenario.id] });
  const practiseExtras =
    scenarioShown || reviewCard ? (
      scenarioExplored ? (
        <>
          {reviewCard}
          {scenarioShown}
        </>
      ) : (
        <>
          {scenarioShown}
          {reviewCard}
        </>
      )
    ) : null;

  const closeWelcome = () => {
    setWelcomeOpen(false);
    try {
      services.preferences.update({ welcomeDismissed: true });
    } catch {
      // Storage unavailable: it stays closed for this visit, which is all we can do.
    }
  };

  const dismissWelcome = () => {
    closeWelcome();
    // The panel's buttons disappear: hand focus to the day's heading above it.
    window.setTimeout(() => document.getElementById('day-heading')?.focus(), 0);
  };

  const lessonOpen = step === 'practise' && heldDate !== undefined;

  // Close the loop on a recent intention: today only, until today's notes follow it up.
  const recentIntention = isToday ? latestIntention(entries, today) : null;
  const recentDayName = recentIntention && intentionDayName(recentIntention.day, today, 'en-GB');
  const checkIn =
    recentIntention && recentDayName
      ? { intention: recentIntention, dayName: recentDayName, followedUp: hasFollowedUp(dayEntry?.notes, recentDayName) }
      : null;

  // One greeting for the moment (greetingFor), today only. What it says about
  // your progress is taken when you arrive at a step (or at the one-page view,
  // which is a single place, whatever step progress would resume at) and then
  // held, so the first saved word or a finished answer never changes the words
  // above what you are doing. Only the time of day moves on by itself. Leaving
  // for another tab, day or view and coming back is a new arrival.
  const arrivalKey = [today, fullPage ? 'full' : step, lessonOpen, !!welcomeBack].join('|');
  const factsNow = (): Omit<GreetingFacts, 'dayPart'> => {
    const theme = previewTopic(proverb, prefs.focusTopics);
    return {
      finished: isSessionComplete(progress),
      practised: progress.practised,
      lesson: lessonRun,
      away: welcomeBack,
      topic: theme && topicInSentence(theme.topic),
      reflections: entries.filter((e) => !isEntryEmpty(e)).length,
      arrived: fromWelcome,
      name: prefs.name,
      plannedYesterday: recentIntention?.day === addDays(today, -1) && !recentIntention.followThrough,
    };
  };
  let held = isToday ? onArrival : null;
  if (isToday && held?.key !== arrivalKey) held = { key: arrivalKey, facts: factsNow() };
  if (held !== onArrival) setOnArrival(held);
  const greeting = held && greetingFor({ ...held.facts, dayPart });

  const card = greeting && isReturnGreeting(greeting) ? greeting : null;

  const previous = addDays(date, -1);
  const next = addDays(date, 1);
  const keepView = fullPage ? '?view=full' : '';
  const nextHref = (next === today ? '/' : `/day/${next}`) + keepView;

  const intro = (
    <div className="mb-6 md:mb-8">
      {/* After missed days the greeting is a short card you can close; otherwise it is the label line. Never both. */}
      {card && (
        <WelcomeBackPanel
          greeting={card}
          onClose={() => {
            closeWelcomeBack();
            // The close button disappears: hand focus to the day's heading below it.
            window.setTimeout(() => document.getElementById('day-heading')?.focus(), 0);
          }}
        />
      )}
      {/*
        The row never changes shape between days: the arrows are always the
        same two buttons (the next one dimmed on today), and the way back to
        today sits in the label line, so nothing moves when it appears.
        On a phone the arrows sit on the label line, so a long day
        ("Wednesday, December 9") keeps the heading on one line and the
        proverb starts higher. Their 44px targets reach above and below that
        line without making it taller. From md, they sit beside the heading.
        Today's label is its greeting (or "Today" under the welcome back card).
      */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 md:items-end">
        {greeting && !card ? (
          <GreetingLine greeting={greeting} />
        ) : (
          <p className="eyebrow col-start-1 row-start-1 flex min-h-6 items-center gap-2">
            {isToday ? (
              'Today'
            ) : (
              <>
                {/* On the narrowest phones "Back to today" says it alone, so the label line stays one line beside the arrows. */}
                <span className="max-[22.5rem]:sr-only">Looking back</span>
                <span aria-hidden className="text-faint max-[22.5rem]:hidden">
                  ·
                </span>
                {/* A 44px target in a label-height line: the padding reaches out without growing the row. */}
                <Link
                  to={`/${keepView}`}
                  className="-my-3.5 inline-flex min-h-11 items-center rounded-md px-1 -mx-1 normal-case tracking-normal text-caption font-semibold text-forest underline underline-offset-2 hover:no-underline"
                >
                  Back to today
                </Link>
              </>
            )}
          </p>
        )}
        <h1
          id="day-heading"
          // Focus lands here from onboarding, so the arrival is heard as well as seen.
          aria-describedby={greeting?.kind === 'arrived' ? 'day-greeting' : undefined}
          tabIndex={-1}
          className="col-span-2 row-start-3 mt-1 font-serif text-display-sm leading-tight tracking-[-0.015em] text-forest outline-none text-balance md:col-span-1 md:row-start-2 md:text-display-lg"
        >
          <time dateTime={date}>{formatDayHeading(date, today)}</time>
        </h1>
        <nav
          aria-label="Change day"
          className="col-start-2 row-start-1 -my-2.5 -mr-2 flex items-center gap-1 self-start md:row-span-2 md:my-0 md:self-end"
        >
          <Link to={`/day/${previous}${keepView}`} className="icon-btn" aria-label={`Previous day, ${formatLongDate(previous)}`}>
            <ChevronLeft size={20} aria-hidden />
          </Link>
          {isToday ? (
            <span className="icon-btn opacity-30" aria-hidden>
              <ChevronRight size={20} />
            </span>
          ) : (
            <Link to={nextHref} state={GOING_FORWARD} className="icon-btn" aria-label={`Next day, ${formatLongDate(next)}`}>
              <ChevronRight size={20} aria-hidden />
            </Link>
          )}
        </nav>
      </div>
      {/* Shortcuts double as the day's completion status. Only the one-page view needs them. */}
      {fullPage && (
        <nav aria-label="On this page" className="mt-4 flex flex-wrap gap-2">
          <Shortcut
            target={`wisdom-${scenario.id}`}
            icon={<Signpost size={16} aria-hidden />}
            label="Wisdom in Action"
            done={!!scenarioProgress[scenario.id]}
            doneLabel="explored"
          />
          <Shortcut
            target="today-journal"
            icon={reflected ? <CircleCheck size={16} className="text-sage-deep" aria-hidden /> : <PenLine size={16} aria-hidden />}
            label={reflected ? 'Reflected' : 'Reflect'}
            done={reflected}
            doneLabel={isToday ? 'written today' : 'written'}
            hideCheck={reflected}
          />
          <button type="button" onClick={() => switchView(false)} className="btn-quiet">
            <ListChecks size={16} aria-hidden /> Guided session
          </button>
        </nav>
      )}
      {/* After the page heading, so headings stay in order for screen readers. */}
      {welcomeOpen && isToday && !prefs.welcomeDismissed && <WelcomeInvite onDismiss={dismissWelcome} />}
    </div>
  );

  const label = isToday ? 'Proverb of the day' : 'Proverb for this day';
  // Why this proverb, when the user's own focus areas are the reason.
  const chosenFor = isToday ? chosenForTopic(date, proverb.id, prefs.focusTopics) : null;
  const cardMeta = chosenFor && (
    <p className="text-body-sm text-muted" data-chosen-for={chosenFor}>
      Chosen for {topicLabel(chosenFor)}
    </p>
  );
  const week = thisWeek(dailyXp.daily, dailyXp.covered, today, date);

  const changeStep = (s: SessionStep) => {
    // Moving on from Read means the user has started, so the welcome has done its job.
    if (welcomeOpen && s !== 'read') closeWelcome();
    if (welcomeBack && s !== 'read') closeWelcomeBack();
    // A journal prefill is applied when Reflect opens; don't replay it on a later visit.
    if (s !== 'reflect') setPrefill(null);
    setView({ step: s });
  };
  const openLesson = () => {
    if (welcomeOpen) closeWelcome();
    if (welcomeBack) closeWelcomeBack();
    // Pushed, not replaced, so Back closes the lesson and returns to where it was opened.
    setSearchParams((prev) => patchView(prev, { step: 'practise', lesson: date }), {
      preventScrollReset: true,
      state: { lessonPushed: true },
    });
  };

  if (!fullPage) {
    return (
      <DailySession
        key={date}
        proverb={proverb}
        entry={dayEntry}
        date={date}
        today={today}
        isToday={isToday}
        editorKey={editorKey}
        label={label}
        cardMeta={cardMeta}
        intro={intro}
        activity={activity}
        practise={
          <DailyLesson
            lesson={lesson}
            reference={proverb.reference}
            open={lessonOpen}
            onOpen={openLesson}
            onClose={() => {
              if ((location.state as { lessonPushed?: boolean } | null)?.lessonPushed) navigate(-1);
              else setView({ lesson: false }, GOING_BACK);
            }}
            // Opened from Done after reflecting, the lesson hands back to Done, not to a finished Reflect.
            onFinish={() => changeStep(reflected ? 'done' : 'reflect')}
            finishLabel={reflected ? 'Back to your day' : 'Next: Reflect'}
            takeaway={<PracticeSection proverb={proverb} />}
            extras={practiseExtras}
          />
        }
        lessonOpen={lessonOpen}
        lessonHeading={isToday ? 'Today’s lesson' : 'Lesson'}
        lessonStarted={lessonRun.started}
        onStartLesson={openLesson}
        prefill={prefill?.editorKey === editorKey ? prefill : null}
        step={step}
        progress={progress}
        week={week}
        dailyTime={prefs.dailyTime}
        stepPinned={isSessionStep(stepParam)}
        onPinStep={pinStep}
        onStepChange={changeStep}
        onShowFull={() => switchView(true)}
        fromFullView={fromFullView}
        intention={checkIn}
        journey={step === 'done' && reflected ? journeyNudge(JOURNEYS, entries, proverb.id, prefs.focusTopics) : null}
        tomorrow={isToday && step === 'done' && reflected ? tomorrowPreviewFor(today, prefs.focusTopics, entries, prefs.translationId) : null}
        review={isToday ? <ReviewCard status={review.status} onStart={openReview} variant="prompt" emphasis={reflected ? 'primary' : 'quiet'} /> : null}
        translationId={prefs.translationId}
        onFollowUp={() => {
          if (checkIn) setPrefill((prev) => ({ key: 'notes', text: followUpStarter(checkIn.dayName), nonce: (prev?.nonce ?? 0) + 1, editorKey }));
        }}
      />
    );
  }

  return (
    <ProverbStudyView
      proverb={proverb}
      entry={dayEntry}
      dailyDate={date}
      editorKey={editorKey}
      journalAnchorId="today-journal"
      activity={activity}
      prefill={prefill?.editorKey === editorKey ? prefill : null}
      label={label}
      cardMeta={cardMeta}
      intro={intro}
    />
  );
}

const lessonCache = new Map<string, ReturnType<typeof buildLesson>>();
/** Building a lesson is pure, so build each day's once. */
function lessonFor(date: DateKey, proverbId: string, difficulty: Difficulty, seed: string) {
  const key = `${seed}|${proverbId}|${difficulty}`;
  let hit = lessonCache.get(key);
  if (!hit) {
    hit = buildLesson(dailyLessonRequest(date, proverbId, difficulty, seed));
    lessonCache.set(key, hit);
  }
  return hit;
}

/** What tomorrow brings, for the Done panel (see tomorrowPreview). */
function tomorrowPreviewFor(today: DateKey, focusTopics: readonly TopicId[], entries: readonly JournalEntry[], translationId: TranslationId) {
  const tomorrowStudy = getProverb(getDailyProverbId(addDays(today, 1), focusTopics), translationId);
  return tomorrowStudy ? tomorrowPreview({ today, tomorrowStudy, focusTopics, entries }) : null;
}

/** Jump link to a section further down the page, showing whether it's done. */
function Shortcut({ target, icon, label, done, doneLabel, hideCheck = false }: { target: string; icon: ReactNode; label: string; done: boolean; doneLabel: string; hideCheck?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => scrollToElement(target)}
      aria-label={done ? `${label}, ${doneLabel}` : `Jump to ${label}`}
      className="flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-line bg-paper px-3 text-body-sm font-medium text-forest transition-colors hover:border-line-strong hover:bg-sage-wash/60 sm:gap-2 sm:px-4"
    >
      {icon}
      <span className="min-w-0 leading-tight">{label}</span>
      {done ? (
        !hideCheck && <CircleCheck size={16} className="text-sage-deep" aria-hidden />
      ) : (
        <ArrowDown size={16} className="text-faint" aria-hidden />
      )}
    </button>
  );
}
