import { isValidDateKey } from '../domain/dates';
import { isDifficulty } from '../domain/difficulty';
import { isMasteryBox } from '../domain/learning';
import type { ReviewItemSpec, ReviewSession } from '../domain/review';
import { NAMESPACE, type DocumentSpec, isObject, str } from './document';
import type { KeyValueStore } from './kv';
import { createRepository, type Repository } from './repository';

/** The most proverbs a stored session may hold; anything past this is dropped on read. */
const MAX_SESSION_PROVERBS = 100;

export interface ReviewState {
  /** The latest review session, fixed when it started. Null before the first. */
  session: ReviewSession | null;
}

const emptyReviewState = (): ReviewState => ({ session: null });

function sanitizeSession(raw: unknown): ReviewSession | null {
  if (!isObject(raw)) return null;
  const id = str(raw.id).trim();
  const startedAt = str(raw.startedAt);
  if (!id.startsWith('review:') || id.length > 120 || !isValidDateKey(raw.date) || Number.isNaN(Date.parse(startedAt))) return null;
  const proverbs: ReviewItemSpec[] = [];
  const seen = new Set<string>();
  for (const item of Array.isArray(raw.proverbs) ? raw.proverbs : []) {
    if (!isObject(item)) continue;
    const proverbId = str(item.proverbId);
    if (!proverbId || seen.has(proverbId) || !isMasteryBox(item.box)) continue;
    seen.add(proverbId);
    proverbs.push({ proverbId, box: item.box });
    if (proverbs.length >= MAX_SESSION_PROVERBS) break;
  }
  if (proverbs.length === 0) return null;
  // Added in S10 without a version bump: older sessions have none and stay standard.
  return { id, date: raw.date, proverbs, startedAt, ...(isDifficulty(raw.difficulty) ? { difficulty: raw.difficulty } : {}) };
}

/**
 * The review session (`wize.review`): which proverbs the current review
 * holds, fixed when it starts, so answering (which changes what is due)
 * never changes the review mid-way and a reload rebuilds the same items.
 *
 * Its own document, so the learning record's schema is unchanged. It holds
 * no progress: answers live in the learning record. It is left out of
 * backups, because a session only matters on the day and device it was
 * started; losing it is harmless (the next review is simply chosen afresh,
 * and the same proverbs on the same day get the same id, so recorded
 * answers are still found).
 */
export const reviewSpec: DocumentSpec<ReviewState> = {
  key: `${NAMESPACE}.review`,
  version: 1,
  defaultValue: emptyReviewState,
  sanitize: (data) => ({ session: isObject(data) ? sanitizeSession(data.session) : null }),
};

export interface ReviewStore {
  repository: Repository<ReviewState>;
  /**
   * Start a review, or join one already under way: re-reads storage first,
   * and if the stored session is for the same day and `keep` says it is
   * still worth resuming (unfinished), returns that one unchanged, so two
   * tabs never start different reviews. Otherwise stores `create()` and
   * returns it. Throws (changing nothing) if storage rejects the write.
   */
  start(date: string, keep: (session: ReviewSession) => boolean, create: () => ReviewSession): ReviewSession;
  /** Forget the session (when learning progress is cleared). */
  clear(): void;
}

export function createReviewStore(kv: KeyValueStore): ReviewStore {
  // A stale tab must never write over a session saved by a newer version of Wize.
  const repository = createRepository(kv, reviewSpec, { protectNewer: true });
  return {
    repository,
    start(date, keep, create) {
      const { session } = repository.sync();
      if (session && session.date === date && keep(session)) return session;
      const next = create();
      repository.commit({ session: next });
      return next;
    },
    clear() {
      if (repository.sync().session === null) return;
      repository.commit(emptyReviewState());
    },
  };
}
