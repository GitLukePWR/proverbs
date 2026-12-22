import { type FocusEvent, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { services } from '../app/services';
import { JOURNEYS } from '../content/journeys';
import { lessonSizeFromId } from '../content/lessons';
import { getScenario, SCENARIO_THEMES } from '../content/scenarioLibrary';
import { STUDIES } from '../content/studies';
import { TOPICS } from '../content/topics';
import { achievementFacts, type AchievementStatus, achievementToast, alreadyReachedToast, evaluateAchievements, unseenAchievements } from '../domain/achievements';
import { combinedDailyXp, type DailyXp, practiceDaysOf, withPractice } from '../domain/habit';
import { ACHIEVEMENT_CATALOGUE } from '../domain/progression';
import type { DateKey } from '../domain/types';
import { useHabit, useXpSources } from './useHabit';
import { isKnownProverb } from './useReview';
import { useJournalEntries, useLearning, useRepository, useReviewState, useScenarioProgress } from './useStores';
import { useToday } from './useToday';

const TOPIC_IDS = TOPICS.map((t) => t.id);
const studyTopics = new Map(STUDIES.map((s) => [s.id, s.topics]));
export const topicsOfProverb = (proverbId: string) => studyTopics.get(proverbId);
const scenarioTopics = (scenarioId: string) => getScenario(scenarioId)?.topics;

/**
 * Each day's XP, exactly as the header ring counts it (the stored ledger
 * brought up to date with what is stored now), and the days a streak
 * freeze covered.
 */
export function useDailyXp(): { daily: DailyXp; covered: ReadonlySet<DateKey>; reflectionDays: DateKey[]; exerciseDays: DateKey[] } {
  const sources = useXpSources();
  const record = useRepository(services.habit.repository);
  const { frozenDays } = useHabit();
  const days = useMemo(() => {
    const current = withPractice(record, sources);
    return { daily: combinedDailyXp(current), reflectionDays: practiceDaysOf(current.reflectionXp), exerciseDays: practiceDaysOf(current.dailyXp) };
  }, [record, sources]);
  return { ...days, covered: frozenDays };
}

/** Every achievement, reached or not, kept current as the user practises. */
export function useAchievements(): { statuses: AchievementStatus[]; started: boolean; /** Wize has gained achievements this device hasn't taken in yet. */ behind: boolean; today: DateKey } {
  const learning = useLearning();
  const journal = useJournalEntries();
  const scenarios = useScenarioProgress();
  const review = useReviewState();
  const habit = useRepository(services.habit.repository);
  const log = useRepository(services.achievements.repository);
  const { daily, covered, reflectionDays, exerciseDays } = useDailyXp();
  const today = useToday();

  const facts = useMemo(
    () =>
      achievementFacts({
        attempts: learning.attempts,
        mastery: learning.mastery,
        journal,
        entryXp: habit.entryXp,
        scenarioProgress: Object.values(scenarios),
        practiceDays: practiceDaysOf(daily),
        coveredDays: [...covered],
        reflectionDays,
        exerciseDays,
        reviewSession: review.session,
        journeys: JOURNEYS,
        scenarioTopics,
        scenarioThemes: SCENARIO_THEMES,
        proverbTopics: topicsOfProverb,
        topics: TOPIC_IDS,
        lessonSize: lessonSizeFromId,
        isKnown: isKnownProverb,
        today,
      }),
    [learning, journal, habit.entryXp, scenarios, daily, covered, reflectionDays, exerciseDays, review.session, today],
  );
  const statuses = useMemo(() => evaluateAchievements(facts, log.seen, log.undated), [facts, log.seen, log.undated]);
  return { statuses, started: log.started, behind: log.started && log.catalogue < ACHIEVEMENT_CATALOGUE, today };
}

/* ------------------------------------------------------------------ */
/* Celebrating once                                                    */
/* ------------------------------------------------------------------ */

/*
 * While a lesson or review is being answered, celebrations wait, so a toast
 * never covers an exercise or its feedback. The finish screen then shows
 * what was reached itself (AchievementMoment), and anything else waits
 * until the player is closed. The day's session does the same: Reflect
 * holds, Done shows them in its card, and leaving either for anywhere else
 * lets the toast through.
 */
let holds = 0;
const holdListeners = new Set<() => void>();
const holdStore = {
  subscribe(listener: () => void) {
    holdListeners.add(listener);
    return () => holdListeners.delete(listener);
  },
  get: () => holds,
};
function changeHolds(delta: number) {
  holds = Math.max(0, holds + delta);
  holdListeners.forEach((l) => l());
}

/** Hold celebrations while `active` (a lesson or review under way, or a finish screen showing them itself). */
export function useCelebrationHold(active = true) {
  useLayoutEffect(() => {
    if (!active) return;
    changeHolds(1);
    return () => changeHolds(-1);
  }, [active]);
}

/**
 * Hold celebrations while focus is inside an element (the reflection editor
 * while someone is writing, Wisdom in Action while they choose), so a toast
 * never lands mid-sentence. Spread the returned handlers on the element; the
 * toast comes just after focus leaves it. The short wait is for a tap that
 * leads to Done, which shows what was reached in its own card: the press
 * takes focus away before the tap itself lands.
 */
const RELEASE_MS = 400;
export function useFocusCelebrationHold(): { onFocus: () => void; onBlur: (event: FocusEvent<HTMLElement>) => void } {
  const [focused, setFocused] = useState(false);
  const release = useRef(0);
  useCelebrationHold(focused);
  useEffect(() => () => window.clearTimeout(release.current), []);
  return {
    onFocus: () => {
      window.clearTimeout(release.current);
      setFocused(true);
    },
    onBlur: (event) => {
      if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
      window.clearTimeout(release.current);
      release.current = window.setTimeout(() => setFocused(false), RELEASE_MS);
    },
  };
}

/*
 * After a restore, achievements the restored data reaches are noted
 * quietly: the restore's own confirmation is the message that matters, and
 * a burst of "reached" toasts for old milestones would hide it.
 */
let quietToken = 0;
const quietListeners = new Set<() => void>();
export const quietStore = {
  subscribe(listener: () => void) {
    quietListeners.add(listener);
    return () => quietListeners.delete(listener);
  },
  get: () => quietToken,
};

/** Note whatever is newly reached by the next change (a restore) without a toast. Call alongside the change. */
export function noteAchievementsQuietly() {
  quietToken++;
  quietListeners.forEach((l) => l());
}

/**
 * Mounted once, in the app shell: when an achievement is newly reached,
 * note it (once across tabs) and show a calm toast with a way to see it.
 * The first look on a device notes what is already reached, quietly; when
 * Wize gains achievements, those already reached get one message between them.
 */
export function useAchievementCelebration(show: (message: string, onSee: () => void) => void, onSee: () => void) {
  const { statuses, started, behind, today } = useAchievements();
  const held = useSyncExternalStore(holdStore.subscribe, holdStore.get, holdStore.get);
  const quiet = useSyncExternalStore(quietStore.subscribe, quietStore.get, quietStore.get);
  const quietDone = useRef(quiet);
  const unseen = useMemo(() => unseenAchievements(statuses), [statuses]);

  useEffect(() => {
    if (quiet !== quietDone.current) {
      quietDone.current = quiet;
      const reached = statuses.filter((a) => a.earned).map((a) => a.id);
      if (!started) services.achievements.start(reached, today);
      else if (behind) services.achievements.catchUp(reached, today);
      else services.achievements.claim(reached, today);
      return;
    }
    if (!started) {
      services.achievements.start(
        statuses.filter((a) => a.earned).map((a) => a.id),
        today,
      );
      return;
    }
    if (held > 0 || holdStore.get() > 0) return;
    if (behind) {
      const already = services.achievements.catchUp(
        unseen.map((a) => a.id),
        today,
      );
      if (already.length > 0) show(alreadyReachedToast(already.length), onSee);
      return;
    }
    if (unseen.length === 0) return;
    const claimed = services.achievements.claim(
      unseen.map((a) => a.id),
      today,
    );
    if (claimed.length === 0) return;
    show(achievementToast(unseen.filter((a) => claimed.includes(a.id))), onSee);
  }, [started, behind, held, quiet, unseen, statuses, today, show, onSee]);
}

/**
 * Whether Done should play the day's one celebration: today, just completed.
 * `arrived` is true when the session moved on to Done (or came to it from the
 * one-page view), rather than opening there on a later visit. Decided once, when the day is first complete on
 * screen, and noted on the device, so no return to Done plays it again.
 */
export function useDayCelebration(day: DateKey, isToday: boolean, complete: boolean, arrived: boolean): boolean {
  // Opened unfinished, a day completed while Done is on screen (its last words just saved) counts too.
  const [openedComplete] = useState(complete);
  const [celebrate, setCelebrate] = useState<boolean | null>(null);
  if (complete && celebrate === null) {
    setCelebrate(isToday && (arrived || !openedComplete) && services.achievements.repository.getSnapshot().dayDoneOn !== day);
  }
  useEffect(() => {
    if (complete && isToday) services.achievements.markDayDone(day);
  }, [complete, isToday, day]);
  return celebrate === true;
}

/**
 * For a finish screen: the achievements reached and not yet celebrated when
 * it first appears, noted as seen so the toast doesn't repeat them. Holds
 * other celebrations while it is on screen.
 */
export function useClaimAchievements(): AchievementStatus[] {
  useCelebrationHold(true);
  const { statuses, started, behind, today } = useAchievements();
  // Never those Wize has only just gained: they have their own message.
  const claimable = useMemo(() => (started && !behind ? unseenAchievements(statuses) : []), [started, behind, statuses]);
  const ids = claimable.map((a) => a.id).join(',');
  // Remember what this screen showed: claiming them makes them "seen", which must not hide them here.
  const [shown, setShown] = useState<AchievementStatus[]>([]);
  const missing = claimable.filter((a) => !shown.some((s) => s.id === a.id));
  if (missing.length) setShown([...shown, ...missing]);
  useEffect(() => {
    if (!ids) return;
    services.achievements.claim(ids.split(',') as AchievementStatus['id'][], today);
  }, [ids, today]);
  return missing.length ? [...shown, ...missing] : shown;
}
