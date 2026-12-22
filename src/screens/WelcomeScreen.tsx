import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { isFirstRun, leaveSetup } from '../app/firstRun';
import { services } from '../app/services';
import { BackLink } from '../components/BackLink';
import { OfferStep } from '../components/onboarding/OfferStep';
import { PlacementCheck } from '../components/onboarding/PlacementCheck';
import { KnowStep, NameStep, TimeStep, WhenStep, WhereStep, WhyStep } from '../components/onboarding/QuestionSteps';
import { SetupBar } from '../components/onboarding/SetupFrame';
import { TryStep } from '../components/onboarding/TryStep';
import { WeekStep } from '../components/onboarding/WeekStep';
import { WelcomeStep } from '../components/onboarding/WelcomeStep';
import { PageHeader } from '../components/PageHeader';
import { useToast } from '../components/Toast';
import { getDailyProverbId, getProverb } from '../content/library';
import { formatFullDate, fromDateKey, toDateKey } from '../domain/dates';
import { DIFFICULTY_LABELS, startingPoint } from '../domain/difficulty';
import { OFFER_LINKS, offerForm, type Plan } from '../domain/entitlement';
import type { Difficulty } from '../domain/exercises';
import {
  howAnswered,
  nextStage,
  offerLine,
  ONBOARDING_VERSION,
  type OnboardingAnswers,
  type OnboardingStage,
  settingsBasis,
  preferencesFrom,
  previousStage,
  shownAnswers,
  stepsFor,
} from '../domain/onboarding';
import { useAdaptiveLevel } from '../hooks/useDifficulty';
import { useGoBack } from '../hooks/useGoBack';
import { useJournalEntries, usePreferences } from '../hooks/useStores';
import { useToday } from '../hooks/useToday';
import { RESTORE_FAILED, TRIAL_FAILED } from '../platform/entitlement/provider';
import type { OnboardingDraft } from '../storage/onboardingStore';

/**
 * Where a history entry stands in setup: `run` names the run it belongs to,
 * `from` is the step it was opened from, and `depth` counts the entries
 * between it and the one setup opened on.
 */
interface SetupPlace {
  run: string;
  stage: OnboardingStage;
  from: OnboardingStage | null;
  depth: number;
}

const seconds = (since: number | string) => Math.max(0, Math.round((Date.now() - new Date(since).getTime()) / 1000));

/**
 * Onboarding (/welcome): a welcome, then nine short steps, each one screen.
 *
 * - A new visitor's first Today opens it; Settings can run it again.
 * - Each step is a history entry, so the phone's own Back goes a step back.
 *   Leaving takes all of them away again, so Back from Today never lands in
 *   a setup that is over.
 * - Every answer is saved as it is given (`onboardingStore`), so closing
 *   Wize never starts it again. Preferences change only on leaving: by
 *   finishing, or by skipping, which keeps the answers given so far.
 */
export function WelcomeScreen() {
  const place = useLocation().state as SetupPlace | null;
  // Forward from Today into a setup that has ended: there is nothing to carry on with, so stay on Today.
  const [over] = useState(() => !!place?.run && !isFirstRun() && services.onboarding.repository.getSnapshot() === null);
  return over ? <Navigate to="/" replace /> : <Setup />;
}

