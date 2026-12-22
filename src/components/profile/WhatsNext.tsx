import { Award, Route } from 'lucide-react';
import type { AchievementStatus } from '../../domain/achievements';
import type { Journey, JourneyProgress } from '../../domain/journeys';
import { ProfileRow } from './ProfileRow';

/** What is close: the next achievement and a journey under way. With neither, nothing. */
export function WhatsNext({ achievement, journey }: { achievement: AchievementStatus | null; journey: { journey: Journey; progress: JourneyProgress } | null }) {
  if (!achievement && !journey) return null;
  const step = journey && journey.progress.nextIndex !== null ? journey.journey.steps[journey.progress.nextIndex] : undefined;
  return (
    <section aria-labelledby="profile-next" data-profile-next>
      <h2 id="profile-next" className="eyebrow mb-3">
        What’s next
      </h2>
      <div className="card divide-y divide-line overflow-hidden">
        {journey && step && (
          <ProfileRow
            to={`/journey/${journey.journey.id}`}
            icon={<Route size={20} aria-hidden />}
            title={journey.journey.title}
            detail={`Next step: ${step.title}`}
            testId="journey"
          >
            <Progress done={journey.progress.doneCount} total={journey.journey.steps.length} label="steps" />
          </ProfileRow>
        )}
        {achievement && (
          <ProfileRow to="/progress?tab=achievements" icon={<Award size={20} aria-hidden />} title={achievement.title} detail={achievement.hint} testId="achievement">
            {achievement.progress && achievement.progress.current > 0 && <Progress done={achievement.progress.current} total={achievement.progress.target} />}
          </ProfileRow>
        )}
      </div>
    </section>
  );
}

/** "4 of 7" beside a thin bar. The words carry the meaning; the bar is decoration. */
function Progress({ done, total, label }: { done: number; total: number; label?: string }) {
  return (
    <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
      <span aria-hidden className="block h-1.5 min-w-8 max-w-48 flex-1 overflow-hidden rounded-full bg-sage-wash">
        <span className="block h-full rounded-full bg-sage-deep" style={{ width: `${(done / total) * 100}%` }} />
      </span>
      <span className="text-caption tabular-nums text-muted">
        {done} of {total}
        {label && ` ${label}`}
      </span>
    </span>
  );
}
