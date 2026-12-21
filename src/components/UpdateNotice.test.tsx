import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from './Toast';
import { UpdateNotice } from './UpdateNotice';

// Stand in for the service worker: tests decide when an update is ready.
let announce: ((apply: () => void) => void) | null = null;
vi.mock('../platform/serviceWorker', () => ({
  onUpdateReady: (listener: (apply: () => void) => void) => {
    announce = listener;
    return () => {
      announce = null;
    };
  },
}));

function setup() {
  const user = userEvent.setup();
  render(
    <ToastProvider>
      <UpdateNotice />
    </ToastProvider>,
  );
  return { user };
}

describe('UpdateNotice', () => {
  beforeEach(() => {
    announce = null;
  });

  it('shows nothing until a new version is ready', () => {
    setup();
    await waitFor(() => expect(screen.getByRole('status')).toBeEmptyDOMElement());
  });

  it('announces a ready update politely and refreshes on request', async () => {
    const { user } = setup();
    const apply = vi.fn();
    act(() => announce?.(apply));

    expect(screen.getByRole('status')).toHaveTextContent('A new version of Wize is ready');
    await user.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(apply).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.getByRole('status')).toBeEmptyDOMElement());
  });

  it('stays until dismissed, rather than timing out', async () => {
    vi.useFakeTimers();
    try {
      setup();
      act(() => announce?.(vi.fn()));
      act(() => vi.advanceTimersByTime(60_000));
      expect(screen.getByRole('status')).toHaveTextContent('A new version of Wize is ready');
    } finally {
      vi.useRealTimers();
    }
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    await waitFor(() => expect(screen.getByRole('status')).toBeEmptyDOMElement());
  });
});
