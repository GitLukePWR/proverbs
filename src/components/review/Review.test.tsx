import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../../app/services';
import { listProverbs } from '../../content/library';
import { addDays, toDateKey } from '../../domain/dates';
import { emptyLearningRecord, type MasteryBox, type MasteryState } from '../../domain/learning';
import { isReviewId, type ReviewStatus } from '../../domain/review';
import { ReviewScreen } from '../../screens/ReviewScreen';
import { answerOnScreen } from '../../test/answers';
import { MasteryIndicator } from '../MasteryIndicator';
import { ToastProvider } from '../Toast';
import { ReviewCard } from './ReviewCard';

const NOW = new Date(2026, 11, 7, 9, 0, 0);
const TODAY = toDateKey(NOW);
const IDS = listProverbs().map((p) => p.id);

function seed(due: number, later = 0) {
  const mastery: Record<string, MasteryState> = {};
  IDS.slice(0, due + later).forEach((proverbId, i) => {
    mastery[proverbId] = {
      proverbId,
      box: ((i % 3) + 1) as MasteryBox,
      due: i < due ? addDays(TODAY, -(i % 2)) : addDays(TODAY, 4 + i),
      lastPractisedOn: addDays(TODAY, -5),
      correctCount: 1,
      missedCount: 0,
      updatedAt: NOW.toISOString(),
    };
  });
  services.learning.repository.commit({ ...emptyLearningRecord(), mastery, seed: { at: NOW.toISOString(), proverbs: 0 } });
}

function renderReview(path = '/review') {
  const router = createMemoryRouter(
    [
      { path: '/', element: <p>Today screen</p> },
      { path: '/review', element: <ReviewScreen /> },
      { path: '/proverb/:id', element: <p>Proverb screen</p> },
    ],
    { initialEntries: ['/', path], initialIndex: 1 },
  );
  render(
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>,
  );
  return router;
}

/** Answer the item on screen with its first option, then continue. */
async function answerOne(user: ReturnType<typeof userEvent.setup>) {
  await answerOnScreen(user);
  await user.keyboard('{Enter}');
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  services.learning.clear();
  services.review.clear();
  services.preferences.update({ sounds: false });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('MasteryIndicator', () => {
  it('shows the level’s name, with a text alternative for screen readers', () => {
    render(<MasteryIndicator level={2} />);
    expect(screen.getByText('Familiar')).toBeInTheDocument();
    expect(screen.getByText('Mastery:')).toHaveClass('sr-only');
    expect(document.querySelector('[data-mastery]')).toHaveTextContent('Mastery: Familiar');
  });

  it('without a visible label it is one labelled image', () => {
    render(<MasteryIndicator level={5} showLabel={false} />);
    expect(screen.getByRole('img', { name: 'Mastery: Mastered' })).toBeInTheDocument();
  });

  it('fills one step per level, none when new', () => {
    const { container, rerender } = render(<MasteryIndicator level={0} />);
    const filled = () => container.querySelectorAll('.bg-sage-deep').length;
    expect(filled()).toBe(0);
    expect(screen.getByText('New')).toBeInTheDocument();
    rerender(<MasteryIndicator level={3} />);
    expect(filled()).toBe(3);
    expect(screen.getByText('Growing')).toBeInTheDocument();
  });
});

describe('ReviewCard', () => {
  const statuses: Record<string, ReviewStatus> = {
    ready: { kind: 'ready', count: 3, due: 3, reviewedToday: 0 },
    limit: { kind: 'limit', reviewedToday: 5, due: 2 },
    done: { kind: 'done', reviewedToday: 2 },
    empty: { kind: 'empty', learned: 0, nextDue: null },
  };
  const renderCard = (status: ReviewStatus, variant?: 'full' | 'prompt') => {
    const onStart = vi.fn();
    const router = createMemoryRouter([{ path: '/', element: <ReviewCard status={status} onStart={onStart} variant={variant} /> }]);
    render(<RouterProvider router={router} />);
    return onStart;
  };

  it('offers what is due, with a time', async () => {
    const onStart = renderCard(statuses.ready!);
    const card = screen.getByRole('region', { name: '3 to review' });
    expect(card).toHaveTextContent('About 1 minute');
    await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).click(within(card).getByRole('button', { name: 'Start review' }));
    expect(onStart).toHaveBeenCalledOnce();
  });

  it('says calmly when today’s free reviews are done', () => {
    renderCard(statuses.limit!);
    expect(screen.getByRole('region', { name: 'Reviewed for today' })).toHaveTextContent('5 reviewed today. More will come round tomorrow.');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows nothing when nothing is due, and on Done only when there is a review to do', () => {
    renderCard(statuses.empty!);
    expect(screen.queryByRole('region')).toBeNull();
  });

  it('the Done step’s prompt stays away once today’s review is done', () => {
    renderCard(statuses.done!, 'prompt');
    expect(screen.queryByRole('region')).toBeNull();
  });
});

