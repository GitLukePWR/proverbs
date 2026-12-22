import { Award, BarChart3, BookOpen, Footprints, Milestone, PenLine, Snowflake, Sprout, Star } from 'lucide-react';
import { useId, useMemo, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { EmptyArt } from '../components/EmptyArt';
import { FullPage } from '../components/FullPage';
import { SegmentedTabs } from '../components/SegmentedTabs';
import { AccuracyChart } from '../components/progress/AccuracyChart';
import { AchievementList } from '../components/progress/AchievementList';
import { LockedStats } from '../components/progress/LockedStats';
import { PracticeCalendar, WeekStrip } from '../components/progress/PracticeCalendar';
import { ReflectionThemes } from '../components/progress/ReflectionThemes';
import { TopicMasteryChart } from '../components/progress/TopicMasteryChart';
import { XpChart } from '../components/progress/XpChart';
import { STUDY_COUNT } from '../content/library';
import { STUDIES } from '../content/studies';
import { TOPICS } from '../content/topics';
import { groupAchievements, type AchievementStatus } from '../domain/achievements';
import { itemAtLevel } from '../domain/character';
import { followThroughSummary, type FollowThroughSummary } from '../domain/followThrough';
import { paywallPath } from '../domain/entitlement';
import { DAILY_GOAL_XP, formatXp, type HabitSummary, PRACTICE_DAYS_PER_FREEZE } from '../domain/habit';
import {
  accuracyByWeek,
  historyCalendar,
  masteryByTopic,
  progressAccess,
  progressSentence,
  proverbCounts,
  reflectionThemes,
  thisWeek,
  xpSeries,
} from '../domain/progress';
import { useHabit } from '../hooks/useHabit';
import { topicsOfProverb, useAchievements, useDailyXp } from '../hooks/useProgress';
import { usePremium } from '../hooks/usePremium';
import { isKnownProverb } from '../hooks/useReview';
import { useJournalEntries, useLearning, usePreferences } from '../hooks/useStores';

export const PROGRESS_TABS = ['overview', 'achievements'] as const;
export type ProgressTab = (typeof PROGRESS_TABS)[number];
export const parseProgressTab = (value: string | null): ProgressTab => (value === 'achievements' ? 'achievements' : 'overview');

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const TOPIC_IDS = TOPICS.map((t) => t.id);

/**
 * Progress: what your practice adds up to. The summary and every
 * achievement are free; the detailed stats are premium (`progressAccess`).
 * Everything is worked out from what is already stored on this device.
 */
export function ProgressScreen({ premium: premiumOverride }: { premium?: boolean } = {}) {
  const entitled = usePremium().canUse('detailedStats');
  // `premium` overrides the entitlement in tests.
  const premium = premiumOverride ?? entitled;
  const [params, setParams] = useSearchParams();
  const tab = parseProgressTab(params.get('tab'));
  const { statuses } = useAchievements();
  const reached = statuses.filter((a) => a.earned).length;

  const choose = (next: ProgressTab) =>
    setParams(
      (prev) => {
        const p = new URLSearchParams(prev);
        if (next === 'overview') p.delete('tab');
        else p.set('tab', next);
        return p;
      },
      { replace: true },
    );

  return (
    // A full page, reached from Profile (or an achievement's "See it"). Opened directly, Back goes to Profile.
    <FullPage fallback="/profile" wide>
      <header className="mb-6 md:mb-8">
        <p className="eyebrow mb-2">Progress</p>
        <h1 className="font-serif text-display leading-tight tracking-[-0.015em] text-forest md:text-display-lg">Your progress</h1>
        <Lead />
      </header>

      <div className="mb-6 max-w-sm">
        <SegmentedTabs
          label="Progress"
          idPrefix="progress"
          value={tab}
          onChange={choose}
          items={[
            { id: 'overview', label: 'Overview', icon: <BarChart3 size={16} aria-hidden /> },
            { id: 'achievements', label: 'Achievements', icon: <Award size={16} aria-hidden />, badge: reached },
          ]}
        />
      </div>

      <div role="tabpanel" id={`progress-panel-${tab}`} aria-labelledby={`progress-tab-${tab}`} tabIndex={-1} className="outline-none">
        {tab === 'overview' ? <Overview statuses={statuses} premium={premium} onAchievements={() => choose('achievements')} /> : <Achievements statuses={statuses} />}
      </div>
    </FullPage>
  );
}

/** What it all adds up to in one sentence, or what the page is for before there is anything to add up. */
function Lead() {
  const { streak } = useHabit();
  const { mastery } = useLearning();
  const journal = useJournalEntries();
  const sentence = useMemo(
    () => progressSentence({ streak: streak.streak, reflections: followThroughSummary(journal).reflections, practised: proverbCounts(mastery, isKnownProverb).practised }),
    [streak.streak, journal, mastery],
  );
  if (!sentence)
    return (
      <p className="mt-2 max-w-prose text-ui leading-relaxed text-muted">
        What your practice adds up to. It’s yours alone: worked out on this device, and never compared with anyone.
      </p>
    );
  return (
    <>
      <p data-progress-lead className="mt-2 max-w-prose font-serif text-title leading-snug text-ink text-balance">
        {sentence}
      </p>
      <p className="mt-1.5 max-w-prose text-body-sm leading-relaxed text-muted">Yours alone, worked out on this device.</p>
    </>
  );
}

function Overview({ statuses, premium, onAchievements }: { statuses: readonly AchievementStatus[]; premium: boolean; onAchievements: () => void }) {
  const habit = useHabit();
  const learning = useLearning();
  const journal = useJournalEntries();
  const { dailyGoal } = usePreferences();
  const { daily, covered } = useDailyXp();
  const access = progressAccess(premium);
  const today = habit.today;

  const counts = useMemo(() => proverbCounts(learning.mastery, isKnownProverb), [learning.mastery]);
  const week = useMemo(() => thisWeek(daily, covered, today), [daily, covered, today]);
  const writing = useMemo(() => followThroughSummary(journal), [journal]);
  const isNew = habit.totalXp === 0 && counts.practised === 0;
  const { reached } = useMemo(() => groupAchievements(statuses), [statuses]);

  return (
    <div className="space-y-section">
      {isNew ? (
        <FirstSteps />
      ) : (
        <Summary habit={habit} practised={counts.practised} mastered={counts.mastered} week={week} writing={writing} />
      )}

      <AchievementsTeaser reached={reached.length} total={statuses.length} latest={reached[0]} onOpen={onAchievements} />

      <section aria-labelledby="detailed-stats" className="space-y-4">
        <h2 id="detailed-stats" className="font-serif text-title-lg text-forest">
          Over time
        </h2>
        {access.detailedStats ? (
          <DetailedStats daily={daily} covered={covered} today={today} goal={DAILY_GOAL_XP[dailyGoal]} journal={journal} mastery={learning.mastery} attempts={learning.attempts} />
        ) : (
          <LockedStats />
        )}
      </section>
    </div>
  );
}

/** A brand-new user: warm, and one clear first step. */
function FirstSteps() {
  return (
    <section aria-labelledby="first-steps" className="card flex flex-col items-center px-card py-10 text-center">
      <EmptyArt art="sprout" />
      <h2 id="first-steps" className="mt-4 font-serif text-title-lg text-forest">
        Your progress starts here
      </h2>
      <p className="mt-2 max-w-sm text-ui leading-relaxed text-muted">
        Finish today’s lesson or write a reflection, and this page begins to fill in: your level, the days you practise and the proverbs you come to
        know. Nothing here is ever taken away.
      </p>
      <Link to="/" className="btn-primary mt-6">
        <BookOpen size={16} aria-hidden /> Go to today’s proverb
      </Link>
    </section>
  );
}

function Summary({
  habit,
  practised,
  mastered,
  week,
  writing,
}: {
  habit: HabitSummary;
  practised: number;
  mastered: number;
  week: ReturnType<typeof thisWeek>;
  writing: FollowThroughSummary;
}) {
  const { level, streak } = habit;
  const daysThisWeek = week.filter((d) => d.state === 'practised').length;
  const unlocks = itemAtLevel(level.level + 1);
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="grid grid-cols-1 gap-stack lg:grid-cols-2">
      <h2 id={headingId} className="sr-only">
        Summary
      </h2>
      <div className="card p-card">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-wash text-forest">
            <Milestone size={20} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-body-sm text-muted">Level {level.level}</p>
            <p className="font-serif text-display-sm leading-tight text-forest">{level.name}</p>
          </div>
          <p className="text-right">
            <span className="block font-serif text-display-sm leading-tight tabular-nums text-forest">{formatXp(habit.totalXp)}</span>
            <span className="block text-body-sm text-muted">XP in all</span>
          </p>
        </div>
        <div
          role="progressbar"
          aria-label={`Progress to ${level.nextName === level.name ? `level ${level.level + 1}` : level.nextName}`}
          aria-valuemin={0}
          aria-valuemax={level.next - level.from}
          aria-valuenow={habit.levelXp - level.from}
          aria-valuetext={`${formatXp(level.toNext)} XP to go`}
          className="mt-4 h-2 overflow-hidden rounded-full bg-sage-wash"
        >
          <span className="block h-full rounded-full bg-sage-deep transition-[width] duration-500 ease-calm" style={{ width: `${Math.round(level.fraction * 100)}%` }} />
        </div>
        <p className="mt-2 text-body-sm text-muted">
          {formatXp(level.toNext)} XP to {level.nextName === level.name ? `level ${level.level + 1}` : level.nextName}
          {unlocks && `, which unlocks the ${unlocks.name}`}
        </p>
      </div>

      <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9.5rem),1fr))] gap-stack lg:col-span-2 lg:row-start-2">
        <Tile icon={<Sprout size={16} aria-hidden />} label={streak.streak === 1 ? 'Day in a row' : 'Days in a row'} value={streak.streak} />
        <Tile icon={<Snowflake size={16} aria-hidden />} label="Streak freezes held" value={streak.freezesHeld} of={habit.maxFreezes} />
        <Tile icon={<BookOpen size={16} aria-hidden />} label="Proverbs practised" value={practised} of={STUDY_COUNT} />
        <Tile icon={<Star size={16} aria-hidden />} label="Proverbs mastered" value={mastered} />
        {/* Reflection is half the practice: it counts here as lessons do. */}
        <Tile icon={<PenLine size={16} aria-hidden />} label={writing.reflections === 1 ? 'Reflection written' : 'Reflections written'} value={writing.reflections} />
        <Tile icon={<Footprints size={16} aria-hidden />} label={writing.tried === 1 ? 'Plan you tried' : 'Plans you tried'} value={writing.tried} />
      </dl>

      <FreezeNote nextIn={streak.nextFreezeIn} max={habit.maxFreezes} />

      <div className="card p-card">
        <h3 className="font-serif text-title text-forest">This week</h3>
        <p className="mt-1 text-body-sm text-muted">
          {daysThisWeek === 0
            ? streak.practisedToday
              ? 'Today counts already.'
              : 'A new week. Any practice today counts.'
            : `You’ve practised on ${plural(daysThisWeek, 'day', 'days')} this week.`}
        </p>
        <div className="mt-4 max-w-sm">
          <WeekStrip days={week} />
        </div>
      </div>
    </section>
  );
}

