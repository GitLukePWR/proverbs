import { useNavigate } from 'react-router';
import type { ReviewStartError, UseReview } from '../../hooks/useReview';
import { useToast } from '../Toast';

/** The address of an open review session. */
export const reviewSessionPath = (sessionId: string) => `/review?session=${encodeURIComponent(sessionId)}`;

/**
 * Start (or rejoin) a review and open it. The open session is pushed into
 * history with its id in the URL, so a reload resumes it and Back (or
 * closing it) returns to where it was opened from.
 */
export function useOpenReview<A extends unknown[] = []>(start: (...args: A) => ReturnType<UseReview['start']>) {
  const navigate = useNavigate();
  const toast = useToast();
  return (...args: A) => {
    const result = start(...args);
    if (result.session) {
      navigate(reviewSessionPath(result.session.id), { state: { reviewPushed: true } });
      return;
    }
    toast(START_ERRORS[result.error]);
  };
}

/** What to say when a review can't start: what happened, and what to do next. */
export const START_ERRORS: Readonly<Record<ReviewStartError, string>> = {
  'nothing-due': 'Nothing is due for review right now. Proverbs you practise come back here when it’s time.',
  storage: 'Couldn’t start the review: this browser isn’t letting Wize save. Check it isn’t blocking site data, then try again.',
  newer: 'Wize was updated in another tab. Reload this page to review.',
  premium: 'That kind of review is part of Wize Premium.',
};
