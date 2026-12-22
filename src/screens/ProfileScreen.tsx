import { ChevronRight, Gem, Settings, ShieldCheck, Shirt } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { FullPage } from '../components/FullPage';
import { GoalCard } from '../components/profile/GoalCard';
import { OwnWords } from '../components/profile/OwnWords';
import { PracticeSummary } from '../components/profile/PracticeSummary';
import { ProfileHeader } from '../components/profile/ProfileHeader';
import { PROFILE_BUTTON_ID, PROFILE_CHARACTER_ID, PROFILE_SETTINGS_ID } from '../components/ProfileButton';
import { nextOutfit, outfitById, xpToUnlock } from '../domain/character';
import { followThroughSummary, latestPlan } from '../domain/followThrough';
import { reflectingSince } from '../domain/journal';
import { useCharacter } from '../hooks/useCharacter';
import { PLAN_LABELS } from '../domain/entitlement';
import { useHabit } from '../hooks/useHabit';
import { usePremium } from '../hooks/usePremium';
import { isKnownProverb } from '../hooks/useReview';
import { useBookmarks, useJournalEntries, usePreferences } from '../hooks/useStores';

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
  const entries = useJournalEntries();
  const saved = useBookmarks().list.filter((b) => isKnownProverb(b.proverbId)).length;
  const { dailyGoal, focusTopics } = usePreferences();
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
      <ProfileHeader
        look={character.look}
        title="Your profile"
        since={reflectingSince(entries, habit.today)}
        today={habit.today}
        focusTopics={focusTopics}
      />

      {isNew && (
        <p className="mt-3 max-w-prose text-ui leading-relaxed text-muted" data-profile-new>
          Your practice shows here as you go: a reflection, an exercise or a scenario all count. It stays on this device.
        </p>
      )}

      <div className="mt-6 space-y-section md:mt-8">
        <OwnWords plan={latestPlan(entries, habit.today)} reflections={followThroughSummary(entries).reflections} saved={saved} today={habit.today} />

        <div className="space-y-stack">
          <GoalCard goal={goal} dailyGoal={dailyGoal} />
          <PracticeSummary habit={habit} />
        </div>

        <nav aria-label="More" className="card divide-y divide-line overflow-hidden">
          <Row
            id={PROFILE_CHARACTER_ID}
            to="/profile/character"
            icon={<Shirt size={20} aria-hidden />}
            title="Your character"
            badge={character.fresh.length > 0 && (character.fresh.length === 1 ? '1 new outfit' : `${character.fresh.length} new outfits`)}
            detail={`${outfitById(character.look.outfit).name}. ${upcoming ? `Next outfit in ${xpToUnlock(upcoming, habit.totalXp)} XP` : 'Every outfit unlocked'}`}
            testId="character"
          />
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

        <p className="flex gap-3 text-body-sm leading-relaxed text-muted">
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

function Row({ id, to, icon, title, badge, detail, testId }: { id?: string; to: string; icon: ReactNode; title: string; badge?: ReactNode; detail: string; testId: string }) {
  return (
    <Link id={id} to={to} className="group flex min-h-16 items-center gap-3 px-card py-3.5 transition-colors duration-200 ease-calm hover:bg-sage-wash/60" data-profile-row={testId}>
      <IconBadge>{icon}</IconBadge>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-ink">{title}</span>
          {badge && (
            <span className="rounded-full bg-sage-deep px-2 py-0.5 text-micro font-semibold text-cream" data-profile-badge>
              {badge}
            </span>
          )}
        </span>
        <span className="mt-0.5 block text-body-sm text-muted">{detail}</span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-faint transition-transform duration-200 ease-calm group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
