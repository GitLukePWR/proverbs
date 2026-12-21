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
import { ToastProvider } from '../Toast';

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

const editButton = () => screen.getByRole('button', { name: 'Edit this reflection' });

beforeEach(() => services.journal.clear());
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
