import { useMemo } from 'react';
import { services } from '../../app/services';
import { buildReview } from '../../content/lessons';
import { attemptInput, type ExerciseItem, type GradeResult } from '../../domain/exercises';
import { reviewAttemptId, reviewCompleteMessage, reviewRequest, type ReviewSession as Session } from '../../domain/review';
import { playSound, type SoundName } from '../../platform/sound';
import { useLearning, usePreferences } from '../../hooks/useStores';
import { LessonPlayer, type PlayerLabels } from '../lesson/LessonPlayer';
import { LessonReward } from '../lesson/LessonReward';
import { AchievementMoment } from '../progress/AchievementList';
import { NewerVersionError } from '../../storage/repository';
import { useToast } from '../Toast';
import { START_ERRORS } from './useOpenReview';

const REVIEW_LABELS: PlayerLabels = {
  region: 'Review',
  close: 'Leave the review for now',
  progress: 'Review progress',
  finishItem: 'Finish the review',
  completeTitle: 'Review complete',
  completeMessage: reviewCompleteMessage,
};

interface Props {
  session: Session;
  onClose: () => void;
  onFinish: () => void;
}

/**
 * A review session in the lesson player: one exercise per proverb, built
 * from the session as it was fixed when it started (so a reload gives the
 * same items). Each answer is recorded in the learning record through
 * `attemptInput`, with the session id as its lesson and a stable attempt id,
 * so it is counted once (XP in S7 reads the same attempts) and moves the
 * proverb's box.
 */
export function ReviewSession({ session, onClose, onFinish }: Props) {
  const record = useLearning();
  const prefs = usePreferences();
  const toast = useToast();
  const lesson = useMemo(() => buildReview(reviewRequest(session)), [session]);

  const save = (item: ExerciseItem, _answer: unknown, result: GradeResult) => {
    try {
      services.learning.record({ ...attemptInput(item, result, session.id), id: reviewAttemptId(session.id, item.id) });
    } catch (error) {
      toast(
        error instanceof NewerVersionError
          ? START_ERRORS.newer
          : 'Couldn’t save this answer — browser storage is unavailable. The review carries on.',
      );
    }
  };

  const sound = (name: SoundName) => {
    if (prefs.sounds) playSound(name);
  };

  return (
    <LessonPlayer
      key={lesson.id}
      lesson={lesson}
      attempts={record.attempts}
      onRecord={save}
      onClose={onClose}
      onFinish={onFinish}
      finishLabel="Done"
      onSound={sound}
      labels={REVIEW_LABELS}
      reward={
        <>
          <LessonReward lessonId={session.id} noun="review" />
          <AchievementMoment />
        </>
      }
    />
  );
}