/** What a streak freeze is and when the next one comes, under the figures that count them. */
function FreezeNote({ nextIn, max }: { nextIn: number | null; max: number }) {
  const { canUse } = usePremium();
  return (
    <div className="flex flex-wrap items-center gap-x-4 text-body-sm leading-relaxed text-muted lg:col-span-2 lg:row-start-3" data-freeze-note>
      <p>
        {nextIn === null
          ? `A streak freeze covers a missed day for you. You can hold ${max} at a time.`
          : `Every ${PRACTICE_DAYS_PER_FREEZE} days of practice earn a streak freeze, which covers a missed day for you: ${plural(nextIn, 'day', 'days')} to go.`}
      </p>
      {nextIn === null && !canUse('extraFreezes') && (
        <Link to={paywallPath('extraFreezes')} className="inline-flex min-h-11 items-center font-medium text-forest underline decoration-1 underline-offset-4">
          Hold up to 3 with Premium
        </Link>
      )}
    </div>
  );
}

function Tile({ icon, label, value, of }: { icon: ReactNode; label: string; value: number; of?: number }) {
  return (
    <div className="card flex flex-col-reverse p-card">
      <dt className="mt-1 text-caption leading-snug text-muted">{label}</dt>
      <dd className="flex items-center gap-2 font-serif text-display-sm leading-none tabular-nums text-forest">
        <span className="text-sage-deep">{icon}</span>
        {value}
        {of !== undefined && <span className="font-sans text-body-sm text-muted">of {of}</span>}
      </dd>
    </div>
  );
}

