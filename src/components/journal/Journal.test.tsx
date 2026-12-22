import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../../app/services';
import type { JournalEntry } from '../../domain/types';
import { JournalEntryScreen } from '../../screens/JournalEntryScreen';
import { JournalScreen } from '../../screens/JournalScreen';
import { ReflectionJournal } from '../ReflectionJournal';
import { getProverb } from '../../content/library';
import { useJournalEntries } from '../../hooks/useStores';
import { ToastProvider } from '../Toast';
import { resetJournalVisit } from './journalVisit';

function entry(id: string, patch: Partial<JournalEntry> = {}): JournalEntry {
  const day = patch.dailyDate ?? '2026-12-01';
  return {
    id,
    proverbId: 'prov-15-1',
    proverbReference: 'Proverbs 15:1',
    snapshot: { text: 'A gentle answer turns away wrath.', translationId: 'web', prompts: { understand: 'What does it say?', reflect: 'Where does it touch you?', act: 'What will you try?' } },
    dailyDate: day,
    writtenOn: day,
    createdAt: `${day}T08:00:00.000Z`,
    updatedAt: `${day}T08:00:00.000Z`,
    answers: { understand: '', reflect: 'I answered too fast.', act: 'Pause first.' },
    notes: '',
    ...patch,
  };
}

function open(path: string) {
  const router = createMemoryRouter(
    [
      { path: '/journal', element: <JournalScreen /> },
      { path: '/journal/:id', element: <JournalEntryScreen /> },
      { path: '/other', element: <h1>Elsewhere</h1> },
    ],
    { initialEntries: [path] },
  );
  render(
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>,
  );
  return { router, user: userEvent.setup() };
}

/** Set the layout to wide or narrow, and turn it later with the returned function. */
function layout(wide: boolean) {
  const listeners = new Set<() => void>();
  let now = wide;
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        get matches() {
          return query.includes('min-width') && now;
        },
        media: query,
        addEventListener: (_: string, l: () => void) => listeners.add(l),
        removeEventListener: (_: string, l: () => void) => listeners.delete(l),
      }) as unknown as MediaQueryList,
  );
  return (next: boolean) =>
    act(() => {
      now = next;
      listeners.forEach((l) => l());
    });
}

const editButton = () => screen.getByRole('button', { name: 'Edit this reflection' });

beforeEach(() => {
  services.journal.clear();
  resetJournalVisit();
});
afterEach(() => vi.restoreAllMocks());

describe('a past entry', () => {
  it('opens for reading: only what was written, no form', () => {
    services.journal.save(entry('je_a'));
    open('/journal/je_a');
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.getByText('What you wrote')).toBeInTheDocument();
    expect(screen.queryByText(/Sit with it/)).toBeNull();
    expect(screen.getByText('I answered too fast.')).toBeInTheDocument();
    expect(screen.getByText('Where does it touch you?')).toBeInTheDocument();
    expect(screen.queryByText('What does it say?')).toBeNull();
    expect(screen.queryByText('Notes')).toBeNull();
    expect(document.body).toHaveFocus();
  });

  it('Edit opens every question at the first answer written, and Done saves and returns to reading', async () => {
    services.journal.save(entry('je_b'));
    const { user } = open('/journal/je_b');
    await user.click(editButton());
    expect(screen.getAllByRole('textbox')).toHaveLength(4);
    expect(screen.getByText('What you wrote')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /^Reflect/ })).toHaveFocus();
    await user.keyboard(' I will listen.');
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.getByText('I answered too fast. I will listen.')).toBeInTheDocument();
    expect(services.journal.get('je_b')?.answers.reflect).toBe('I answered too fast. I will listen.');
    expect(editButton()).toHaveFocus();
  });

  it('Done without a change leaves the entry exactly as it was', async () => {
    const before = entry('je_c');
    services.journal.save(before);
    const { user } = open('/journal/je_c');
    await user.click(editButton());
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(services.journal.get('je_c')).toEqual(before);
  });

  it('Done never leaves the editor while the words are not saved', async () => {
    services.journal.save(entry('je_d'));
    const { user } = open('/journal/je_d');
    await user.click(editButton());
    const save = vi.spyOn(services.journal, 'save').mockImplementation(() => {
      throw new Error('full');
    });
    await user.keyboard(' More.');
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByRole('textbox', { name: /^Reflect/ })).toHaveValue('I answered too fast. More.');
    save.mockRestore();
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getByText('I answered too fast. More.')).toBeInTheDocument();
  });

  it('an entry cleared of everything says so, and can still be edited', () => {
    services.journal.save(entry('je_e', { answers: { understand: '', reflect: '', act: '' } }));
    open('/journal/je_e');
    expect(screen.getByText(/Nothing is written here now/)).toBeInTheDocument();
    expect(editButton()).toBeInTheDocument();
  });
});

