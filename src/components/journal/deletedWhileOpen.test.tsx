import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { services } from '../../app/services';
import { ReflectionJournal } from '../ReflectionJournal';
import { getProverb } from '../../content/library';
import { useJournalEntries } from '../../hooks/useStores';
import { ToastProvider } from '../Toast';
import type { JournalEntry } from '../../domain/types';

/** An editor left open while its entry is deleted: nothing typed since is lost, and nothing deleted comes back. */
const e: JournalEntry = { id: 'je_1', proverbId: 'prov-15-1', proverbReference: 'Proverbs 15:1', snapshot: { text: 't', translationId: 'web', prompts: { understand: 'a', reflect: 'b', act: 'c' } }, dailyDate: '2026-12-01', writtenOn: '2026-12-01', createdAt: '2026-12-01T08:00:00.000Z', updatedAt: '2026-12-01T08:00:00.000Z', answers: { understand: '', reflect: 'First.', act: '' }, notes: '' };
function Editor() { return <ReflectionJournal proverb={getProverb('prov-15-1')!} entry={useJournalEntries()[0]} dailyDate="2026-12-01" />; }
const show = () => render(<ToastProvider><Editor /></ToastProvider>);
const type = (v: string) => fireEvent.change(screen.getByRole('textbox', { name: /^Reflect/ }), { target: { value: v } });
const words = () => services.journal.list().map((x) => x.answers.reflect);
beforeEach(() => { vi.useFakeTimers(); services.journal.clear(); services.journal.save(e); });
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

it('a save still failing when the editor closes never brings back an entry deleted since', () => {
  const { unmount } = show();
  const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
  type('First. Unsaved.');
  act(() => void vi.advanceTimersByTime(700));
  unmount();
  set.mockRestore();
  services.journal.clear();
  act(() => void vi.advanceTimersByTime(6000));
  expect(words()).toEqual([]);
});
it('words typed after a delete in another tab are kept, even if the editor closes at once', () => {
  const { unmount } = show();
  act(() => void services.journal.remove('je_1'));
  type('First. After.');
  unmount();
  act(() => void vi.advanceTimersByTime(6000));
  expect(words()).toEqual(['First. After.']);
});
it.each(['pagehide', 'visibilitychange', 'timer', 'beforeunload'])('words typed after a delete in another tab are kept once (%s)', (how) => {
  const { unmount } = show();
  act(() => void services.journal.remove('je_1'));
  type('First. After.');
  if (how === 'visibilitychange') { vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden'); act(() => void document.dispatchEvent(new Event(how))); }
  else if (how === 'timer') act(() => void vi.advanceTimersByTime(700));
  else act(() => void window.dispatchEvent(new Event(how)));
  expect(document.querySelector('[data-save-status="saved"]')).not.toBeNull();
  act(() => void vi.advanceTimersByTime(6000));
  unmount();
  expect(words()).toEqual(['First. After.']);
});
it('a failed save after that delete is retried into one entry, and Undo sits beside it', () => {
  show();
  let r: JournalEntry | undefined;
  act(() => void (r = services.journal.remove('je_1')));
  const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
  type('First. After.');
  act(() => void vi.advanceTimersByTime(700));
  expect(document.querySelector('[data-save-status="error"]')).not.toBeNull();
  set.mockRestore();
  act(() => void vi.advanceTimersByTime(12000));
  act(() => void services.journal.restore(r!));
  expect(words().sort()).toEqual(['First.', 'First. After.']);
  type('First. After. More');
  act(() => void vi.advanceTimersByTime(700));
  expect(words().sort()).toEqual(['First.', 'First. After. More']);
});
it('Undo before the save keeps one entry with the new words', () => {
  show();
  let r: JournalEntry | undefined;
  act(() => void (r = services.journal.remove('je_1')));
  type('First. After.');
  act(() => void services.journal.restore(r!));
  act(() => void vi.advanceTimersByTime(700));
  expect(words()).toEqual(['First. After.']);
});
it('an editor cleared after the delete takes the restored entry up', () => {
  show();
  let r: JournalEntry | undefined;
  act(() => void (r = services.journal.remove('je_1')));
  type('');
  act(() => void vi.advanceTimersByTime(700));
  act(() => void services.journal.restore(r!));
  expect(screen.getByRole('textbox', { name: /^Reflect/ })).toHaveValue('First.');
  type('First. X');
  act(() => void vi.advanceTimersByTime(700));
  expect(words()).toEqual(['First. X']);
});