function AchievementsTeaser({ reached, total, latest, onOpen }: { reached: number; total: number; latest?: AchievementStatus; onOpen: () => void }) {
  return (
    <section aria-labelledby="achievements-teaser" className="card flex flex-col gap-4 p-card sm:flex-row sm:items-center">
      <span
        aria-hidden
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        style={reached ? { backgroundColor: 'var(--color-chart-strong)', color: 'var(--color-paper)' } : undefined}
      >
        <Award size={20} className={reached ? '' : 'text-sage-deep'} />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="achievements-teaser" className="font-serif text-title text-forest">
          Achievements
        </h2>
        <p className="text-body-sm text-muted">
          {reached === 0
            ? `${total} milestones of real practice to reach, at your own pace.`
            : `${reached} of ${total} reached${latest ? `, most recently “${latest.title.replaceAll(' ', '\u00a0')}”` : ''}.`}
        </p>
      </div>
      <button type="button" className="btn-quiet shrink-0" onClick={onOpen}>
        See achievements
      </button>
    </section>
  );
}

function DetailedStats({
  daily,
  covered,
  today,
  goal,
  journal,
  mastery,
  attempts,
}: {
  daily: ReturnType<typeof useDailyXp>['daily'];
  covered: ReadonlySet<string>;
  today: string;
  goal: number;
  journal: ReturnType<typeof useJournalEntries>;
  mastery: ReturnType<typeof useLearning>['mastery'];
  attempts: ReturnType<typeof useLearning>['attempts'];
}) {
  const series = useMemo(() => xpSeries(daily, today, 30), [daily, today]);
  const topics = useMemo(() => masteryByTopic(mastery, STUDIES, TOPIC_IDS), [mastery]);
  const accuracy = useMemo(() => accuracyByWeek(attempts, today, 6), [attempts, today]);
  const calendar = useMemo(() => historyCalendar(daily, covered, today, 12), [daily, covered, today]);
  const themes = useMemo(() => reflectionThemes(journal, topicsOfProverb, TOPIC_IDS), [journal]);
  return (
    <div className="grid grid-cols-1 items-start gap-stack lg:grid-cols-2 lg:[&>:first-child]:col-span-2">
      <XpChart series={series} goal={goal} />
      <PracticeCalendar weeks={calendar} />
      <TopicMasteryChart rows={topics} />
      <AccuracyChart weeks={accuracy} />
      <ReflectionThemes themes={themes} />
    </div>
  );
}

function Achievements({ statuses }: { statuses: readonly AchievementStatus[] }) {
  const { streak } = useHabit();
  const reached = statuses.filter((a) => a.earned).length;
  return (
    <section aria-labelledby="achievements-heading">
      <h2 id="achievements-heading" className="font-serif text-title-lg text-forest">
        Achievements
      </h2>
      <p className="mt-1 max-w-prose text-body-sm leading-relaxed text-muted">
        {reached === 0
          ? 'Milestones of real practice. Your first one is a lesson or a reflection away.'
          : `${reached} of ${statuses.length} reached. Each marks real practice, and once reached it stays.`}
      </p>
      <div className="mt-5">
        <AchievementList statuses={statuses} run={streak.streak} />
      </div>
    </section>
  );
}
