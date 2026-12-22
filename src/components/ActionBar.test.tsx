import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PINNED_ACTIONS_QUERY } from '../platform/layout';
import { ActionBar } from './ActionBar';

/** jsdom has no layout: pretend this is a phone. */
function onPhone() {
  vi.mocked(window.matchMedia).mockImplementation(
    (query: string) => ({ matches: query === PINNED_ACTIONS_QUERY, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn() }) as unknown as MediaQueryList,
  );
}

const bar = () => document.querySelector('[data-action-bar]');
const scene = (
  <main>
    <textarea aria-label="Notes" />
    <ActionBar inlineClassName="inline-look">
      <button type="button">Next</button>
    </ActionBar>
  </main>
);

describe('ActionBar', () => {
  it('stays in the page on a wider screen', () => {
    render(scene);
    expect(bar()).toHaveAttribute('data-action-bar', 'inline');
    expect(bar()).toHaveClass('inline-look');
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('button', { name: 'Next' }));
  });

  it('pins to the bottom on a phone, keeping room for itself in the page and above focused controls', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(81);
    onPhone();
    const { unmount } = render(scene);
    expect(bar()).toHaveAttribute('data-action-bar', 'pinned');
    expect(bar()?.parentElement).toBe(document.body);
    const root = document.documentElement.style;
    expect(root.getPropertyValue('--action-bar-height')).toBe('81px');
    expect(document.documentElement.style.scrollPaddingBottom).toBe('89px');
    unmount();
    expect(root.getPropertyValue('--action-bar-height')).toBe('');
    expect(document.documentElement.style.scrollPaddingBottom).toBe('');
    vi.restoreAllMocks();
  });

  it('returns to the page while a text field has focus, so it never meets the keyboard', () => {
    onPhone();
    render(scene);
    act(() => screen.getByLabelText('Notes').focus());
    expect(bar()).toHaveAttribute('data-action-bar', 'inline');
    expect(document.documentElement.style.scrollPaddingBottom).toBe('');
  });
});
