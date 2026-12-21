import { act as actOn, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import { getProverb } from '../content/library';
import { STUDIES } from '../content/studies';
import type { JournalEntry } from '../domain/types';
import { ReflectionJournal, type JournalPrefill } from './ReflectionJournal';
import { ToastProvider } from './Toast';

// Each test uses its own study and date, so autosaved entries never meet.
const proverbAt = (i: number) => getProverb(STUDIES[i]!.id)!;

function setup(ui: React.ReactElement) {
  const user = userEvent.setup();
  const result = render(<ToastProvider>{ui}</ToastProvider>);
  return { user, ...result };
}

const field = (label: RegExp) => screen.queryByRole('textbox', { name: label });
const understand = () => field(/^Understand/i);
const reflect = () => field(/^Reflect/i);
const act = () => field(/^Act/i);
const notes = () => field(/Anything else/i);
const moreButton = () => screen.queryByRole('button', { name: 'More questions and notes' });

describe('ReflectionJournal', () => {
  describe('when the browser blocks storage', () => {
    const real = services.storageIsPersistent;
    beforeEach(() => void (services.storageIsPersistent = false));
    afterEach(() => void (services.storageIsPersistent = real));

    it('warns before anything is written, and never promises to save', () => {
      setup(<ReflectionJournal proverb={proverbAt(20)} entry={undefined} dailyDate="2026-11-20" />);
      expect(screen.getByText(/will be lost when you close or reload this tab/)).toBeInTheDocument();
      expect(screen.queryByText(/Autosaves/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Private to this device/)).not.toBeInTheDocument();
    });

    it('says writing is not saved, then and on coming back to it', async () => {
      const { user, unmount } = setup(<ReflectionJournal proverb={proverbAt(21)} entry={undefined} dailyDate="2026-11-21" />);
      await user.type(reflect()!, 'Listen first');
      expect(screen.queryByText(/Saving/)).not.toBeInTheDocument();
      expect(reflect()).toHaveAccessibleDescription(/will be lost/);
      await user.tab();
      expect(screen.getByText(/Not saved\. Kept only while this tab is open\./)).toBeInTheDocument();
      expect(screen.queryByText(/Saved on this device/)).not.toBeInTheDocument();
      unmount();

      const entry = services.journal.list().find((e) => e.dailyDate === '2026-11-21');
      expect(entry?.answers.reflect).toBe('Listen first');
      setup(<ReflectionJournal proverb={proverbAt(21)} entry={entry} dailyDate="2026-11-21" />);
      expect(screen.getByText(/Not saved\. Kept only/)).toBeInTheDocument();
      expect(screen.queryByText(/Saved on this device/)).not.toBeInTheDocument();
    });
  });

  it('says so when writing is saved, with no storage warning', async () => {
    const { user } = setup(<ReflectionJournal proverb={proverbAt(22)} entry={undefined} dailyDate="2026-11-22" />);
    await user.type(reflect()!, 'Listen first');
    await user.tab();
    expect(screen.getByText(/Saved on this device/)).toBeInTheDocument();
    expect(screen.queryByText(/will be lost/)).not.toBeInTheDocument();
  });

  it('shows all three questions and notes on a standard day', () => {
    setup(<ReflectionJournal proverb={proverbAt(1)} entry={undefined} dailyDate="2026-11-01" />);
    expect(understand()).toBeInTheDocument();
    expect(reflect()).toBeInTheDocument();
    expect(act()).toBeInTheDocument();
    expect(notes()).toBeInTheDocument();
    expect(moreButton()).not.toBeInTheDocument();
    expect(screen.getByText('Sit with it for a few minutes.')).toBeInTheDocument();
  });

  describe('compact (Quick days)', () => {
    it('starts with the one reflect question and a way to see the rest', () => {
      setup(<ReflectionJournal proverb={proverbAt(2)} entry={undefined} dailyDate="2026-11-02" compact />);
      expect(screen.getByText('Start with one question.')).toBeInTheDocument();
      expect(reflect()).toBeInTheDocument();
      expect(understand()).not.toBeInTheDocument();
      expect(act()).not.toBeInTheDocument();
      expect(notes()).not.toBeInTheDocument();
      expect(moreButton()).toBeInTheDocument();
    });

    it('keeps the field in place while typing, even after clearing it', async () => {
      const { user } = setup(<ReflectionJournal proverb={proverbAt(3)} entry={undefined} dailyDate="2026-11-03" compact />);
      const input = reflect()!;
      await user.type(input, 'Slow to speak today');
      expect(reflect()).toBe(input);
      expect(input).toHaveValue('Slow to speak today');
      expect(input).toHaveFocus();

      await user.clear(input);
      expect(reflect()).toBe(input);
      expect(understand()).not.toBeInTheDocument();
      expect(moreButton()).toBeInTheDocument();
    });

    it('autosaves what is typed on this device, shortly after typing stops', async () => {
      // jsdom's window keeps its own timers, so point them at the fake ones.
      const { setTimeout: realSet, clearTimeout: realClear } = window;
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      window.setTimeout = globalThis.setTimeout as typeof window.setTimeout;
      window.clearTimeout = globalThis.clearTimeout;
      try {
        render(
          <ToastProvider>
            <ReflectionJournal proverb={proverbAt(4)} entry={undefined} dailyDate="2026-11-04" compact />
          </ToastProvider>,
        );
        expect(screen.getByText('Autosaves as you write')).toBeInTheDocument();
        fireEvent.change(reflect()!, { target: { value: 'A line' } });
        expect(screen.queryByText(/Saved on this device/)).not.toBeInTheDocument();
        actOn(() => vi.advanceTimersByTime(1000));
        expect(screen.getByText(/Saved on this device/)).toBeInTheDocument();
      } finally {
        vi.useRealTimers();
        window.setTimeout = realSet;
        window.clearTimeout = realClear;
      }
    });

    it('"More questions and notes" shows everything and moves focus to the first new field', async () => {
      const { user } = setup(<ReflectionJournal proverb={proverbAt(5)} entry={undefined} dailyDate="2026-11-05" compact />);
      await user.click(moreButton()!);
      expect(understand()).toBeInTheDocument();
      expect(act()).toBeInTheDocument();
      expect(notes()).toBeInTheDocument();
      expect(moreButton()).not.toBeInTheDocument();
      expect(screen.getByText('Sit with it for a few minutes.')).toBeInTheDocument();
      await waitFor(() => expect(understand()).toHaveFocus());
    });

    it('never hides an answer that is already written', () => {
      const proverb = proverbAt(6);
      const entry: JournalEntry = {
        id: 'entry-test-6',
        proverbId: proverb.id,
        proverbReference: proverb.reference,
        snapshot: { text: proverb.text, translationId: 'web', prompts: proverb.prompts },
        answers: { understand: 'Already written', reflect: '', act: '' },
        notes: 'A note',
        dailyDate: '2026-11-06',
        writtenOn: '2026-11-06',
        createdAt: '2026-11-06T08:00:00.000Z',
        updatedAt: '2026-11-06T08:00:00.000Z',
      };
      setup(<ReflectionJournal proverb={proverb} entry={entry} dailyDate="2026-11-06" compact />);
      expect(understand()).toHaveValue('Already written');
      expect(reflect()).toBeInTheDocument();
      expect(notes()).toHaveValue('A note');
      expect(act()).not.toBeInTheDocument();
      expect(moreButton()).toBeInTheDocument();
    });

    it('brings the notes field into view for a notes request', async () => {
      const prefill: JournalPrefill = { key: 'notes', text: 'How did it go?', nonce: 1 };
      setup(<ReflectionJournal proverb={proverbAt(7)} entry={undefined} dailyDate="2026-11-07" compact prefill={prefill} />);
      expect(notes()).toBeInTheDocument();
      await waitFor(() => expect(notes()).toHaveValue('How did it go?'));
      expect(act()).not.toBeInTheDocument();
    });
  });

  it('starts an empty answer with a suggested line, but never replaces what is written', async () => {
    const proverb = proverbAt(8);
    const { rerender } = setup(
      <ReflectionJournal proverb={proverb} entry={undefined} dailyDate="2026-11-08" prefill={{ key: 'reflect', text: 'Starter line', nonce: 1 }} />,
    );
    await waitFor(() => expect(reflect()).toHaveValue('Starter line'));

    const user = userEvent.setup();
    await user.clear(reflect()!);
    await user.type(reflect()!, 'My own words');
    rerender(
      <ToastProvider>
        <ReflectionJournal proverb={proverb} entry={undefined} dailyDate="2026-11-08" prefill={{ key: 'reflect', text: 'Starter line', nonce: 2 }} />
      </ToastProvider>,
    );
    await waitFor(() => expect(screen.getByText('Your existing reflection was kept as it is')).toBeInTheDocument());
    expect(reflect()).toHaveValue('My own words');
  });
});
