import { ArrowRight, CircleCheck, GraduationCap, Play } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { services } from '../../app/services';
import { getScenario } from '../../content/scenarioLibrary';
import { toDateKey } from '../../domain/dates';
import { xpForLesson } from '../../domain/habit';
import { attemptInput, type ExerciseAnswer, type ExerciseItem, type GradeResult, type Lesson } from '../../domain/exercises';
import { lessonAttemptId, lessonMinutes, lessonPhases, lessonProgress, lessonSummary, PHASE_LABELS } from '../../domain/lessonRun';
import { isOptionId, recordSelection, recordViewed } from '../../domain/scenarios';
import { playSound, type SoundName } from '../../platform/sound';
import { useLearning, usePreferences } from '../../hooks/useStores';
import { useToast } from '../Toast';
import { LessonPlayer } from './LessonPlayer';
import { LessonReward } from './LessonReward';
import { AchievementMoment } from '../progress/AchievementList';

interface Props {
  lesson: Lesson;
  /** The lesson's proverb reference, e.g. "Proverbs 15:1". */
  reference: string;
  /** Whether the lesson is open (kept in the URL, so a reload returns to it). */
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  /** Move on from the finished lesson (to Reflect). */
  onFinish: () => void;
  finishLabel: string;
  /** What to take into the day (Live It Today), shown with the lesson. */
  takeaway: ReactNode;
  /** More practice (Wisdom in Action, the review card), shown under the lesson card when it is closed. */
  extras?: ReactNode;
}

/**
 * Today's lesson inside the Practise step. Closed, it is a card that starts,
 * resumes or sums up the lesson; open, it is the lesson itself. Answers go
 * into the learning record as they are checked, so progress survives a
 * reload. A first scenario choice is also saved as Wisdom in Action
 * progress, so the scenario shows as explored everywhere else; an earlier
 * choice there is never replaced.
 */
export function DailyLesson({ lesson, reference, open, onOpen, onClose, onFinish, finishLabel, takeaway, extras }: Props) {
  const record = useLearning();
  const prefs = usePreferences();
  const toast = useToast();
  const headingId = useId();
  const progress = lessonProgress(lesson, record.attempts);

  const save = (item: ExerciseItem, answer: ExerciseAnswer, result: GradeResult) => {
    const now = new Date();
    try {
      services.learning.record({ ...attemptInput(item, result, lesson.id), id: lessonAttemptId(lesson.id, item.id) }, now);
    } catch {
      toast('Couldn’t save this answer — browser storage is unavailable. The lesson carries on.');
    }
    if (item.type === 'apply' && typeof answer === 'string') {
      const scenario = getScenario(item.scenarioId);
      const existing = services.scenarioProgress.repository.getSnapshot()[item.scenarioId];
      // A first choice is saved as Wisdom in Action progress. An earlier choice
      // is never replaced: the lesson's answer only joins the responses seen.
      const next =
        scenario && isOptionId(scenario, answer)
          ? !existing
            ? recordSelection(undefined, scenario, answer, now, toDateKey(now))
            : existing.viewedOptionIds.includes(answer)
              ? null
              : recordViewed(existing, answer, now)
          : null;
      if (next) {
        try {
          services.scenarioProgress.save(next);
        } catch {
          // Already reported above if storage is unavailable; the lesson is unaffected.
        }
      }
    }
  };

  const sound = (name: SoundName) => {
    if (prefs.sounds) playSound(name);
  };

  if (open) {
    return (
      <LessonPlayer
        key={lesson.id}
        lesson={lesson}
        attempts={record.attempts}
        onRecord={save}
        onClose={onClose}
        onFinish={onFinish}
        finishLabel={finishLabel}
        onSound={sound}
        takeaway={takeaway}
        reward={
          <>
            <LessonReward lessonId={lesson.id} />
            <AchievementMoment />
          </>
        }
      />
    );
  }

  const summary = lessonSummary(progress);
  const xp = xpForLesson(lesson.id, record.attempts);
  const phases = lessonPhases(lesson);

  return (
    <>
      <section aria-labelledby={headingId} className="card overflow-hidden">
        <div className="px-5 pb-5 pt-6 md:px-7 md:pb-6 md:pt-7">
          <div className="flex items-center gap-2">
            {progress.complete ? (
              <CircleCheck size={16} className="text-sage-deep" aria-hidden />
            ) : (
              <GraduationCap size={16} className="text-sage-deep" aria-hidden />
            )}
            <p className="eyebrow">Today’s lesson</p>
          </div>

          {progress.complete ? (
            <>
              <h2 id={headingId} className="mt-2 font-serif text-[1.5rem] leading-tight text-forest">
                Lesson complete
              </h2>
              <p className="mt-1.5 text-[0.98rem] leading-relaxed text-muted">
                {summary.practised} exercises on {reference}
                {summary.graded > 0 && `, ${summary.correct} of ${summary.graded} answered well`}.{xp > 0 && ` ${xp} XP earned.`}
              </p>
            </>
          ) : (
            <>
              <h2 id={headingId} className="mt-2 font-serif text-[1.5rem] leading-tight text-forest text-balance">
                {lesson.items.length} short exercises on {reference}
              </h2>
              <p className="mt-1.5 text-[0.98rem] leading-relaxed text-muted">
                About {lessonMinutes(lesson)} minutes. Each answer comes with a short explanation.
              </p>
              <ol className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm text-forest" aria-label="What the lesson covers">
                {phases.map((phase, i) => (
                  <li key={phase} className="flex items-center gap-2">
                    <span className="rounded-full bg-sage-wash px-3 py-1 font-medium">{PHASE_LABELS[phase]}</span>
                    {i < phases.length - 1 && <ArrowRight size={14} className="text-faint" aria-hidden />}
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-line bg-cream/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between md:px-7">
          {progress.started && !progress.complete ? (
            <div className="flex flex-1 items-center gap-3" aria-hidden>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-line sm:max-w-48">
                <div className="h-full origin-left rounded-full bg-sage-deep" style={{ transform: `scaleX(${progress.answered / progress.total})` }} />
              </div>
              <span className="text-xs font-medium tabular-nums text-muted">
                {progress.answered} of {progress.total}
              </span>
            </div>
          ) : (
            <span className="hidden sm:block" />
          )}
          {progress.complete ? (
            <button type="button" className="btn-quiet" onClick={onOpen}>
              See how it went
            </button>
          ) : (
            <button type="button" className="btn-primary min-h-12 sm:min-w-44" onClick={onOpen}>
              <Play size={15} aria-hidden />
              {progress.started ? (
                <>
                  Continue the lesson
                  <span className="sr-only">
                    , {progress.answered} of {progress.total} done
                  </span>
                </>
              ) : (
                'Start the lesson'
              )}
            </button>
          )}
        </div>
      </section>
      {takeaway}
      {extras}
    </>
  );
}
