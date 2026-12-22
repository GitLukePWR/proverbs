import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import { ToastProvider } from '../components/Toast';
import { DEFAULT_PREFERENCES } from '../storage/preferencesStore';
import { ExploreScreen } from './ExploreScreen';

function renderAt(path: string) {
  const user = userEvent.setup();
  const router = createMemoryRouter([{ path: '/explore', element: <ExploreScreen /> }], { initialEntries: [path] });
  render(
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>,
  );
  return { user, router };
}

const empty = () => document.querySelector<HTMLElement>('[data-no-matches]')!;
const studies = () => document.querySelectorAll('[data-studies] > li');

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 22, 9) });
  act(() => services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, focusTopics: [] }));
});
afterEach(() => vi.useRealTimers());

describe('the studies list', () => {
  it('opens as far as its address says, and starts again for a new filter', async () => {
    const { user, router } = renderAt('/explore?show=40');
    expect(studies()).toHaveLength(40);
    expect(screen.getByText('40 of 108 shown')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show more studies' }));
    expect(router.state.location.search).toBe('?show=60');
    expect(within(studies()[40] as HTMLElement).getByRole('link')).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Speech' }));
    expect(router.state.location.search).toBe('?topic=speech');
  });
});

describe('a search with no matches', () => {
  it('offers topics and today’s chapter, and a topic clears the search', async () => {
    const { user, router } = renderAt('/explore?q=zebra');
    expect(empty()).toHaveTextContent('No guided studies match “zebra”.');
    expect(within(empty()).getByRole('link', { name: 'Read Proverbs 22' })).toHaveAttribute('href', '/explore/chapter/22');
    await user.click(within(empty()).getByRole('button', { name: 'Speech' }));
    expect(router.state.location.search).toBe('?topic=speech');
    expect(studies().length).toBeGreaterThan(0);
    // Focus is on the topic now in use, not lost with the button.
    expect(screen.getByRole('button', { name: 'Speech' })).toHaveFocus();
  });

  it('suggests the user’s own focus areas first', () => {
    act(() => services.preferences.update({ focusTopics: ['money', 'justice'] }));
    renderAt('/explore?q=zebra');
    expect(within(within(empty()).getByRole('group')).getAllByRole('button').map((b) => b.textContent)).toEqual(['Money', 'Justice']);
  });

  it('still has topics to offer when the only focus area is the topic searched', () => {
    act(() => services.preferences.update({ focusTopics: ['money'] }));
    renderAt('/explore?q=zebra&topic=money');
    expect(within(within(empty()).getByRole('group')).getAllByRole('button').map((b) => b.textContent)).toEqual(['Speech', 'Emotions', 'Work']);
  });

  it('offers the matches in other topics when only the topic is in the way', async () => {
    const { user, router } = renderAt('/explore?q=sluggard&topic=justice');
    const button = within(empty()).getByRole('button', { name: /^See \d+ (study|studies) in other topics$/ });
    const count = Number(/\d+/.exec(button.textContent)![0]);
    await user.click(button);
    expect(router.state.location.search).toBe('?q=sluggard');
    expect(screen.getByText(new RegExp(`^${count} of 108 studies`))).toBeInTheDocument();
  });
});