describe('an open editor', () => {
  const reflect = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: /^Reflect/ });
  const pause = () => act(() => new Promise((r) => setTimeout(r, 20)));

  it.each([
    ['/journal/je_t', true],
    ['/journal/je_t', false],
    ['/journal', true],
  ])('stays open at the same caret when the tablet is turned (%s, wide %s)', async (path, wide) => {
    services.journal.save(entry('je_t'));
    const turn = layout(wide);
    const { user } = open(path);
    await user.click(editButton());
    await user.type(screen.getByRole('textbox', { name: /^Act/ }), ' And breathe.');
    screen.getByRole<HTMLTextAreaElement>('textbox', { name: /^Act/ }).setSelectionRange(3, 3);
    turn(!wide);
    const moved = await screen.findByRole<HTMLTextAreaElement>('textbox', { name: /^Act/ });
    await waitFor(() => expect(moved).toHaveFocus());
    expect(moved).toHaveValue('Pause first. And breathe.');
    await waitFor(() => expect(moved.selectionStart).toBe(3));
  });

  it('stays open when its own card is tapped, and closes for another', async () => {
    services.journal.save(entry('je_t', { dailyDate: '2026-12-05' }));
    services.journal.save(entry('je_t2', { proverbReference: 'Proverbs 18:21' }));
    layout(true);
    const { user, router } = open('/journal');
    await user.click(editButton());
    await user.click(screen.getByRole('link', { name: /Proverbs 15:1/ }));
    expect(router.state.location.pathname).toBe('/journal/je_t');
    await waitFor(() => expect(reflect()).toHaveValue('I answered too fast.'));
    await pause();
    await user.click(screen.getByRole('link', { name: /Proverbs 18:21/ }));
    expect(screen.queryByRole('textbox', { name: /^Reflect/ })).toBeNull();
  });

  it('is over once the journal is left: the entry opens for reading again', async () => {
    services.journal.save(entry('je_t'));
    const { user, router } = open('/journal/je_t');
    await user.click(editButton());
    await act(() => router.navigate('/other'));
    await pause();
    await act(() => router.navigate('/journal/je_t'));
    expect(editButton()).toBeInTheDocument();
    expect(document.body).toHaveFocus();
  });

  it('stays open while the only entry is cleared to be rewritten', async () => {
    services.journal.save(entry('je_t', { answers: { understand: '', reflect: 'Old.', act: '' } }));
    layout(true);
    const { user } = open('/journal');
    await user.click(editButton());
    const field = reflect();
    await user.clear(field);
    await waitFor(() => expect(services.journal.get('je_t')?.answers.reflect).toBe(''), { timeout: 2000 });
    expect(reflect()).toBe(field);
    await user.type(field, 'New.');
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.getAllByText('New.').length).toBeGreaterThan(0);
  });
});

