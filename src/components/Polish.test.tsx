import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import type { JournalEntry } from '../domain/types';
import { JournalEntryScreen } from '../screens/JournalEntryScreen';
import { JournalScreen } from '../screens/JournalScreen';
import { forgetSessionSteps, TodayScreen } from '../screens/TodayScreen';
import { DEFAULT_PREFERENCES } from '../storage/preferencesStore';
import { RelatedProverbs } from './RelatedProverbs';
import { ScreenSkeleton, skeletonFor, Splash } from './Skeleton';
import { ToastProvider } from './Toast';

/** jsdom has no layout: pretend the screen is wide (64rem and up) or not. */
function setWide(wide: boolean) {
  vi.mocked(window.matchMedia).mockImplementation(
    (query: string) =>
      ({
        matches: wide && query.includes('min-width: 64rem'),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(() => false),
      }) as unknown as MediaQueryList,
  );
}

function entry(id: string, proverbId: string, reference: string, day: string, reflect: string): JournalEntry {
  return {
    id,
    proverbId,
    proverbReference: reference,
    snapshot: { text: 'A gentle answer turns away wrath.', translationId: 'web', prompts: { understand: 'u', reflect: 'r', act: 'a' } },
    dailyDate: day,
    writtenOn: day,
    createdAt: `${day}T08:00:00.000Z`,
    updatedAt: `${day}T08:00:00.000Z`,
    answers: { understand: '', reflect, act: '' },
    notes: '',
  };
}

function renderJournal(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/journal', element: <JournalScreen /> },
      { path: '/journal/:id', element: <JournalEntryScreen /> },
    ],
    { initialEntries: [path] },
  );
  render(
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>,
  );
  return router;
}

