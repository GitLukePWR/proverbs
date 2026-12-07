import { act, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import { ToastProvider } from '../components/Toast';
import { TodayScreen } from './TodayScreen';

function renderAt(path: string) {
  const router = createMemoryRouter([{ path: '/', element: <TodayScreen /> }], { initialEntries: [path] });
  render(
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>,
  );
  return router;
}

const shownDate = () => screen.getByRole('heading', { level: 1 }).querySelector('time')?.getAttribute('datetime');

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
  services.learning.clear();
  services.preferences.update({ welcomeDismissed: true });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Today with the lesson open', () => {
  it('keeps the lesson’s day when midnight passes, until the lesson is closed', () => {
    vi.setSystemTime(new Date(2026, 11, 6, 23, 59, 0));
    renderAt('/?step=practise&lesson=2026-12-06');
    expect(shownDate()).toBe('2026-12-06');
    expect(screen.getByRole('progressbar', { name: 'Lesson progress' })).toBeInTheDocument();
    const question = screen.getByRole('heading', { level: 2 }).textContent;

    // Midnight: Today's clock moves on, but the open lesson stays put.
    act(() => {
      vi.setSystemTime(new Date(2026, 11, 7, 0, 1, 0));
      vi.advanceTimersByTime(3 * 60_000);
    });
    expect(shownDate()).toBe('2026-12-06');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(question ?? '');
  });

  it('shows today when no lesson is open', () => {
    vi.setSystemTime(new Date(2026, 11, 7, 9, 0, 0));
    renderAt('/?step=practise');
    expect(shownDate()).toBe('2026-12-07');
    expect(screen.getByRole('button', { name: 'Start the lesson' })).toBeInTheDocument();
  });
});