describe('one entry open in two tabs', () => {
  const proverb = getProverb('prov-15-1')!;
  /** An editor that follows the store, as the screens do. */
  function Editor() {
    return <ReflectionJournal proverb={proverb} entry={useJournalEntries()[0]} dailyDate="2026-12-01" />;
  }
  const show = () => {
    render(
      <ToastProvider>
        <Editor />
      </ToastProvider>,
    );
    return userEvent.setup();
  };
  const reflect = () => screen.getByRole('textbox', { name: /^Reflect/ });
  const otherTab = (words: string) => entry('je_tab', { answers: { understand: '', reflect: words, act: '' }, updatedAt: new Date().toISOString() });
  /** Written straight to storage: this tab has not heard of it yet. */
  const writeUnheard = (e: JournalEntry) => localStorage.setItem('wize.journal', JSON.stringify({ version: 1, data: { [e.id]: e } }));

  it('an untouched editor keeps following the other tab, so later typing loses nothing', async () => {
    const user = show();
    act(() => services.journal.save(otherTab('First words.')));
    expect(reflect()).toHaveValue('First words.');
    act(() => services.journal.save(otherTab('First words. Second paragraph.')));
    expect(reflect()).toHaveValue('First words. Second paragraph.');
    await user.type(reflect(), ' More from A.');
    await user.tab();
    act(() => services.journal.save(otherTab('First words. Second paragraph. More from A. And B.')));
    expect(reflect()).toHaveValue('First words. Second paragraph. More from A. And B.');
    expect(services.journal.list()).toHaveLength(1);
  });

  it('words typed in both are both kept, even before this tab hears of the other’s', async () => {
    services.journal.save(otherTab('First words.'));
    const user = show();
    await user.type(reflect(), ' From A.');
    writeUnheard({ ...otherTab('First words. From B.'), notes: 'B’s note' });
    await user.tab();
    expect(reflect()).toHaveValue('First words. From B.\n\nFrom A.');
    expect(services.journal.get('je_tab')).toMatchObject({ answers: { reflect: 'First words. From B.\n\nFrom A.' }, notes: 'B’s note' });
  });

  /** Today's own editor, which stays open when the entry goes. */
  const typeAfterDelete = async () => {
    services.journal.save(otherTab('First words.'));
    const user = show();
    let removed: JournalEntry | undefined;
    act(() => void (removed = services.journal.remove('je_tab')));
    await user.type(reflect(), ' From A.');
    await user.tab();
    return { user, removed: removed! };
  };
  const stored = () => services.journal.list().map((e) => e.answers.reflect).sort();

  it('words typed after the other tab deletes it are kept, as an entry of their own', async () => {
    const { user } = await typeAfterDelete();
    expect(stored()).toEqual(['First words. From A.']);
    expect(services.journal.get('je_tab')).toBeUndefined();
    expect(document.querySelector('[data-save-status="saved"]')).toBeInTheDocument();
    await user.type(reflect(), ' And more.');
    await user.tab();
    expect(stored()).toEqual(['First words. From A. And more.']);
  });

  it('and Undo in the other tab brings the old entry back beside them', async () => {
    const { removed } = await typeAfterDelete();
    act(() => void services.journal.restore(removed));
    expect(services.journal.get('je_tab')).toEqual(removed);
    expect(stored()).toEqual(['First words.', 'First words. From A.']);
  });

  it('clearing it after the other tab deletes it leaves nothing behind', async () => {
    services.journal.save(otherTab('First words.'));
    const user = show();
    act(() => void services.journal.remove('je_tab'));
    await user.clear(reflect());
    await user.tab();
    expect(services.journal.list()).toEqual([]);
    expect(document.querySelector('[data-save-status="pending"]')).toBeNull();
  });
});

