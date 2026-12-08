import { xpForLesson } from '../../domain/habit';
import { useHabit } from '../../hooks/useHabit';
import { useLearning } from '../../hooks/useStores';
import { GoalRing } from '../GoalRing';

/**
 * The finish screen's reward: XP this lesson (or review) earned, and where
 * that leaves today's goal. Calm on purpose: a quiet line with the same ring
 * as the header, no counting-up or confetti. XP comes from the recorded
 * attempts, so it is exactly what the header ring counted.
 */
export function LessonReward({ lessonId, noun = 'lesson' }: { lessonId: string; noun?: 'lesson' | 'review' }) {
  const { attempts } = useLearning();
  const { goal } = useHabit();
  const earned = xpForLesson(lessonId, attempts);
  if (earned === 0) return null;
  return (
    <div className="mx-auto flex max-w-md items-center gap-3.5 rounded-2xl border border-line px-4 py-3.5 text-left">
      <GoalRing fraction={goal.fraction} met={goal.met} size={40} stroke={4} />
      <p className="min-w-0 text-sm leading-relaxed">
        <span className="block font-semibold text-ink">
          {earned} XP from this {noun}
        </span>
        <span className="block text-muted">
          {goal.met ? `Daily goal reached: ${goal.xp} XP today.` : `${goal.xp} of ${goal.target} XP today, ${goal.remaining} to your daily goal.`}
        </span>
      </p>
    </div>
  );
}