function Setup() {
  const prefs = usePreferences();
  const entries = useJournalEntries();
  const navigate = useNavigate();
  const place = useLocation().state as SetupPlace | null;
  const toast = useToast();
  // Decided once, on opening: whether this is someone's first time, what can be offered, and the run to carry on with.
  const [returning] = useState(() => !isFirstRun());
  const [form] = useState(() => (services.storageIsPersistent && services.entitlement.canStartTrial() ? offerForm(services.entitlement.demo) : null));
  const [steps] = useState(() => stepsFor(form !== null));
  const [opened] = useState<{ draft: OnboardingDraft; saved: boolean }>(() => {
    const draft = services.onboarding.resume(new Date(), returning ? settingsBasis(prefs) : null);
    if (draft) return { draft, saved: true };
    const now = new Date().toISOString();
    return { draft: { stage: 'welcome', answers: {}, startedAt: now, updatedAt: now, ...(returning ? { basis: settingsBasis(prefs) } : {}) }, saved: false };
  });
  const run = opened.draft.startedAt;
  const [answers, setAnswers] = useState<OnboardingAnswers>(opened.draft.answers);
  const [initialPrefs] = useState(prefs);
  const shown = useMemo(() => shownAnswers(answers, initialPrefs, returning), [answers, initialPrefs, returning]);

  // The step on screen: the history entry's own, or the saved one where the entry has none (just opened).
  const known = (s: OnboardingStage): OnboardingStage => (s === 'welcome' || steps.includes(s) ? s : steps[steps.length - 1]!);
  const [leaving, setLeaving] = useState<OnboardingStage | null>(null);
  const here = place?.run === run ? place : null;
  const stage = leaving ?? known(here?.stage ?? opened.draft.stage);
  const depth = here?.depth ?? 0;

  const [checking, setChecking] = useState(false);
  const [offer, setOffer] = useState<{ busy: boolean; problem: string | null }>({ busy: false, problem: null });
  // Kept current, so the dates and today's proverb are right in a setup left open overnight.
  const today = useToday();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Which way this step arrives: forward from the right, back from the left.
  const at = (s: OnboardingStage) => (s === 'welcome' ? -1 : steps.indexOf(s));
  const [motion, setMotion] = useState<{ stage: OnboardingStage; dir: 'in' | 'back' | null }>({ stage, dir: null });
  if (motion.stage !== stage) {
    setMotion({ stage, dir: at(stage) < at(motion.stage) ? 'back' : 'in' });
    setChecking(false);
  }

  // Saved on every answer and every step, so this is where it opens again.
  useEffect(() => {
    if (leaving === null) services.onboarding.save({ ...opened.draft, stage, answers, updatedAt: new Date().toISOString() });
  }, [stage, answers, opened, leaving]);

  // Where setup is now, for what finishes later than the render that started it (the trial).
  const current = useRef({ stage, depth });
  const gone = useRef(false);
  useEffect(() => {
    current.current = { stage, depth };
  }, [stage, depth]);
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
    };
  }, []);

  // The setup log, on this device only: once per run, then once per step shown.
  const logged = useRef<OnboardingStage | null>(null);
  const since = useRef(0);
  useEffect(() => {
    if (logged.current === stage) return;
    if (logged.current === null) {
      if (opened.saved) services.setupLog.add({ name: 'onboarding_resumed', step: stage });
      else services.setupLog.add({ name: 'onboarding_started', version: ONBOARDING_VERSION });
    }
    logged.current = stage;
    since.current = Date.now();
    services.setupLog.add({ name: 'onboarding_step_viewed', step: stage });
    if (stage === 'offer' && form) services.setupLog.add({ name: 'offer_viewed', form });
  }, [stage, opened, form]);

  // Each step starts at its own heading.
  useEffect(() => headingRef.current?.focus({ preventScroll: true }), [stage, checking]);

  // Leaving: back to the entry setup opened on, then Today takes its place.
  useEffect(() => {
    if (leaving === null) return;
    const toToday = () => void navigate('/', { replace: true, state: { fromWelcome: toDateKey(new Date()) } });
    if (depth === 0) return toToday();
    // A browser that has dropped those entries never gets there: go from here.
    const timer = window.setTimeout(toToday, 600);
    return () => window.clearTimeout(timer);
  }, [leaving, depth, navigate]);

  const leave = () => {
    if (gone.current) return;
    gone.current = true;
    const at = new Date().toISOString();
    try {
      services.preferences.update({ ...preferencesFrom(answers, services.preferences.repository.getSnapshot(), at), welcomeDismissed: true });
      services.onboarding.clear();
    } catch {
      toast('Couldn’t save your choices — browser storage is unavailable. You can set them in Settings.');
    }
    leaveSetup();
    setLeaving(stage);
    if (current.current.depth > 0) void navigate(-current.current.depth);
  };

  const doneWithStep = () => {
    services.setupLog.add({ name: 'onboarding_step_done', step: stage, answered: howAnswered(stage, shown), seconds: seconds(since.current) });
  };

  const open = (to: OnboardingStage) => void navigate('/welcome', { state: { run, stage: to, from: stage, depth: depth + 1 } satisfies SetupPlace });

  const next = () => {
    doneWithStep();
    const to = nextStage(stage, steps);
    // Someone who went back while their trial was starting already has it: no second offer.
    if (to && !(to === 'offer' && services.entitlement.getEntitlement().premium)) return open(to);
    services.setupLog.add({ name: 'onboarding_completed', seconds: seconds(run) });
    leave();
  };

  const back = () => {
    const to = previousStage(stage, steps);
    if (!to || offer.busy) return;
    services.setupLog.add({ name: 'onboarding_back', step: stage });
    if (depth > 0 && here?.from === to) void navigate(-1);
    // Opened here (a saved step), or by Change something: the step before takes this one's place.
    else void navigate('/welcome', { replace: true, state: { run, stage: to, from: null, depth } satisfies SetupPlace });
  };

  const skip = () => {
    if (offer.busy || gone.current) return;
    services.setupLog.add({ name: 'onboarding_skipped', step: stage });
    leave();
  };

  const answer = (patch: OnboardingAnswers) =>
    setAnswers((prev) => {
      const merged = { ...prev, ...patch };
      // Someone running setup again who takes away their last topic means none, not "no answer".
      if (returning && 'where' in patch && patch.where === undefined) merged.where = [];
      // A level belongs to "I know it well": another answer starts from that answer.
      if ('know' in patch && patch.know !== 'well') delete merged.level;
      return merged;
    });

  const choose = (choice: 'trial' | 'free', plan: Plan | null) => {
    services.setupLog.add({ name: 'offer_choice', choice, plan });
    next();
  };

  const stillOnOffer = () => !gone.current && current.current.stage === 'offer';

  const startTrial = async (plan: Plan) => {
    setOffer({ busy: true, problem: null });
    const outcome = await services.entitlement.startTrial(plan).catch(() => ({ status: 'failed' as const, message: TRIAL_FAILED }));
    setOffer({ busy: false, problem: null });
    if (outcome.status !== 'purchased') {
      setOffer({ busy: false, problem: outcome.status === 'failed' ? outcome.message : 'Nothing changed and nothing was charged.' });
      return;
    }
    const until = outcome.entitlement.expiresAt;
    toast(until ? `Premium is on until ${formatFullDate(new Date(until))}` : 'Premium is on');
    // The browser's own Back can leave the offer meanwhile: the trial is on, and setup stays where it is.
    if (stillOnOffer()) choose('trial', form === 'paid' ? plan : null);
  };

  const restore = async () => {
    setOffer({ busy: true, problem: null });
    const outcome = await services.entitlement.restore().catch(() => ({ status: 'failed' as const, message: RESTORE_FAILED }));
    setOffer({ busy: false, problem: null });
    if (outcome.status === 'restored') {
      toast('Premium restored');
      if (stillOnOffer()) next();
    } else setOffer({ busy: false, problem: outcome.status === 'failed' ? outcome.message : 'No Premium purchase was found.' });
  };

  const written = entries.find((e) => e.dailyDate === today && getProverb(e.proverbId));
  const todaysProverb = getProverb(written?.proverbId ?? getDailyProverbId(today, shown.where ?? []), prefs.translationId);
  const step = { answers: shown, onAnswer: answer, onNext: next, headingRef };

  if (checking && stage === 'know') {
    return (
      <div className="mx-auto max-w-xl">
        <h1 className="sr-only">Check your level</h1>
        <PlacementCheck
          eyebrow="Optional"
          immediate
          fallback={startingPoint({ familiarity: 'well', level: 1 })}
          familiarity="well"
          onSkip={() => setChecking(false)}
          skipLabel="Back to setup"
          onDone={(level) => {
            answer({ know: 'well', level });
            services.setupLog.add({ name: 'onboarding_step_done', step: 'know', answered: 'answered', seconds: seconds(since.current) });
            open('time');
          }}
          finishLabel="Continue"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      {stage !== 'welcome' && <SetupBar stage={stage} steps={steps} onBack={back} onSkip={skip} returning={returning} />}
      <div key={stage} className={motion.dir === 'in' ? 'animate-step-in' : motion.dir === 'back' ? 'animate-step-back' : undefined}>
        {stage === 'welcome' && <WelcomeStep onNext={next} onSkip={skip} returning={returning} headingRef={headingRef} />}
        {stage === 'why' && <WhyStep {...step} />}
        {stage === 'where' && <WhereStep {...step} />}
        {stage === 'try' && <TryStep {...step} />}
        {stage === 'know' && <KnowStep {...step} onCheckLevel={() => setChecking(true)} />}
        {stage === 'time' && <TimeStep {...step} />}
        {stage === 'when' && <WhenStep {...step} reminderAt={prefs.reminders.enabled ? prefs.reminders.time : null} />}
        {stage === 'name' && <NameStep {...step} />}
        {stage === 'week' && todaysProverb && <WeekStep {...step} today={todaysProverb} onChange={() => open('why')} />}
        {stage === 'offer' && form && (
          <OfferStep
            form={form}
            links={OFFER_LINKS}
            line={offerLine(shown)}
            now={fromDateKey(today)}
            busy={offer.busy}
            problem={offer.problem}
            onTrial={(plan) => void startTrial(plan)}
            onFree={() => choose('free', null)}
            onRestore={() => void restore()}
            headingRef={headingRef}
          />
        )}
      </div>
    </div>
  );
}

