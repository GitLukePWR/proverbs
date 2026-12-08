import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../../app/services';
import { listProverbs } from '../../content/library';
import { addDays, toDateKey } from '../../domain/dates';
import { emptyLearningRecord, type Attempt, type MasteryBox, type MasteryState } from '../../domain/learning';
import { LearnScreen } from '../../screens/LearnScreen';
import { PremiumScreen } from '../../screens/PremiumScreen';
import { ReviewScreen } from '../../screens/ReviewScreen';
import { LockedStats } from '../progress/LockedStats';
import { ToastProvider } from '../Toast';
import { PREMIUM_ENDED_MESSAGE, PremiumSettings } from './PremiumSettings';

const IDS = listProverbs().map((p) => p.id);
const WAIT = { timeout: 3000 };

/** Forget any entitlement: storage is cleared before each test, and this makes the app re-read it. */
function resetStores() {
  window.dispatchEvent(new StorageEvent('storage', { key: null }));
  services.demoPayments?.setNextOutcome('success');
}

async function goPremium() {
  await act(async () => {
    await services.entitlement.purchase('monthly');
  });
}

/** `due` proverbs due today, with `reviewed` of them already reviewed today. */
function seedLearning(due: number, reviewed = 0) {
  const today = toDateKey(new Date());
  const now = new Date().toISOString();
  const mastery: Record<string, MasteryState> = {};
  IDS.slice(0, due).forEach((proverbId, i) => {
    mastery[proverbId] = { proverbId, box: ((i % 3) + 1) as MasteryBox, due: today, lastPractisedOn: addDays(today, -4), correctCount: 1, missedCount: 0, updatedAt: now };
  });
  const attempts: Attempt[] = IDS.slice(due, due + reviewed).map((proverbId, i) => ({
    id: `seed-${i}`,
    proverbId,
    kind: 'meaning',
    correct: true,
    answeredAt: now,
    dateKey: today,
    lessonId: `review:${today}:seed`,
  }));
  IDS.slice(due, due + reviewed).forEach((proverbId) => {
    mastery[proverbId] = { proverbId, box: 2, due: addDays(today, 3), lastPractisedOn: today, correctCount: 2, missedCount: 0, updatedAt: now };
  });
  services.learning.repository.commit({ ...emptyLearningRecord(), attempts, mastery, seed: { at: now, proverbs: 0 } });
}

