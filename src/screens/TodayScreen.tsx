import { ArrowDown, ChevronLeft, ChevronRight, CircleCheck, ListChecks, PenLine, Signpost } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import { getDailyProverbId, getProverb } from '../content/library';
import { DailySession } from '../components/DailySession';
import { ProverbStudyView } from '../components/ProverbStudyView';
import { ReviewRecall } from '../components/ReviewRecall';
import type { JournalPrefill } from '../components/ReflectionJournal';
import { WelcomeBackPanel } from '../components/WelcomeBackPanel';
import { WelcomePanel, type WelcomeChoices } from '../components/WelcomePanel';
import { WisdomInAction } from '../components/WisdomInAction';
import { JOURNEYS } from '../content/journeys';
import { reviewSources } from '../content/reviewSources';
import { getDailyScenario } from '../content/scenarioLibrary';
import { journalStarter } from '../domain/scenarios';
import { scrollToElement } from '../platform/scroll';
import { addDays, compareDateKeys, formatLongDate, isValidDateKey } from '../domain/dates';
import { followUpStarter, hasFollowedUp, intentionDayName, latestIntention } from '../domain/followThrough';
import { welcomeBackFor } from '../domain/habit';
import { isEntryEmpty } from '../domain/journal';
import { dueItems } from '../domain/learning';
import { journeyNudge } from '../domain/journeys';
import { pickReview } from '../domain/review';
import { isSessionStep, resumeStep, type SessionStep } from '../domain/session';
import { tomorrowPreview } from '../domain/tomorrow';
import { shouldShowWelcome } from '../domain/welcome';
import { services } from '../app/services';
import { useHabit } from '../hooks/useHabit';
import { useBookmarks, useJournalEntries, useLearning, usePreferences, useScenarioProgress } from '../hooks/useStores';
import { useToday } from '../hooks/useToday';
import type { DateKey, JournalEntry, TopicId, TranslationId } from '../domain/types';

interface ViewPatch {
  step?: SessionStep;
  full?: boolean;
  /** Forget the chosen step, so the session resumes from progress. */
  resume?: boolean;
}

