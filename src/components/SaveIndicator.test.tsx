import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SaveIndicator, SaveProblem } from './SaveIndicator';

const AT = '2026-12-21T09:30:00.000Z';

describe('SaveIndicator', () => {
  it('stays still for writing that was already saved', () => {
    const { container } = render(<SaveIndicator status="saved" savedAt={AT} />);
    expect(screen.getByRole('status')).toHaveTextContent(/Saved on this device/);
    expect(container.querySelector('.animate-fade, .animate-tick')).toBeNull();
  });

  it('fades each change in and settles the tick, inside one lasting status', () => {
    const { container, rerender } = render(<SaveIndicator status="idle" />);
    const status = screen.getByRole('status');
    rerender(<SaveIndicator status="pending" />);
    expect(status).toHaveTextContent('Saving…');
    expect(container.querySelector('.animate-fade')).not.toBeNull();
    rerender(<SaveIndicator status="saved" savedAt={AT} />);
    expect(screen.getByRole('status')).toBe(status);
    expect(container.querySelector('.animate-tick')).not.toBeNull();
  });

  it('keeps a failed save short above the words and explains it below them', () => {
    const { rerender } = render(<SaveProblem status="saved" />);
    expect(screen.queryByRole('alert')).toBeNull();
    rerender(
      <>
        <SaveIndicator status="error" />
        <SaveProblem status="error" />
      </>,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Not saved yet. Trying again.');
    expect(screen.getByRole('alert')).toHaveTextContent(/storage is full or blocked\. Keep this tab open/);
  });
});
