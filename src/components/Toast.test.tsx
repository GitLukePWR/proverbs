import { act, fireEvent, render, screen } from '@testing-library/react';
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

  it('never lets a celebration take Undo away, and keeps it while it is focused', () => {
    render(
      <ToastProvider>
        <Grab />
      </ToastProvider>,
    );
    act(() => show('Entry deleted', { label: 'Undo', onClick: () => show('Entry restored') }, { duration: 10_000 }));
    act(() => show('New outfit unlocked: Morning scarf', { label: 'See it', onClick: () => {} }, { icon: 'award' }));
    act(() => vi.advanceTimersByTime(9000));
    const undo = screen.getByRole('button', { name: 'Undo' });
    act(() => undo.focus());
    act(() => vi.advanceTimersByTime(60_000));
    expect(undo).toBeInTheDocument();
    // What the action says stays up in its place, then the celebration has its turn.
    act(() => undo.click());
    expect(screen.getByRole('status')).toHaveTextContent('Entry restored');
    act(() => vi.advanceTimersByTime(2800));
    expect(screen.getByRole('status')).toHaveTextContent('New outfit unlocked');
  });
  it('keeps a focused action when the pointer passes over it, until focus leaves too', () => {
    render(
      <ToastProvider>
        <Grab />
      </ToastProvider>,
    );
    act(() => show('Entry deleted', { label: 'Undo', onClick: () => {} }, { duration: 10_000, focusAction: true }));
    const undo = screen.getByRole('button', { name: 'Undo' });
    expect(undo).toHaveFocus();
    fireEvent.pointerEnter(undo.parentElement!);
    fireEvent.pointerLeave(undo.parentElement!);
    act(() => vi.advanceTimersByTime(60_000));
    expect(undo).toBeInTheDocument();
    act(() => undo.blur());
    act(() => vi.advanceTimersByTime(10_000));
    expect(undo).not.toBeInTheDocument();
  });
});
