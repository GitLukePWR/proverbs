import { BookOpen, ChevronRight } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router';
import { pathLesson } from '../../content/path';
import { pathLessonSeedFor } from '../../domain/path';
import { useLessonDifficulty } from '../../hooks/useDifficulty';
import type { ExerciseAnswer, ExerciseItem, GradeResult } from '../../domain/exercises';
import { playSound, type SoundName } from '../../platform/sound';
import { useLearning, usePreferences } from '../../hooks/useStores';
import { LessonPlayer } from '../lesson/LessonPlayer';
import { LessonReward } from '../lesson/LessonReward';
import { AchievementMoment } from '../progress/AchievementList';
import { recordLessonAnswer } from '../lesson/recordAnswer';
import { useToast } from '../Toast';

interface Props {
  proverbId: string;
  round: number;
  reference: string;
  /** The unit the lesson sits in, for the line above the player. */
  unitTitle: string;
  onClose: () => void;
  onFinish: () => void;
}

/**
 * One lesson from the path, in the same player as today's lesson. Its
 * request is fixed by the proverb and the round (see `pathLessonRequest`),
 * so a reload rebuilds the same items and resumes from the answers already
 * recorded, and no attempt id can collide with a daily lesson or a review.
 */
export function PathLesson({ proverbId, round, reference, unitTitle, onClose, onFinish }: Props) {
  const record = useLearning();
  const prefs = usePreferences();
  const toast = useToast();
  // Adaptive (S10): chosen from the learner's level until the round has an answer, then kept.
  const seed = pathLessonSeedFor(record.attempts, proverbId, round);
  const difficulty = useLessonDifficulty(proverbId, seed);
  const lesson = useMemo(() => pathLesson(proverbId, round, difficulty, seed), [proverbId, round, difficulty, seed]);

  const save = (item: ExerciseItem, answer: ExerciseAnswer, result: GradeResult) => {
    if (!recordLessonAnswer(lesson.id, item, answer, result)) {
      toast('Couldn’t save this answer — browser storage is unavailable. The lesson carries on.');
    }
  };

  const sound = (name: SoundName) => {
    if (prefs.sounds) playSound(name);
  };

  return (
    <div className="mx-auto max-w-[44rem]">
      {/* The screen's heading: which lesson this is. */}
      <h1 className="mb-3 text-body-sm font-normal text-muted">
        <span className="font-medium text-forest">{reference}</span> · {unitTitle}
      </h1>
      <LessonPlayer
        key={lesson.id}
        lesson={lesson}
        attempts={record.attempts}
        onRecord={save}
        onClose={onClose}
        onFinish={onFinish}
        finishLabel="Back to the path"
        onSound={sound}
        labels={{ region: `Lesson on ${reference}` }}
        reward={
          <>
            <LessonReward lessonId={lesson.id} />
            <AchievementMoment />
          </>
        }
        takeaway={
          <Link
            to={`/proverb/${proverbId}`}
            className="flex min-h-14 items-center gap-3.5 rounded-2xl border border-line bg-paper px-4 py-3 transition-colors hover:border-line-strong hover:bg-sage-wash/40"
          >
            <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-wash text-sage-deep">
              <BookOpen size={16} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-forest">Read the full study</span>
              <span className="block text-body-sm text-muted">What {reference} means, something to try today, and space to reflect</span>
            </span>
            <ChevronRight size={20} className="shrink-0 text-faint" aria-hidden />
          </Link>
        }
      />
    </div>
  );
}
