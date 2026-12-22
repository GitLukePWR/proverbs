import { ChevronDown, ChevronRight, Gem, Settings, ShieldCheck, Target } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { FullPage } from '../components/FullPage';
import { GoalRing } from '../components/GoalRing';
import { Character } from '../components/character/Character';
import { PracticeSummary } from '../components/profile/PracticeSummary';
import { PROFILE_BUTTON_ID, PROFILE_CHARACTER_ID, PROFILE_SETTINGS_ID } from '../components/ProfileButton';
import { nextOutfit, outfitById, xpToUnlock } from '../domain/character';
import { useCharacter } from '../hooks/useCharacter';
import { DAILY_GOAL_LABELS, XP } from '../domain/habit';
import { PLAN_LABELS } from '../domain/entitlement';
import { useHabit } from '../hooks/useHabit';
import { usePremium } from '../hooks/usePremium';
import { usePreferences } from '../hooks/useStores';

/**
 * Profile, a full page about the person rather than the figures: who they
 * are here, their own words, what is close, then today's goal and one row on
 * to Progress, which holds the figures. Everything is worked out on this
 * device; a new user sees the same page with warm first-step wording, parts
 * with nothing to say stay away, and nothing is ever "lost".
 */
export function ProfileScreen() {
  const habit = useHabit();
  const { goal, streak } = habit;
  const { dailyGoal } = usePreferences();
  const { premium, demo, entitlement } = usePremium();
  const isNew = habit.totalXp === 0 && streak.streak === 0;
  const character = useCharacter();
  const upcoming = nextOutfit(character.level);

  return (
    <FullPage
      fallback="/"
      returnFocus={PROFILE_BUTTON_ID}
      action={
        <Link
          id={PROFILE_SETTINGS_ID}
          to="/settings"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full pl-3.5 pr-2.5 text-body-sm font-medium text-forest transition-colors duration-200 ease-calm hover:bg-sage-wash"
        >
          Settings <Settings size={20} strokeWidth={1.9} aria-hidden />
        </Link>
      }
    >
      <header className="flex items-center gap-4 md:gap-5">
        <GoalRing fraction={goal.fraction} met={goal.met} size={72} stroke={4}>
          <Character look={character.look} size={56} className="absolute" />
        </GoalRing>
        <div className="min-w-0">
          <h1 className="font-serif text-display leading-tight tracking-[-0.015em] text-forest md:text-display-lg">Your profile</h1>
        </div>
      </header>

      {isNew && (
        <p className="mt-5 max-w-prose text-ui leading-relaxed text-muted" data-profile-new>
          Your practice shows here as you go: a reflection, an exercise or a scenario all count. It stays on this device.
        </p>
      )}

      <div className="mt-7 space-y-stack md:mt-8">
        <section aria-labelledby="profile-today" className="card p-card">
          <h2 id="profile-today" className="eyebrow">
            Today
          </h2>
          <div className="mt-3 flex items-center gap-4">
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
              <p className="font-serif text-title text-forest">
                {goal.xp} of {goal.target} XP today
              </p>
              <p className="text-body-sm text-muted">{goal.met ? 'Daily goal reached. Well done.' : `${goal.remaining} XP to your daily goal.`}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-4">
            <p className="flex items-center gap-2 text-body-sm text-muted">
              <Target size={16} className="shrink-0 text-sage-deep" aria-hidden />
              Your goal: {DAILY_GOAL_LABELS[dailyGoal].label}, {goal.target} XP a day
            </p>
            <Link to="/settings#daily-goal" className="btn-quiet">
              Change daily goal
            </Link>
          </div>
          <details className="group mt-4 border-t border-line pt-1" data-profile-xp>
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-body-sm font-medium text-forest [&::-webkit-details-marker]:hidden">
              <ChevronDown size={16} aria-hidden className="transition-transform duration-200 ease-calm group-open:rotate-180" />
              How XP works
            </summary>
            <p className="pb-1 pt-1 text-body-sm leading-relaxed text-muted">
              XP comes only from practice: {XP.reflectionAnswer} for each reflection question you answer, {XP.exercise} for each exercise ({XP.exerciseMissed} if missed)
              and {XP.scenario} for a Wisdom in Action scenario. Never from speed.
            </p>
          </details>
        </section>

        <PracticeSummary habit={habit} />

        <Link
          id={PROFILE_CHARACTER_ID}
          to="/profile/character"
          className="card group flex items-center gap-4 px-card py-4 transition-colors duration-200 ease-calm hover:bg-sage-wash/60"
          data-profile-character
        >
          <Character look={character.look} size={64} className="shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-semibold text-ink">Your character</span>
              {character.fresh.length > 0 && (
                <span className="rounded-full bg-sage-deep px-2 py-0.5 text-micro font-semibold text-cream" data-profile-new-outfits>
                  {character.fresh.length === 1 ? '1 new outfit' : `${character.fresh.length} new outfits`}
                </span>
              )}
            </span>
            <span className="mt-0.5 block text-body-sm text-ink">{outfitById(character.look.outfit).name}</span>
            <span className="block text-body-sm text-muted">
              {upcoming ? `Next outfit in ${xpToUnlock(upcoming, habit.totalXp)} XP, at level ${upcoming.level}` : 'Every outfit unlocked'}
            </span>
          </span>
          <ChevronRight size={20} className="shrink-0 text-faint transition-transform duration-200 ease-calm group-hover:translate-x-0.5" aria-hidden />
        </Link>

        <nav aria-label="More" className="card divide-y divide-line overflow-hidden">
          <Row
            to={premium ? '/settings#premium' : '/premium'}
            icon={<Gem size={20} aria-hidden />}
            title={premium ? 'Wize Premium' : 'Free plan'}
            detail={
              premium
                ? `${entitlement.plan ? `${PLAN_LABELS[entitlement.plan]} plan` : 'Premium'}${demo ? ', a demo on this device' : ''}. Manage in Settings`
                : 'See what Premium adds'
            }
            testId="premium"
          />
        </nav>

        <p className="flex gap-3 pt-2 text-body-sm leading-relaxed text-muted">
          <ShieldCheck size={20} className="mt-0.5 shrink-0 text-sage-deep" aria-hidden />
          Everything here is worked out on this device. Wize has no account, no server and no analytics, and your reflections never leave it.
        </p>
      </div>
    </FullPage>
  );
}

function IconBadge({ children }: { children: ReactNode }) {
  return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-wash text-forest">{children}</span>;
}

function Row({ to, icon, title, detail, testId }: { to: string; icon: ReactNode; title: string; detail: string; testId?: string }) {
  return (
    <Link to={to} className="group flex min-h-16 items-center gap-3 px-card py-3.5 transition-colors duration-200 ease-calm hover:bg-sage-wash/60" data-profile-row={testId}>
      <IconBadge>{icon}</IconBadge>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">{title}</span>
        <span className="block text-body-sm text-muted">{detail}</span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-faint transition-transform duration-200 ease-calm group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
