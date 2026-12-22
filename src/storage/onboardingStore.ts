import { TOPICS } from '../content/topics';
import { isOnboardingStage, type OnboardingAnswers, type OnboardingStage, sanitizeAnswers } from '../domain/onboarding';
import { NAMESPACE, type DocumentSpec, isObject } from './document';
import type { KeyValueStore } from './kv';
import { createRepository, type Repository } from './repository';

/**
 * Setup part-way through: the step and the answers so far, so closing Wize
 * never starts it again. Emptied when setup ends (the answers are then in
 * preferences). Device state, so it is not part of backups.
 */
export interface OnboardingDraft {
  stage: OnboardingStage;
  answers: OnboardingAnswers;
  /** ISO times this run began and last changed. */
  startedAt: string;
  updatedAt: string;
}

/** Someone running setup again resumes it within a day; after that their settings may have moved on, so it starts fresh. */
export const RERUN_DRAFT_HOURS = 24;

const TOPIC_IDS = TOPICS.map((t) => t.id);
const isIsoTime = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v));

export const onboardingSpec: DocumentSpec<OnboardingDraft | null> = {
  key: `${NAMESPACE}.onboarding`,
  version: 1,
  defaultValue: () => null,
  sanitize(data) {
    if (!isObject(data) || !isOnboardingStage(data.stage) || !isIsoTime(data.startedAt) || !isIsoTime(data.updatedAt)) return null;
    return { stage: data.stage, answers: sanitizeAnswers(data.answers, TOPIC_IDS), startedAt: data.startedAt, updatedAt: data.updatedAt };
  },
};

export interface OnboardingStore {
  repository: Repository<OnboardingDraft | null>;
  /** The run to carry on with, or null to begin. `returning`: they have finished or skipped setup before. */
  resume(now: Date, returning: boolean): OnboardingDraft | null;
  /** Keep the run so far. Never throws: without storage, setup simply isn't remembered. */
  save(draft: OnboardingDraft): void;
  clear(): void;
}

export function createOnboardingStore(kv: KeyValueStore): OnboardingStore {
  const repository = createRepository(kv, onboardingSpec);
  const write = (draft: OnboardingDraft | null) => {
    try {
      repository.commit(draft);
    } catch {
      // Storage full or unavailable: the screen still holds the answers.
    }
  };
  return {
    repository,
    resume(now, returning) {
      const draft = repository.sync();
      if (draft && returning && now.getTime() - Date.parse(draft.updatedAt) > RERUN_DRAFT_HOURS * 3_600_000) return null;
      return draft;
    },
    save: write,
    clear: () => write(null),
  };
}