describe('ReviewScreen', () => {
  it('nothing due: a calm empty state pointing to today’s lesson', () => {
    renderReview();
    expect(screen.getByRole('heading', { level: 1, name: 'Review' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Nothing due' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to today’s lesson' })).toBeInTheDocument();
  });

  it('runs a review, records each answer once, and resumes after a remount', async () => {
    seed(3, 2);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const router = renderReview();
    expect(screen.getByRole('heading', { name: '3 to review' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Your proverbs' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start review' }));

    const session = services.review.repository.getSnapshot().session!;
    expect(new Set(session.proverbs.map((p) => p.proverbId))).toEqual(new Set(IDS.slice(0, 3)));
    expect(router.state.location.search).toBe(`?session=${encodeURIComponent(session.id)}`);
    const progress = screen.getByRole('progressbar', { name: 'Review progress' });
    expect(progress).toHaveAttribute('aria-valuenow', '0');

    await answerOne(user);
    expect(screen.getByRole('progressbar', { name: 'Review progress' })).toHaveAttribute('aria-valuenow', '1');

    // A reload (a fresh screen at the same address) resumes on the second item.
    const address = `/review${router.state.location.search}`;
    cleanup();
    renderReview(address);
    expect(screen.getByRole('progressbar', { name: 'Review progress' })).toHaveAttribute('aria-valuenow', '1');

    await answerOne(user);
    await answerOne(user);
    expect(screen.getByRole('heading', { name: 'Review complete' })).toBeInTheDocument();

    const attempts = services.learning.repository.getSnapshot().attempts;
    expect(attempts).toHaveLength(3);
    expect(attempts.every((a) => a.lessonId === session.id && isReviewId(a.lessonId))).toBe(true);
    expect(new Set(attempts.map((a) => a.id)).size).toBe(3);
  });

  it('the session’s items stay fixed while answers change what is due', async () => {
    seed(2);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderReview();
    await user.click(screen.getByRole('button', { name: 'Start review' }));
    const first = screen.getByRole('heading', { level: 2 }).textContent;
    await user.keyboard('1{Enter}');
    // The answer may move the proverb out of "due"; the review still has two items.
    expect(screen.getByRole('progressbar', { name: 'Review progress' })).toHaveAttribute('aria-valuemax', '2');
    expect(first).toBeTruthy();
  });

  it('free limit: five at a time, then a calm note', async () => {
    seed(8);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderReview();
    expect(screen.getByRole('heading', { name: '5 to review' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start review' }));
    for (let i = 0; i < 5; i++) await answerOne(user);
    await user.click(screen.getByRole('button', { name: /Done/ }));
    // Back where it was opened from: the overview, now at today's limit.
    expect(screen.getByRole('heading', { name: 'Reviewed for today' })).toBeInTheDocument();
    expect(screen.getByText('5 reviewed today. More will come round tomorrow.')).toBeInTheDocument();
    // The three still due wait for tomorrow, and say so.
    expect(screen.getAllByText('Back tomorrow')).toHaveLength(3);
    expect(screen.queryByText('Due for review')).toBeNull();
  });

  it('a review saved by a newer version of Wize: a distinct message, nothing written', async () => {
    seed(2);
    window.localStorage.setItem('wize.review', JSON.stringify({ version: 2, data: { session: null } }));
    services.review.repository.reload();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderReview();
    await user.click(screen.getByRole('button', { name: 'Start review' }));
    expect(screen.getByText('Wize was updated in another tab. Reload this page to review.')).toBeInTheDocument();
    expect(screen.queryByText(/browser storage is unavailable/)).toBeNull();
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(JSON.parse(window.localStorage.getItem('wize.review')!).version).toBe(2);
    window.localStorage.removeItem('wize.review');
    services.review.repository.reload();
  });

  it('a session from a previous day resumes from its address', async () => {
    seed(3);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const router = renderReview();
    await user.click(screen.getByRole('button', { name: 'Start review' }));
    await answerOne(user);
    const address = `/review${router.state.location.search}`;
    cleanup();

    // The next morning, the same address (a reload, or a tab left open) carries on.
    vi.setSystemTime(new Date(2026, 11, 8, 8, 0, 0));
    renderReview(address);
    const progress = screen.getByRole('progressbar', { name: 'Review progress' });
    expect(progress).toHaveAttribute('aria-valuenow', '1');
    expect(progress).toHaveAttribute('aria-valuemax', '3');
  });

  it('stays on screen when another tab replaces the stored session', async () => {
    seed(3, 0);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderReview();
    await user.click(screen.getByRole('button', { name: 'Start review' }));
    const mine = services.review.repository.getSnapshot().session!;
    await answerOne(user);
    const question = screen.getByRole('heading', { level: 2 }).textContent;

    // Another tab starts a different review (as after midnight); this tab hears of it.
    act(() => {
      services.review.repository.commit({ session: { ...mine, id: 'review:2026-12-08:other', date: '2026-12-08' } });
    });
    expect(screen.getByRole('progressbar', { name: 'Review progress' })).toHaveAttribute('aria-valuenow', '1');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(question ?? '');

    // Answers still go to the review on screen.
    await answerOne(user);
    expect(services.learning.repository.getSnapshot().attempts.filter((a) => a.lessonId === mine.id)).toHaveLength(2);
  });

  it('an address for a session that is no longer stored shows the overview', async () => {
    seed(2);
    const router = renderReview('/review?session=review:2026-12-07:gone');
    expect(screen.getByRole('heading', { name: '2 to review' })).toBeInTheDocument();
    await act(async () => {});
    expect(router.state.location.search).toBe('');
  });

  it('closing the review keeps its answers', async () => {
    seed(3);
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    renderReview();
    await user.click(screen.getByRole('button', { name: 'Start review' }));
    await answerOne(user);
    await user.click(screen.getByRole('button', { name: 'Leave the review for now' }));
    expect(screen.getByRole('heading', { name: 'Continue your review' })).toBeInTheDocument();
    expect(screen.getByText(/1 of 3 done/)).toBeInTheDocument();
  });
});
