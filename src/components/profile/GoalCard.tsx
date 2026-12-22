import { ChevronDown } from 'lucide-react';
import { Link } from 'react-router';
import { DAILY_GOAL_LABELS, type GoalProgress } from '../../domain/habit';
import { REFLECTION_XP_PER_DAY, XP } from '../../domain/progression';
import type { DailyGoal } from '../../domain/types';
import { GoalRing } from '../GoalRing';

/** Today's goal and how to change it. How XP is earned waits behind "How XP works". */
export function GoalCard({ goal, dailyGoal }: { goal: GoalProgress; dailyGoal: DailyGoal }) {
  return (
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
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 border-t border-line pt-1.5">
        <p className="text-body-sm text-muted">
          Your goal: {DAILY_GOAL_LABELS[dailyGoal].label}, {goal.target} XP a day
        </p>
        <Link to="/settings#daily-goal" aria-label="Change daily goal" className="inline-flex min-h-11 items-center text-body-sm font-medium text-forest underline decoration-1 underline-offset-4">
          Change
        </Link>
      </div>
      <details className="group -mb-3 mt-1.5 border-t border-line pt-1" data-profile-xp>
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-body-sm font-medium text-forest [&::-webkit-details-marker]:hidden">
          <ChevronDown size={16} aria-hidden className="transition-transform duration-200 ease-calm group-open:rotate-180" />
          How XP works
        </summary>
        <p className="pb-3 pt-1 text-body-sm leading-relaxed text-muted">
          XP comes only from practice: {XP.reflectionAnswer} for each reflection question you answer, {XP.exercise} for each exercise ({XP.exerciseMissed} if missed)
          and {XP.scenario} for a Wisdom in Action scenario. Reflections earn up to {REFLECTION_XP_PER_DAY} a day. Never from speed.
        </p>
      </details>
    </section>
  );
}