/**
 * The placement check on its own (/level), from Settings › Your level. The
 * result becomes the new starting level; skipping changes nothing.
 */
export function LevelCheckScreen() {
  const prefs = usePreferences();
  const toast = useToast();
  const current = useAdaptiveLevel();
  const [checking, setChecking] = useState(false);
  // Back to Settings › Your level: the page already in history (so its own Back
  // still leads where it did), or, opened directly, that page in this one's place.
  const back = useGoBack('/settings#level');

  const done = (level: Difficulty) => {
    try {
      services.preferences.update({ startingDifficulty: level, startingDifficultySetAt: new Date().toISOString(), levelCheckpoint: null });
      toast(`Lessons now start on ${DIFFICULTY_LABELS[level].label}`);
    } catch {
      toast('Couldn’t save your level — browser storage is unavailable.');
    }
    back();
  };

  return (
    <div className="mx-auto max-w-xl">
      {/* While the questions are on screen, the player's own close is the one way out, back to here. */}
      {checking ? (
        <h1 className="sr-only">Level check</h1>
      ) : (
        <>
          <BackLink fallback="/settings#level" label="Settings" onBack={back} />
          <PageHeader eyebrow="Your level" title="Level check" />
        </>
      )}
      <PlacementCheck
        eyebrow="About a minute"
        fallback={current}
        familiarity={prefs.familiarity}
        onSkip={back}
        skipLabel="Keep my level"
        skipNote={`Lessons are on ${DIFFICULTY_LABELS[current].label} now. Keep it, and they carry on adjusting as you go.`}
        onDone={done}
        finishLabel="Save this level"
        onCheckingChange={setChecking}
      />
    </div>
  );
}