function patchView(prev: URLSearchParams, patch: ViewPatch): URLSearchParams {
  const next = new URLSearchParams(prev);
  if (patch.resume) next.delete('step');
  if (patch.step) next.set('step', patch.step);
  if (patch.full === true) next.set('view', 'full');
  if (patch.full === false) next.delete('view');
  return next;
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
  const scenarioProgress = useScenarioProgress();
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
  const learning = useLearning();
  // Welcome back after a missed day: also decided once when Today opens, and
  // never alongside the first-run welcome.
  const [welcomeBack, setWelcomeBack] = useState(() =>
    params.date === undefined && !welcomeOpen ? welcomeBackFor(habit, habit.today, services.habit.repository.getSnapshot().welcomeBackSeenOn) : null,
  );
  // Shown once a day: remember it as soon as it appears, so a reload doesn't bring it back.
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

  const date = requested ?? today;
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
  const progress = { reflected, practised: !!scenarioProgress[scenario.id] };

  // The guided session is the default. The step and the one-page view live in
  // the URL (replaced, not pushed), so a refresh keeps your place and Back
  // still leaves Today in one step. With no step given, resume where you are.
  const fullPage = searchParams.get('view') === 'full';
  const stepParam = searchParams.get('step');
  const step: SessionStep = isSessionStep(stepParam) ? stepParam : resumeStep(progress);
  const setView = (patch: ViewPatch) => setSearchParams((prev) => patchView(prev, patch), { replace: true, preventScrollReset: true });
  const pinStep = (s: SessionStep) => setView({ step: s });

  const scenarioActivity = scenarioProverb && (
    <WisdomInAction
      key={scenario.id}
      scenario={scenario}
      proverb={scenarioProverb}
      context={matchesProverb ? 'today' : 'today-other'}
      isToday={isToday}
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

  // A proverb reflected on a few days ago comes back as a short recall (today only).
  // Proverbs already on screen (today's and the scenario's) are left out.
  const review = isToday ? pickReview(entries, reviewSources(prefs.translationId), today, [proverb.id, scenario.proverbId]) : null;
  const activity = (scenarioActivity || review) && (
    <>
      {scenarioActivity}
      {review && <ReviewRecall key={`${today}-${review.proverbId}`} review={review} translationId={prefs.translationId} />}
    </>
  );

  const closeWelcome = (choices?: WelcomeChoices) => {
    setWelcomeOpen(false);
    try {
      services.preferences.update({ ...choices, welcomeDismissed: true });
    } catch {
      // Storage unavailable: it stays closed for this visit, which is all we can do.
    }
  };

  const dismissWelcome = (choices?: WelcomeChoices) => {
    closeWelcome(choices);
    // The panel's buttons disappear, so hand focus to the proverb it introduced.
    // New focus areas can change today's proverb, so wait for it to render.
    const shownId = choices ? (dayEntry?.proverbId ?? getDailyProverbId(date, choices.focusTopics)) : proverb.id;
    if (fullPage || step === 'read') window.setTimeout(() => scrollToElement(`proverb-${shownId}`, { focus: true }), 0);
    else setView({ step: 'read' });
  };

  const startFromWelcomeBack = () => {
    setWelcomeBack(null);
    if (fullPage || step === 'read') window.setTimeout(() => scrollToElement(`proverb-${proverb.id}`, { focus: true }), 0);
    else setView({ step: 'read' });
  };
  // Up to three proverbs due for review, other than today's.
  const catchUpReviews = welcomeBack
    ? dueItems(Object.values(learning.mastery), today)
        .filter((s) => s.proverbId !== proverb.id)
        .map((s) => getProverb(s.proverbId, prefs.translationId))
        .filter((p) => p !== undefined)
        .slice(0, 3)
    : [];

  const previous = addDays(date, -1);
  const next = addDays(date, 1);
  const keepView = fullPage ? '?view=full' : '';
  const nextHref = (next === today ? '/' : `/day/${next}`) + keepView;

  const intro = (
    <div className="mb-6 md:mb-8">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">{isToday ? 'Today' : 'Looking back'}</p>
        <nav aria-label="Change day" className="-mr-1 flex items-center gap-1">
          <Link to={`/day/${previous}${keepView}`} className="icon-btn" aria-label={`Previous day, ${formatLongDate(previous)}`}>
            <ChevronLeft size={20} aria-hidden />
          </Link>
          {!isToday && (
            <Link to={`/${keepView}`} className="btn-quiet">
              Today
            </Link>
          )}
          {isToday ? (
            <span className="icon-btn opacity-30" aria-hidden>
              <ChevronRight size={20} />
            </span>
          ) : (
            <Link to={nextHref} className="icon-btn" aria-label={`Next day, ${formatLongDate(next)}`}>
              <ChevronRight size={20} aria-hidden />
            </Link>
          )}
        </nav>
      </div>
      <h1 id="day-heading" tabIndex={-1} className="font-serif text-[1.9rem] leading-tight tracking-[-0.015em] text-forest outline-none md:text-[2.4rem]">
        <time dateTime={date}>{formatLongDate(date)}</time>
      </h1>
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
          <button type="button" onClick={() => setView({ full: false, resume: true })} className="btn-quiet">
            <ListChecks size={16} aria-hidden /> Guided session
          </button>
        </nav>
      )}
      {/* After the page heading, so headings stay in order for screen readers. */}
      {welcomeOpen && isToday && !prefs.welcomeDismissed && <WelcomePanel onDismiss={() => dismissWelcome()} onFinish={dismissWelcome} />}
      {welcomeBack && isToday && (
        <WelcomeBackPanel
          info={welcomeBack}
          today={today}
          todayProverb={proverb}
          reviews={catchUpReviews}
          levelName={habit.level.level > 1 ? `level ${habit.level.level}, ${habit.level.name}` : null}
          practiceDays={habit.streak.practiceDayCount}
          onStart={startFromWelcomeBack}
          onClose={() => {
            setWelcomeBack(null);
            // The panel's buttons disappear: hand focus to the day's heading above it.
            window.setTimeout(() => document.getElementById('day-heading')?.focus(), 0);
          }}
        />
      )}
    </div>
  );

  const label = isToday ? 'Proverb of the day' : 'Proverb for this day';
  // A day counts when a reflection was written on it (as for the header's streak)
  // or written for it (a past day's session), so a finished day is always ticked.
  const activeDays = entries.filter((e) => !isEntryEmpty(e)).flatMap((e) => (e.dailyDate ? [e.writtenOn, e.dailyDate] : [e.writtenOn]));

  // Close the loop on a recent intention: today only, until today's notes follow it up.
  const recentIntention = isToday ? latestIntention(entries, today) : null;
  const recentDayName = recentIntention && intentionDayName(recentIntention.day, today, 'en-GB');
  const checkIn =
    recentIntention && recentDayName
      ? { intention: recentIntention, dayName: recentDayName, followedUp: hasFollowedUp(dayEntry?.notes, recentDayName) }
      : null;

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
        intro={intro}
        activity={activity}
        prefill={prefill?.editorKey === editorKey ? prefill : null}
        step={step}
        progress={progress}
        activeDays={activeDays}
        dailyTime={prefs.dailyTime}
        stepPinned={isSessionStep(stepParam)}
        onPinStep={pinStep}
        onStepChange={(s) => {
          // Moving on from Read means the user has started, so the welcome has done its job.
          if (welcomeOpen && s !== 'read') closeWelcome();
          if (welcomeBack && s !== 'read') setWelcomeBack(null);
          // A journal prefill is applied when Reflect opens; don't replay it on a later visit.
          if (s !== 'reflect') setPrefill(null);
          setView({ step: s });
        }}
        onShowFull={() => setView({ full: true })}
        intention={checkIn}
        journey={step === 'done' && reflected ? journeyNudge(JOURNEYS, entries, proverb.id, prefs.focusTopics) : null}
        tomorrow={isToday && step === 'done' && reflected ? tomorrowPreviewFor(today, prefs.focusTopics, entries, prefs.translationId) : null}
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
      intro={intro}
    />
  );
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
      className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-line bg-paper px-3 text-sm font-medium text-forest transition-colors hover:border-line-strong hover:bg-sage-wash/60 sm:flex-none sm:px-4"
    >
      {icon}
      <span className="truncate">{label}</span>
      {done ? (
        !hideCheck && <CircleCheck size={15} className="text-sage-deep" aria-hidden />
      ) : (
        <ArrowDown size={14} className="text-faint" aria-hidden />
      )}
    </button>
  );
}
