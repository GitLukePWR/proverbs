import { isValidDateKey, toDateKey } from '../domain/dates';
import { createId } from '../domain/journal';
import {
  type Attempt,
  emptyLearningRecord,
  type ExerciseKind,
  isExerciseKind,
  isMasteryBox,
  type LearningRecord,
  type LearningSeed,
  type MasteryState,
  normaliseAttempts,
  preferMastery,
  recordAttempt,
  seedMastery,
  type SeedSources,
} from '../domain/learning';
import { NAMESPACE, type DocumentSpec, isObject, str } from './document';
import type { KeyValueStore } from './kv';
import { createRepository, type Repository } from './repository';

const isIso = (v: unknown): v is string => typeof v === 'string' && v !== '' && !Number.isNaN(Date.parse(v));
const count = (v: unknown) => (Number.isInteger(v) && (v as number) >= 0 ? (v as number) : 0);

function sanitizeAttempt(raw: unknown): Attempt | null {
  if (!isObject(raw)) return null;
  const id = str(raw.id);
  const proverbId = str(raw.proverbId);
  if (!id || !proverbId || !isExerciseKind(raw.kind) || !isIso(raw.answeredAt) || !isValidDateKey(raw.dateKey)) return null;
  if (raw.correct !== true && raw.correct !== false && raw.correct !== null) return null;
  const attempt: Attempt = { id, proverbId, kind: raw.kind, correct: raw.correct, answeredAt: raw.answeredAt, dateKey: raw.dateKey };
  const lessonId = str(raw.lessonId);
  if (lessonId) attempt.lessonId = lessonId;
  return attempt;
}

function sanitizeMastery(raw: unknown, fallbackId: string): MasteryState | null {
  if (!isObject(raw)) return null;
  const proverbId = str(raw.proverbId, fallbackId);
  if (!proverbId || !isMasteryBox(raw.box) || !isValidDateKey(raw.due) || !isIso(raw.updatedAt)) return null;
  const state: MasteryState = {
    proverbId,
    box: raw.box,
    due: raw.due,
    lastPractisedOn: isValidDateKey(raw.lastPractisedOn) ? raw.lastPractisedOn : null,
    correctCount: count(raw.correctCount),
    missedCount: count(raw.missedCount),
    updatedAt: raw.updatedAt,
  };
  if (raw.seeded === true) state.seeded = true;
  return state;
}

function sanitizeSeed(raw: unknown): LearningSeed | null {
  return isObject(raw) && isIso(raw.at) ? { at: raw.at, proverbs: count(raw.proverbs) } : null;
}

/** Sanitise a whole record (also used to read the learning part of a backup). */
export function sanitizeLearning(data: unknown): LearningRecord {
  if (!isObject(data)) return emptyLearningRecord();
  const attempts: Attempt[] = [];
  for (const item of Array.isArray(data.attempts) ? data.attempts : []) {
    const attempt = sanitizeAttempt(item);
    if (attempt) attempts.push(attempt);
  }
  const mastery: Record<string, MasteryState> = {};
  if (isObject(data.mastery)) {
    for (const [key, item] of Object.entries(data.mastery)) {
      const state = sanitizeMastery(item, key);
      if (state) mastery[state.proverbId] = state;
    }
  }
  return { attempts: normaliseAttempts(attempts), mastery, seed: sanitizeSeed(data.seed) };
}

/**
 * The learning record (`wize.learning`): exercise attempts and mastery per
 * proverb (see `domain/learning.ts`). Its own document, so the journal and
 * other documents are never rewritten for it. Every field is checked on
 * read: invalid attempts and mastery states are dropped one by one, and
 * states for proverbs no longer in the library are kept.
 */
export const learningSpec: DocumentSpec<LearningRecord> = {
  key: `${NAMESPACE}.learning`,
  version: 1,
  defaultValue: emptyLearningRecord,
  sanitize: sanitizeLearning,
};

export interface NewAttempt {
  proverbId: string;
  kind: ExerciseKind;
  correct: boolean | null;
  lessonId?: string;
  /**
   * A stable id (a lesson's answers use `lessonAttemptId`). An attempt with
   * this id already recorded is not recorded again, so an answer is never
   * counted twice, even from another tab. Without it a fresh id is made.
   */
  id?: string;
}

export interface LearningStore {
  repository: Repository<LearningRecord>;
  /**
   * Record an answer and update that proverb's mastery in one write. If
   * `input.id` is already recorded, nothing is written and the stored
   * attempt is returned. Throws (changing nothing) if storage rejects the
   * write.
   */
  record(input: NewAttempt, now?: Date): Attempt;
  /**
   * Clear attempts and mastery. The seed marker is kept, so the one-time
   * seed from the journal never runs again and undoes the clear. Throws
   * NewerVersionError if the record was saved by a newer version.
   */
  clear(): void;
  /**
   * The one-time migration: unless the record says it has already been
   * seeded, seed mastery from the journal and Wisdom in Action (adding only
   * proverbs that have no state yet) and save it with the seed marker.
   * Returns true if it seeded. A failed write is left for the next visit.
   * Never seeds over a record saved by a newer version of Wize.
   */
  seedIfNeeded(sources: () => SeedSources, now?: Date): boolean;
}

/** The longest id a caller may give an attempt. */
export const MAX_ATTEMPT_ID_LENGTH = 200;

/** A caller's attempt id, trimmed; throws on anything empty, not text, or too long. */
function validAttemptId(id: unknown): string | undefined {
  if (id === undefined) return undefined;
  if (typeof id !== 'string') throw new TypeError('An attempt id must be text');
  const trimmed = id.trim();
  if (trimmed === '' || trimmed.length > MAX_ATTEMPT_ID_LENGTH) throw new RangeError(`An attempt id must be 1–${MAX_ATTEMPT_ID_LENGTH} characters`);
  return trimmed;
}

export function createLearningStore(kv: KeyValueStore): LearningStore {
  // A stale tab must never write over a record saved by a newer version of Wize.
  const repository = createRepository(kv, learningSpec, { protectNewer: true });
  return {
    repository,
    record(input, now = new Date()) {
      const stableId = validAttemptId(input.id);
      // Start from what is stored now, so an answer or a clear in another tab is never undone.
      const current = repository.sync();
      const existing = stableId ? current.attempts.find((a) => a.id === stableId) : undefined;
      if (existing) return existing;
      const attempt: Attempt = {
        id: stableId ?? createId('at'),
        proverbId: input.proverbId,
        kind: input.kind,
        correct: input.correct,
        answeredAt: now.toISOString(),
        dateKey: toDateKey(now),
        ...(input.lessonId ? { lessonId: input.lessonId } : {}),
      };
      repository.commit(recordAttempt(current, attempt));
      return attempt;
    },
    clear() {
      const { seed } = repository.sync();
      repository.commit({ ...emptyLearningRecord(), seed });
    },
    seedIfNeeded(sources, now = new Date()) {
      const current = repository.sync();
      if (current.seed || repository.readStatus === 'newer') return false;
      const seeded = seedMastery(sources(), toDateKey(now));
      // Anything already recorded (if an earlier seed could not be saved) is kept, unless the seed knows more.
      const mastery = { ...seeded };
      for (const state of Object.values(current.mastery)) {
        const seed = mastery[state.proverbId];
        mastery[state.proverbId] = seed ? preferMastery(state, seed) : state;
      }
      try {
        repository.commit({ ...current, mastery, seed: { at: now.toISOString(), proverbs: Object.keys(seeded).length } });
        return true;
      } catch {
        return false;
      }
    },
  };
}
