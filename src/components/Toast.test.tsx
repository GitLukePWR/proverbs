import { act, render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider, useToast } from './Toast';

const grabbed: { show: ReturnType<typeof useToast> | null } = { show: null };
function Grab() {
  const toast = useToast();
  useEffect(() => {
    grabbed.show = toast;
  }, [toast]);
  return null;
}
const show: ReturnType<typeof useToast> = (...args) => grabbed.show?.(...args);

describe('ToastProvider', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('lets a second celebration wait its turn instead of replacing the first', () => {
    render(
      <ToastProvider>
        <Grab />
      </ToastProvider>,
    );
    act(() => show('Achievement reached: First steps', { label: 'See it', onClick: () => {} }, { icon: 'award' }));
    act(() => show('New outfit unlocked: Morning scarf', { label: 'See it', onClick: () => {} }, { icon: 'award' }));
    expect(screen.getByRole('status')).toHaveTextContent('Achievement reached: First steps');
    act(() => vi.advanceTimersByTime(6000));
    expect(screen.getByRole('status')).toHaveTextContent('New outfit unlocked: Morning scarf');
    act(() => vi.advanceTimersByTime(6000));
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('replaces an ordinary toast as before', () => {
    render(
      <ToastProvider>
        <Grab />
      </ToastProvider>,
    );
    act(() => show('Saved'));
    act(() => show('Copied'));
    expect(screen.getByRole('status')).toHaveTextContent('Copied');
    act(() => vi.advanceTimersByTime(2800));
    expect(screen.getByRole('status')).toHaveTextContent('');
  });
});
