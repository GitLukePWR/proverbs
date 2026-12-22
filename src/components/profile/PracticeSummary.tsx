import { BarChart3, ChevronRight, Milestone, Snowflake, Sprout } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { HabitSummary } from '../../domain/habit';

/**
 * The streak, streak freezes and level in one row that opens Progress, where
 * the figures and what they mean live. Only what is there is shown: with no
 * streak or freeze, the line underneath says how one starts.
 */
export function PracticeSummary({ habit }: { habit: HabitSummary }) {
  const { streak, level } = habit;
  return (
    <Link
      to="/progress"
      className="card group block p-card transition-colors duration-200 ease-calm hover:bg-sage-wash/60"
      data-profile-row="progress"
    >
      <span className="flex items-center gap-3">
        <BarChart3 size={20} className="shrink-0 text-sage-deep" aria-hidden />
        <span className="min-w-0 flex-1 font-semibold text-ink">Your progress</span>
        <ChevronRight size={20} className="shrink-0 text-faint transition-transform duration-200 ease-calm group-hover:translate-x-0.5" aria-hidden />
      </span>
      <span className="mt-4 flex flex-wrap gap-x-7 gap-y-4 md:gap-x-12">
        {streak.streak > 0 && (
          <Figure name="streak" icon={<Sprout size={16} aria-hidden />} value={streak.streak} label={streak.streak === 1 ? 'day in a row' : 'days in a row'} />
        )}
        {streak.freezesHeld > 0 && (
          <Figure name="freezes" icon={<Snowflake size={16} aria-hidden />} value={streak.freezesHeld} label={streak.freezesHeld === 1 ? 'streak freeze' : 'streak freezes'} />
        )}
        <Figure name="level" icon={<Milestone size={16} aria-hidden />} value={`Level ${level.level}`} label={level.name} />
      </span>
      <span className="mt-4 block text-body-sm text-muted" data-profile-streak-line>
        {streak.streak === 0 ? 'Any practice starts a streak.' : streak.practisedToday ? 'Today counts already.' : 'Any practice today adds a day.'}
      </span>
    </Link>
  );
}

function Figure({ name, icon, value, label }: { name: string; icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <span className="block min-w-0" data-profile-figure={name}>
      <span className="flex items-center gap-1.5 whitespace-nowrap font-serif text-title leading-none tabular-nums text-forest">
        <span className="text-sage-deep">{icon}</span>
        {value}
      </span>{' '}
      <span className="mt-1.5 block text-caption leading-snug text-muted">{label}</span>
    </span>
  );
}
