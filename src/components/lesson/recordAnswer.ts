import { services } from '../../app/services';
import { getScenario } from '../../content/scenarioLibrary';
import { toDateKey } from '../../domain/dates';
import { attemptInput, type ExerciseAnswer, type ExerciseItem, type GradeResult } from '../../domain/exercises';
import { lessonAttemptId } from '../../domain/lessonRun';
import { isOptionId, recordSelection, recordViewed } from '../../domain/scenarios';

/**
 * Save one checked answer from a lesson: into the learning record, once,
 * with an attempt id made from the lesson and the item; and, for a scenario
 * item, a first choice is also saved as Wisdom in Action progress (an
 * earlier choice there is never replaced). Shared by today's lesson and
 * path lessons. Returns false if the answer could not be saved; the lesson
 * carries on either way and the caller says what happened.
 */
export function recordLessonAnswer(lessonId: string, item: ExerciseItem, answer: ExerciseAnswer, result: GradeResult, now = new Date()): boolean {
  let saved = true;
  try {
    services.learning.record({ ...attemptInput(item, result, lessonId), id: lessonAttemptId(lessonId, item.id) }, now);
  } catch {
    saved = false;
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
        // Reported through the learning record's failure if storage is unavailable; the lesson is unaffected.
      }
    }
  }
  return saved;
}