describe('deleting an entry', () => {
  async function deleteOpen(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getByRole('button', { name: 'Delete this entry' }));
    expect(screen.queryByText(/can’t be undone/)).toBeNull();
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Delete' }));
  }

  it('Undo puts back the identical entry, with its plan answer, and focus on its card', async () => {
    const before = entry('je_u', { followThrough: { outcome: 'partly', on: '2026-12-02' }, notes: 'Two\n\nlines' });
    services.journal.save(before);
    services.journal.save(entry('je_keep', { dailyDate: '2026-12-03' }));
    const { user } = open('/journal/je_u');
    await deleteOpen(user);
    expect(services.journal.get('je_u')).toBeUndefined();
    expect(screen.getByRole('status')).toHaveTextContent('Entry deleted');
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(services.journal.get('je_u')).toEqual(before);
    expect(services.journal.get('je_keep')).toBeDefined();
    expect(screen.getByRole('status')).toHaveTextContent('Entry restored');
    await waitFor(() => expect(document.activeElement).toHaveAttribute('href', '/journal/je_u'));
  });

  it('by keyboard, focus goes to Undo', async () => {
    services.journal.save(entry('je_k'));
    services.journal.save(entry('je_k2', { dailyDate: '2026-12-03' }));
    const { user, router } = open('/journal/je_k');
    screen.getByRole('button', { name: 'Delete this entry' }).focus();
    await user.keyboard('{Enter}');
    act(() => within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Delete' }).focus());
    await user.keyboard('{Enter}');
    await waitFor(() => expect(router.state.location.pathname).toBe('/journal'));
    expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(services.journal.get('je_k')).toBeDefined();
  });

  it.each(['/journal', '/journal/je_only'])('of the only entry puts focus on the page heading (%s)', async (path) => {
    services.journal.save(entry('je_only'));
    layout(true);
    const { user } = open(path);
    await deleteOpen(user);
    await screen.findByText('Nothing written yet');
    await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: 'Your reflections' })).toHaveFocus());
  });

  it('Undo still works after leaving the journal', async () => {
    const before = entry('je_v');
    services.journal.save(before);
    const { user, router } = open('/journal/je_v');
    await deleteOpen(user);
    await act(() => router.navigate('/other'));
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(services.journal.get('je_v')).toEqual(before);
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Elsewhere' })).toHaveFocus());
  });

  it('Undo leaves what was written since alone', async () => {
    services.journal.save(entry('je_w'));
    const { user } = open('/journal/je_w');
    await deleteOpen(user);
    const newer = entry('je_w', { answers: { understand: '', reflect: 'Newer words.', act: '' } });
    act(() => services.journal.save(newer));
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(services.journal.get('je_w')).toEqual(newer);
    expect(screen.getByRole('status')).toHaveTextContent('already in your journal');
  });

  it('offers Undo again when the entry could not be restored', async () => {
    services.journal.save(entry('je_x'));
    const { user } = open('/journal/je_x');
    await deleteOpen(user);
    const restore = vi.spyOn(services.journal, 'restore').mockImplementationOnce(() => {
      throw new Error('full');
    });
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('status')).toHaveTextContent('Couldn’t restore it');
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(restore).toHaveBeenCalledTimes(2);
    expect(services.journal.get('je_x')).toBeDefined();
  });

  it('a blank editor for that day takes the restored entry up, rather than starting a second one', async () => {
    const proverb = getProverb('prov-15-1')!;
    const back = entry('je_y');
    const editor = (e: JournalEntry | undefined) => (
      <ToastProvider>
        <ReflectionJournal proverb={proverb} entry={e} dailyDate="2026-12-01" compact />
      </ToastProvider>
    );
    const user = userEvent.setup();
    const { rerender } = render(editor(undefined));
    services.journal.restore(back);
    rerender(editor(back));
    expect(screen.getByRole('textbox', { name: /^Act/ })).toHaveValue('Pause first.');
    await user.type(screen.getByRole('textbox', { name: /^Reflect/ }), ' Again.');
    await user.tab();
    expect(services.journal.list()).toHaveLength(1);
    expect(services.journal.get('je_y')?.answers).toEqual({ understand: '', reflect: 'I answered too fast. Again.', act: 'Pause first.' });
  });

  it('writing already under way for that day stays, beside the restored entry', async () => {
    const proverb = getProverb('prov-15-1')!;
    const back = entry('je_z');
    const editor = (e: JournalEntry | undefined) => (
      <ToastProvider>
        <ReflectionJournal proverb={proverb} entry={e} dailyDate="2026-12-01" />
      </ToastProvider>
    );
    const user = userEvent.setup();
    const { rerender } = render(editor(undefined));
    await user.type(screen.getByRole('textbox', { name: /^Reflect/ }), 'New words.');
    services.journal.restore(back);
    rerender(editor(back));
    await user.tab();
    expect(screen.getByRole('textbox', { name: /^Reflect/ })).toHaveValue('New words.');
    expect(services.journal.get('je_z')).toEqual(back);
    expect(services.journal.list().map((e) => e.answers.reflect).sort()).toEqual(['I answered too fast.', 'New words.']);
  });
});