describe('skeletons and splash', () => {
  it('picks a skeleton shaped like the screen on its way', () => {
    expect(skeletonFor('/journal')).toBe('list');
    expect(skeletonFor('/journal/je_1')).toBe('list');
    expect(skeletonFor('/explore')).toBe('list');
    expect(skeletonFor('/proverb/prov-15-1')).toBe('study');
    expect(skeletonFor('/learn')).toBe('path');
    expect(skeletonFor('/progress')).toBe('grid');
    expect(skeletonFor('/settings')).toBe('page');
  });

  it.each(['page', 'list', 'study', 'path', 'grid'] as const)('the %s skeleton tells screen readers it is loading, and hides its shapes', (variant) => {
    const { container } = render(<ScreenSkeleton variant={variant} />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(container.querySelector('[data-skeleton] > [aria-hidden]')).not.toBeNull();
  });

  it('the splash is busy, names Wize for screen readers and keeps its artwork decorative', () => {
    const { container } = render(<Splash />);
    expect(screen.getByRole('status')).toHaveTextContent('Opening Wize');
    expect(container.querySelector('.wize-splash')).toHaveAttribute('aria-busy', 'true');
    for (const el of container.querySelectorAll('.wize-splash-mark, .wize-splash-line')) expect(el).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('related proverbs', () => {
  it('links to three related studies and says why each is related', () => {
    render(
      <RouterProviderFor>
        <RelatedProverbs proverbId="prov-15-1" />
      </RouterProviderFor>,
    );
    const section = screen.getByRole('region', { name: 'Read alongside' });
    const links = within(section).getAllByRole('link');
    expect(links).toHaveLength(3);
    for (const link of links) {
      expect(link.getAttribute('href')).toMatch(/^\/proverb\/prov-/);
      expect(link).not.toHaveAttribute('href', '/proverb/prov-15-1');
      expect(link.textContent).toMatch(/Also on|A similar thought/);
    }
  });

  it('renders nothing for an unknown study', () => {
    const { container } = render(
      <RouterProviderFor>
        <RelatedProverbs proverbId="no-such-study" />
      </RouterProviderFor>,
    );
    expect(container.querySelector('section')).toBeNull();
  });
});

function RouterProviderFor({ children }: { children: React.ReactNode }) {
  const router = createMemoryRouter([{ path: '/', element: children }]);
  return <RouterProvider router={router} />;
}

describe('Today on a wide screen', () => {
  function renderToday(path: string) {
    const router = createMemoryRouter([{ path: '/', element: <TodayScreen /> }], { initialEntries: [path] });
    render(
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>,
    );
  }
  beforeEach(() => {
    forgetSessionSteps();
    services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, welcomeDismissed: true });
  });

  it('keeps the proverb beside the session on every step, rendered once', () => {
    setWide(true);
    renderToday('/?step=reflect');
    const aside = screen.getByRole('complementary', { name: 'Proverb of the day' });
    expect(within(aside).getByRole('article')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });

  it('on a phone, shows the proverb in the Read step only', () => {
    setWide(false);
    renderToday('/?step=reflect');
    expect(screen.queryByRole('complementary')).toBeNull();
  });

  it('on a phone, keeps the proverb’s words in view while reflecting', () => {
    setWide(false);
    renderToday('/?step=reflect');
    expect(screen.getByRole('figure', { name: /the words you are reflecting on/ })).toBeInTheDocument();
    expect(screen.queryByRole('article')).toBeNull();
  });

  it('gives an open lesson the whole screen: no proverb, day heading or steps, and still one page heading', () => {
    setWide(true);
    renderToday('/?step=practise&lesson=open');
    expect(screen.queryByRole('complementary')).toBeNull();
    expect(screen.queryByRole('navigation', { name: 'Session steps' })).toBeNull();
    expect(screen.queryByRole('navigation', { name: 'Change day' })).toBeNull();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: /^Today’s lesson, / })).toBeInTheDocument();
  });
});

describe('journal on a wide screen', () => {
  beforeEach(() => {
    services.journal.save(entry('je_new', 'prov-15-1', 'Proverbs 15:1', '2026-12-07', 'Kept my voice low.'));
    services.journal.save(entry('je_old', 'prov-18-21', 'Proverbs 18:21', '2026-12-01', 'Chose kind words.'));
  });

  it('on a phone, shows the list only', () => {
    setWide(false);
    renderJournal('/journal');
    expect(screen.getByRole('heading', { level: 1, name: 'Your reflections' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Open reflection' })).toBeNull();
  });

  it('opens the newest entry beside the list, marked as current', () => {
    setWide(true);
    renderJournal('/journal');
    const pane = screen.getByRole('region', { name: 'Open reflection' });
    expect(within(pane).getByRole('heading', { level: 2, name: 'Proverbs 15:1' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Proverbs 15:1/, current: 'page' })).toBeInTheDocument();
    // Still one page heading.
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('opens the entry in the address beside the list', () => {
    setWide(true);
    renderJournal('/journal/je_old');
    const pane = screen.getByRole('region', { name: 'Open reflection' });
    expect(within(pane).getByRole('heading', { level: 2, name: 'Proverbs 18:21' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Proverbs 18:21/, current: 'page' })).toBeInTheDocument();
  });

  it('explains an empty pane when the filters match nothing', () => {
    setWide(true);
    renderJournal('/journal?month=1999-01');
    expect(screen.getByText('No reflections match those filters.')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Open reflection' })).getByText('Nothing to show here')).toBeInTheDocument();
  });

  it('after a delete, keeps the filters and puts focus on the list', async () => {
    setWide(false);
    const router = renderJournal('/journal/je_old?month=2026-12');
    fireEvent.click(screen.getByRole('button', { name: /Delete this entry/ }));
    fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Delete' }), { detail: 1 }); // a tap: by keyboard, focus goes to Undo
    await waitFor(() => expect(router.state.location.pathname).toBe('/journal'));
    expect(router.state.location.search).toBe('?month=2026-12');
    await waitFor(() => expect(document.activeElement).toBe(document.getElementById('journal-entries-heading')));
  });

  it('an entry that no longer exists says so with a page heading', () => {
    setWide(true);
    renderJournal('/journal/je_missing');
    expect(screen.getByRole('heading', { level: 1, name: 'Entry not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to journal' })).toHaveAttribute('href', '/journal');
  });
});
