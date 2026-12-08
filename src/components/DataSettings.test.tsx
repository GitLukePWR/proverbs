import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { services } from '../app/services';
import { getProverb } from '../content/library';
import { createEntry } from '../domain/journal';
import { emptyLearningRecord } from '../domain/learning';
import { DataSettings } from './DataSettings';
import { ToastProvider } from './Toast';

const proverb = getProverb('prov-15-1')!;
const NOW = new Date(2026, 11, 7, 9, 0);

function reset() {
  act(() => {
    services.journal.clear();
    services.bookmarks.repository.commit([]);
    services.scenarioProgress.clear();
    services.learning.repository.commit(emptyLearningRecord());
  });
}

function addEntry(reflect = 'Answer softly at work.') {
  act(() => services.journal.save(createEntry({ proverb, dailyDate: '2026-12-07', writtenOn: '2026-12-07', now: NOW, answers: { reflect } })));
}

function practise(proverbId: string, correct: boolean | null = true) {
  act(() => void services.learning.record({ proverbId, kind: 'meaning', correct }, NOW));
}

function setup() {
  const user = userEvent.setup();
  render(
    <ToastProvider>
      <DataSettings />
    </ToastProvider>,
  );
  return { user };
}

describe('DataSettings: learning record', () => {
  beforeEach(reset);

  it('explains an empty learning record and offers nothing to clear', () => {
    setup();
    expect(screen.getByText(/Your learning record is empty/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clear learning progress' })).toBeDisabled();
  });

  it('summarises the record in one plain line', () => {
    practise('prov-15-1');
    practise('prov-15-1', false);
    practise('prov-3-5-6', null);
    setup();
    expect(screen.getByText(/in your learning record/)).toHaveTextContent('2 proverbs in your learning record, from 3 answers.');
  });

  it('uses the singular for one proverb with no answers yet (a seeded record)', () => {
    act(() => services.learning.repository.commit({ ...emptyLearningRecord(), mastery: { 'prov-15-1': { proverbId: 'prov-15-1', box: 1, due: '2026-12-10', lastPractisedOn: '2026-12-07', correctCount: 0, missedCount: 0, updatedAt: NOW.toISOString(), seeded: true } } }));
    setup();
    expect(screen.getByText(/in your learning record/)).toHaveTextContent(/^1 proverb in your learning record\.$/);
  });

  it('clears learning progress after confirmation, never touching the journal', async () => {
    addEntry();
    practise('prov-15-1');
    const { user } = setup();

    await user.click(screen.getByRole('button', { name: 'Clear learning progress' }));
    const dialog = screen.getByRole('alertdialog', { name: /Clear your learning progress/ });
    expect(dialog).toHaveTextContent('Your journal, saved proverbs and Wisdom in Action choices stay as they are, and so do your XP and streak.');
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus();

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(Object.keys(services.learning.repository.getSnapshot().mastery)).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Clear learning progress' }));
    await user.click(screen.getByRole('button', { name: 'Clear progress' }));
    expect(services.learning.repository.getSnapshot().mastery).toEqual({});
    expect(services.learning.repository.getSnapshot().attempts).toEqual([]);
    expect(services.journal.list()).toHaveLength(1);
    expect(screen.getByText(/Your learning record is empty/)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Learning progress cleared');
  });

  it('deleting the journal keeps learning progress unless the user ticks the box', async () => {
    addEntry();
    practise('prov-15-1');
    const { user } = setup();

    await user.click(screen.getByRole('button', { name: 'Delete all journal entries' }));
    const box = screen.getByRole('checkbox', { name: /Also clear my learning progress/ });
    expect(box).not.toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Delete entries' }));
    expect(services.journal.list()).toHaveLength(0);
    expect(Object.keys(services.learning.repository.getSnapshot().mastery)).toEqual(['prov-15-1']);
  });

  it('deleting the journal can also clear learning progress', async () => {
    addEntry();
    practise('prov-15-1');
    const { user } = setup();

    await user.click(screen.getByRole('button', { name: 'Delete all journal entries' }));
    await user.click(screen.getByRole('checkbox', { name: /Also clear my learning progress/ }));
    await user.click(screen.getByRole('button', { name: 'Delete entries' }));
    expect(services.journal.list()).toHaveLength(0);
    expect(services.learning.repository.getSnapshot().mastery).toEqual({});
    expect(screen.getByRole('status')).toHaveTextContent('All journal entries and learning progress deleted');
  });

  it('offers no learning option when there is no learning progress, and resets the tick on cancel', async () => {
    addEntry();
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Delete all journal entries' }));
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    practise('prov-15-1');
    await user.click(screen.getByRole('button', { name: 'Delete all journal entries' }));
    await user.click(screen.getByRole('checkbox', { name: /Also clear my learning progress/ }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await user.click(screen.getByRole('button', { name: 'Delete all journal entries' }));
    expect(screen.getByRole('checkbox', { name: /Also clear my learning progress/ })).not.toBeChecked();
  });

  it('previews and restores the learning in a backup, in plain words', async () => {
    const answeredAt = '2026-12-01T09:00:00.000Z';
    const state = (proverbId: string) => ({ proverbId, box: 2, due: '2026-12-04', lastPractisedOn: '2026-12-01', correctCount: 2, missedCount: 0, updatedAt: answeredAt });
    const file = new File(
      [
        JSON.stringify({
          app: 'wize',
          kind: 'wize-backup',
          version: 1,
          journal: [],
          learning: {
            attempts: [{ id: 'at_x', proverbId: 'prov-15-1', kind: 'meaning', correct: true, answeredAt, dateKey: '2026-12-01' }],
            mastery: { 'prov-15-1': state('prov-15-1'), 'prov-3-5-6': state('prov-3-5-6') },
          },
        }),
      ],
      'wize-backup.json',
      { type: 'application/json' },
    );
    const { user } = setup();
    await user.upload(document.querySelector<HTMLInputElement>('input[type="file"]')!, file);

    const preview = await screen.findByRole('alertdialog', { name: 'Restore this backup?' });
    expect(within(preview).getByText('2 proverbs added to your learning record')).toBeInTheDocument();
    expect(within(preview).getByText('1 answer from past practice')).toBeInTheDocument();
    // An answer recorded while the preview is open (here, or in another tab) is kept.
    practise('prov-1-7');
    await user.click(within(preview).getByRole('button', { name: 'Restore' }));
    expect(Object.keys(services.learning.repository.getSnapshot().mastery).sort()).toEqual(['prov-1-7', 'prov-15-1', 'prov-3-5-6']);
    expect(screen.getByText(/in your learning record/)).toHaveTextContent('3 proverbs in your learning record, from 2 answers.');
    expect(screen.getByRole('status')).toHaveTextContent('Backup restored: learning progress for 2 proverbs');
  });

  it('allows a backup when learning progress is the only data', () => {
    practise('prov-15-1');
    setup();
    expect(screen.getByRole('button', { name: 'Download backup' })).toBeEnabled();
  });
});