describe('finding an entry', () => {
  const day = (i: number) => `2026-${i % 2 ? '11' : '12'}-${String(i + 1).padStart(2, '0')}`;
  function fill(count: number) {
    for (let i = 0; i < count; i++) {
      services.journal.save(entry(`je_f${i}`, { dailyDate: day(i), ...(i % 3 ? {} : { proverbId: 'prov-18-21', proverbReference: 'Proverbs 18:21' }) }));
    }
  }
  const month = () => screen.queryByRole('combobox', { name: 'Filter by month' });
  const proverb = () => screen.queryByRole('combobox', { name: 'Filter by proverb' });
  const search = () => screen.getByRole('searchbox', { name: 'Search your journal' });

  it('keeps search alone until there are enough entries to filter', () => {
    fill(7);
    open('/journal');
    expect(search()).toBeInTheDocument();
    expect(month()).toBeNull();
    expect(proverb()).toBeNull();
    act(() => services.journal.save(entry('je_f7', { dailyDate: day(7) })));
    expect(month()).toBeInTheDocument();
    expect(proverb()).toBeInTheDocument();
  });

  it('never hides a filter in use, and keeps it in place once it is cleared', async () => {
    fill(2);
    const { user } = open('/journal?month=2026-12');
    expect(month()).toHaveValue('2026-12');
    expect(proverb()).toBeNull();
    await user.selectOptions(month()!, '');
    expect(month()).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Your plan:\s*Pause first/ })).toHaveLength(2);
  });

  describe('opened from Profile’s “How did it go?”', () => {
    const plan = () => screen.getByRole('region', { name: 'Your plan' });
    const arrive = async (from: ReturnType<typeof open>, state: object | null = { toPlan: true }) => act(() => from.router.navigate('/journal/je_a', { state }));

    it.each([false, true])('brings the question into view and focuses it (wide: %s)', async (wide) => {
      services.journal.save(entry('je_a'));
      layout(wide);
      const view = open('/other');
      await arrive(view);
      expect(plan()).toHaveFocus();
      expect(Element.prototype.scrollIntoView).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ block: 'nearest' }));
      expect(vi.mocked(Element.prototype.scrollIntoView).mock.contexts[0]).toBe(plan());

      // Answering stays put, and coming back to the entry keeps its place.
      await view.user.click(within(plan()).getByRole('button', { name: 'Partly' }));
      await act(() => view.router.navigate('/other'));
      await act(() => view.router.navigate(-1));
      expect(plan()).toBeInTheDocument();
      expect(Element.prototype.scrollIntoView).toHaveBeenCalledOnce();
    });

    it('coming back to a plan still unanswered keeps the place it was left at', async () => {
      services.journal.save(entry('je_a'));
      const view = open('/other');
      await arrive(view);
      await act(() => view.router.navigate('/other'));
      await act(() => view.router.navigate(-1));
      expect(plan()).not.toHaveFocus();
      expect(Element.prototype.scrollIntoView).toHaveBeenCalledOnce();
    });

    it('opens at the top from anywhere else, and once the plan is answered', async () => {
      services.journal.save(entry('je_a'));
      const view = open('/other');
      await arrive(view, null);
      expect(plan()).not.toHaveFocus();
      act(() => services.journal.save(entry('je_a', { followThrough: { outcome: 'tried', on: '2026-12-02' } })));
      await act(() => view.router.navigate('/other'));
      await arrive(view);
      expect(plan()).not.toHaveFocus();
      expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    });
  });

  it('keeps a filter that was shown when an entry is opened', async () => {
    fill(3);
    layout(true);
    const { user, router } = open('/journal?month=2026-12');
    await user.selectOptions(month()!, '');
    await user.click(document.querySelector<HTMLElement>('a[href="/journal/je_f1"]')!);
    expect(router.state.location.pathname).toBe('/journal/je_f1');
    expect(month()).toBeInTheDocument();
  });

  it('shows the month in use even when it has no entries left', () => {
    fill(2);
    open('/journal?month=2026-10');
    expect(month()).toHaveValue('2026-10');
  });

  it('a search with no matches says so and clears from the message', async () => {
    fill(2);
    const { user } = open('/journal');
    await user.type(search(), 'zzzz');
    const message = screen.getByText('No reflections match that search.');
    await user.click(within(message.parentElement!).getByRole('button', { name: 'Clear search' }));
    expect(search()).toHaveValue('');
    expect(screen.queryByText(/No reflections match/)).toBeNull();
    expect(document.getElementById('journal-entries-heading')).toHaveFocus();
  });
});