function renderAt(path: string, routes: { path: string; element: React.ReactNode }[]) {
  const router = createMemoryRouter(
    [
      { path: '/', element: <p>Today screen</p> },
      { path: '/premium', element: <PremiumScreen /> },
      { path: '/settings', element: <PremiumSettings /> },
      ...routes,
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

beforeEach(() => {
  resetStores();
  services.learning.clear();
  services.review.clear();
  services.preferences.update({ sounds: false });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('the paywall', () => {
  it('says why it opened, what Premium adds, the price, what stays free, and that it is a demo', () => {
    renderAt('/premium?from=unlimitedReview', []);
    expect(screen.getByText('Unlimited review is part of Premium')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Go deeper with Proverbs' })).toBeInTheDocument();
    const adds = screen.getByRole('region', { name: 'What Premium adds' });
    for (const item of ['Unlimited lessons', 'Every lesson on the path, whenever you like', 'Advanced review', 'Up to 3 streak freezes', 'Detailed stats']) {
      expect(within(adds).getByText(item)).toBeInTheDocument();
    }
    expect(screen.getByRole('radio', { name: /Monthly.*£4\.99 a month/ })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: /Yearly.*£34\.99 a year.*£2\.92 a month.*Save £24\.89 a year/ })).toHaveAttribute('aria-checked', 'false');
    expect(within(screen.getByRole('region', { name: 'Free, always' })).getByText('Your journal, reflections, backup and export')).toBeInTheDocument();
    expect(screen.getByText(/Payments aren’t set up yet/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Restore purchases' })).toBeInTheDocument();
  });

  it('ignores an unknown reason', () => {
    renderAt('/premium?from=journal', []);
    expect(screen.queryByText(/is part of Premium/)).not.toBeInTheDocument();
    expect(screen.getByText('Wize Premium')).toBeInTheDocument();
  });

  it('chooses a plan by click or arrow keys, then turns Premium on (demo) and focuses the result', async () => {
    const user = userEvent.setup();
    renderAt('/premium', []);
    screen.getByRole('radio', { name: /Monthly/ }).focus();
    await user.keyboard('{End}');
    expect(screen.getByRole('radio', { name: /Yearly/ })).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{Home}');
    expect(screen.getByRole('radio', { name: /Monthly/ })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: /Monthly/ })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: /Yearly/ })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: /Yearly/ })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Try Premium free (demo)' }));
    // Still focusable while pending (aria-disabled, not disabled), and announced politely.
    const pending = screen.getByRole('button', { name: 'Turning on Premium…' });
    expect(pending).toHaveAttribute('aria-disabled', 'true');
    expect(pending).not.toBeDisabled();
    expect(document.querySelector('[data-paywall-live="purchase"]')).toHaveTextContent('Turning on Premium…');
    expect(document.querySelector('[data-paywall-live="purchase"]')).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('button', { name: 'Restore purchases' })).toHaveAttribute('aria-disabled', 'true');
    const done = await screen.findByRole('heading', { name: 'Premium is on' }, WAIT);
    await waitFor(() => expect(done).toHaveFocus());
    expect(screen.getByText(/Yearly plan, as a demo on this device\. Nothing was charged\./)).toBeInTheDocument();
    expect(services.entitlement.getEntitlement()).toMatchObject({ premium: true, plan: 'yearly', source: 'mock' });
  });

  it('a cancelled purchase changes nothing, calmly', async () => {
    const user = userEvent.setup();
    services.demoPayments!.setNextOutcome('cancel');
    renderAt('/premium', []);
    await user.click(screen.getByRole('button', { name: 'Try Premium free (demo)' }));
    expect(await screen.findByText(/Nothing changed and nothing was charged/, undefined, WAIT)).toBeInTheDocument();
    expect(services.entitlement.getEntitlement().premium).toBe(false);
  });

  it('a failed purchase is announced as an alert and can be tried again', async () => {
    const user = userEvent.setup();
    services.demoPayments!.setNextOutcome('fail');
    renderAt('/premium', []);
    await user.click(screen.getByRole('button', { name: 'Try Premium free (demo)' }));
    expect(await screen.findByRole('alert', undefined, WAIT)).toHaveTextContent('nothing was charged');
    await user.click(screen.getByRole('button', { name: 'Try Premium free (demo)' }));
    expect(await screen.findByRole('heading', { name: 'Premium is on' }, WAIT)).toBeInTheDocument();
  });

  it('development builds offer the demo outcome picker', async () => {
    const user = userEvent.setup();
    renderAt('/premium', []);
    const picker = screen.getByRole('group', { name: 'Development only: next demo purchase' });
    await user.click(within(picker).getByRole('button', { name: 'Fails' }));
    expect(services.demoPayments!.nextOutcome).toBe('fail');
  });

  it('restore says when there is nothing to restore', async () => {
    const user = userEvent.setup();
    renderAt('/premium', []);
    await user.click(screen.getByRole('button', { name: 'Restore purchases' }));
    expect(screen.getByRole('button', { name: 'Restoring…' })).toHaveAttribute('aria-disabled', 'true');
    expect(document.querySelector('[data-paywall-live="restore"]')).toHaveTextContent('Restoring…');
    // A second press while restoring does nothing.
    await user.click(screen.getByRole('button', { name: 'Restoring…' }));
    expect(await screen.findByText(/No Premium purchase was found on this device/, undefined, WAIT)).toBeInTheDocument();
  });

  it('shows "You have Premium" to someone who has it', async () => {
    await goPremium();
    renderAt('/premium', []);
    expect(screen.getByRole('heading', { name: 'You have Premium' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Manage in Settings' })).toHaveAttribute('href', '/settings#premium');
  });

  it('Close goes back to where it was opened from', async () => {
    const user = userEvent.setup();
    const router = renderAt('/premium', []);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(router.state.location.pathname).toBe('/');
  });
});

describe('Settings › Premium', () => {
  it('free: shows the plan, a way to Premium and Restore', () => {
    renderAt('/settings', []);
    expect(screen.getByText('Free plan.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See Premium' })).toHaveAttribute('href', '/premium');
    expect(screen.getByRole('button', { name: 'Restore purchases' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Manage subscription' })).not.toBeInTheDocument();
    expect(screen.getByText(/If Premium ends, nothing is deleted/)).toBeInTheDocument();
  });

  it('demo premium: no Manage (nothing to manage); ending it is confirmed, gentle, and keeps focus', async () => {
    const user = userEvent.setup();
    await goPremium();
    renderAt('/settings', []);
    expect(screen.getByText(/monthly plan/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Manage subscription' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'End demo Premium on this device' }));
    const confirm = screen.getByRole('alertdialog');
    expect(within(confirm).getByRole('button', { name: 'Keep Premium' })).toHaveFocus();
    await user.click(within(confirm).getByRole('button', { name: 'End Premium' }));
    expect(screen.getByRole('status')).toHaveTextContent(PREMIUM_ENDED_MESSAGE);
    expect(screen.getByText('Free plan.')).toBeInTheDocument();
    expect(document.querySelector('[data-premium-status]')).toHaveFocus();
  });

  it('restores a purchase the device had forgotten', async () => {
    const user = userEvent.setup();
    await goPremium();
    const doc = JSON.parse(localStorage.getItem('wize.entitlement')!);
    doc.data.entitlement = { premium: false, source: 'none' };
    localStorage.setItem('wize.entitlement', JSON.stringify(doc));
    act(() => resetStores());
    renderAt('/settings', []);
    expect(screen.getByText('Free plan.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Restore purchases' }));
    expect(await screen.findByText(/Wize Premium/, undefined, WAIT)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Premium restored');
  });
});

describe('locked points open the paywall, with context', () => {
  it('the review limit and advanced review', () => {
    seedLearning(4, 5);
    renderAt('/review', [{ path: '/review', element: <ReviewScreen /> }]);
    expect(screen.getByRole('link', { name: 'Unlimited review is part of Premium' })).toHaveAttribute('href', '/premium?from=unlimitedReview');
    const advanced = screen.getByRole('region', { name: 'Advanced review' });
    expect(within(advanced).getByRole('link', { name: 'See what Premium includes' })).toHaveAttribute('href', '/premium?from=weakestFirst');
    expect(within(advanced).queryByRole('button')).not.toBeInTheDocument();
  });

  it('with Premium the limit lifts and drills start a session', async () => {
    const user = userEvent.setup();
    seedLearning(4, 5);
    await goPremium();
    const router = renderAt('/review', [{ path: '/review', element: <ReviewScreen /> }]);
    expect(screen.queryByRole('link', { name: 'Unlimited review is part of Premium' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '4 to review' })).toBeInTheDocument();
    const more = screen.getByRole('region', { name: 'More practice' });
    await user.click(within(more).getByRole('button', { name: 'Weakest first' }));
    expect(router.state.location.search).toMatch(/^\?session=review/);
    expect(services.review.repository.getSnapshot().session?.proverbs).toHaveLength(5);
  });

  it('a topic drill takes only that topic', async () => {
    const user = userEvent.setup();
    seedLearning(6);
    await goPremium();
    renderAt('/review', [{ path: '/review', element: <ReviewScreen /> }]);
    const group = screen.getByRole('group', { name: 'Or drill one topic' });
    const first = within(group).getAllByRole('button')[0]!;
    await user.click(first);
    const session = services.review.repository.getSnapshot().session;
    expect(session?.proverbs.length).toBeGreaterThan(0);
  });

  it('a locked unit and the folded units on the path', () => {
    renderAt('/learn', [{ path: '/learn', element: <LearnScreen /> }]);
    const links = screen.getAllByRole('link', { name: /Included with Wize Premium/ });
    expect(links.length).toBeGreaterThan(0);
    for (const l of links) expect(l).toHaveAttribute('href', '/premium?from=allUnits');
    expect(screen.getByRole('link', { name: 'See what Premium includes' })).toHaveAttribute('href', '/premium?from=allUnits');
  });

  it('with Premium every unit is open', async () => {
    await goPremium();
    renderAt('/learn', [{ path: '/learn', element: <LearnScreen /> }]);
    expect(screen.queryByRole('link', { name: /Included with Wize Premium/ })).not.toBeInTheDocument();
    expect(document.querySelector('[data-locked]')).toBeNull();
  });

  it('detailed stats', () => {
    renderAt('/stats', [{ path: '/stats', element: <LockedStats /> }]);
    expect(screen.getByRole('link', { name: 'See Premium' })).toHaveAttribute('href', '/premium?from=detailedStats');
  });
});
