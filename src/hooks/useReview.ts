import { useCallback, useMemo } from 'react';
import { services } from '../app/services';
import { NewerVersionError } from '../storage/repository';
import { getProverb } from '../content/library';
import { createReviewSession, nextSessionStates, reviewStatus, sessionAnswered, type ReviewSession, type ReviewStatus } from '../domain/review';
import type { DateKey } from '../domain/types';
import { useAdaptiveLevel } from './useDifficulty';
import { useLearning, useReviewState } from './useStores';
import { useToday } from './useToday';

/** Proverbs still in the library. States for removed studies are kept in the record but never reviewed. */
export const isKnownProverb = (proverbId: string) => getProverb(proverbId) !== undefined;

/**
 * Why a review could not start: nothing due, storage unavailable, or the
 * stored review was saved by a newer version of Wize (another tab was
 * updated), which this tab must not write over until it reloads.
 */
export type ReviewStartError = 'nothing-due' | 'storage' | 'newer';

export interface UseReview {
  today: DateKey;
  status: ReviewStatus;
  /** The stored session (any day), for reopening one held in the URL. */
  session: ReviewSession | null;
  /**
   * Start the next review, or join the unfinished one for today (also if
   * another tab started it). Returns null when nothing is due or storage
   * is unavailable (`error` says which).
   */
  start(): { session: ReviewSession } | { session: null; error: ReviewStartError };
}

/**
 * Review, wired to the stores: today's status and a way to start. The free
 * allowance applies unless `unlimited` is passed.
 *
 * TODO(S11): pass `unlimited` from the entitlement layer (`isPremium`), and
 * offer Advanced review (unlimited, "weakest first", topic drills) where the
 * Review screen shows the daily limit.
 */
export function useReview({ unlimited = false }: { unlimited?: boolean } = {}): UseReview {
  const today = useToday();
  const record = useLearning();
  const { session } = useReviewState();
  // A new session keeps the learner's level when it starts (stored with it).
  const difficulty = useAdaptiveLevel();
  const status = useMemo(
    () => reviewStatus({ mastery: record.mastery, attempts: record.attempts, session, today, unlimited, isKnown: isKnownProverb }),
    [record, session, today, unlimited],
  );

  const start = useCallback<UseReview['start']>(() => {
    // Start from what is stored now, so another tab's answers or review are taken into account.
    const fresh = services.learning.repository.sync();
    const input = { mastery: fresh.mastery, attempts: fresh.attempts, session: null, today, unlimited, isKnown: isKnownProverb };
    const chosen = nextSessionStates(input);
    const unfinished = (s: ReviewSession) => {
      const known = { ...s, proverbs: s.proverbs.filter((p) => isKnownProverb(p.proverbId)) };
      return known.proverbs.length > 0 && sessionAnswered(known, fresh.attempts) < known.proverbs.length;
    };
    try {
      const stored = services.review.repository.sync().session;
      if (services.review.repository.readStatus === 'newer') return { session: null, error: 'newer' };
      if (chosen.length === 0 && !(stored && stored.date === today && unfinished(stored))) return { session: null, error: 'nothing-due' };
      const started = services.review.start(today, unfinished, () => createReviewSession(today, chosen, new Date().toISOString(), difficulty));
      return { session: started };
    } catch (error) {
      return { session: null, error: error instanceof NewerVersionError ? 'newer' : 'storage' };
    }
  }, [today, unlimited, difficulty]);

  return { today, status, session, start };
}
