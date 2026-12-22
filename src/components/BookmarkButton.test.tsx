import { act, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { services } from '../app/services';
import { BookmarkButton } from './BookmarkButton';

const show = (proverbId: string) =>
  render(
    <MemoryRouter>
      <BookmarkButton proverbId={proverbId} reference="Proverbs 15:1" />
    </MemoryRouter>,
  ).container;

describe('BookmarkButton', () => {
  it('fills and pops when you save, and simply empties when you remove', () => {
    const container = show('prov-15-1');
    const button = screen.getByRole('button', { name: 'Save Proverbs 15:1' });
    expect(container.querySelector('.animate-pop')).toBeNull();
    act(() => button.click());
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveAccessibleName('Remove Proverbs 15:1 from saved');
    expect(container.querySelector('.animate-pop')).not.toBeNull();
    act(() => button.click());
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(container.querySelector('.animate-pop')).toBeNull();
  });

  it('does not pop again for a proverb saved earlier, once another has been shown', () => {
    const button = (proverbId: string) => (
      <MemoryRouter>
        <BookmarkButton proverbId={proverbId} reference="Proverbs 12:25" />
      </MemoryRouter>
    );
    const { container, rerender } = render(button('prov-12-25'));
    act(() => screen.getByRole('button').click());
    expect(container.querySelector('.animate-pop')).not.toBeNull();
    rerender(button('prov-3-5'));
    rerender(button('prov-12-25'));
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('.animate-pop')).toBeNull();
  });

  it('stays still when the proverb was already saved', () => {
    services.bookmarks.toggle('prov-16-9');
    const container = show('prov-16-9');
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelector('.animate-pop')).toBeNull();
  });
});
