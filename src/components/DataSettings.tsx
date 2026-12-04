import { Download, FileUp, ShieldCheck, ShieldAlert, Trash2 } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { services } from '../app/services';
import { formatDateTime, toDateKey } from '../domain/dates';
import { entriesToMarkdown, isEntryEmpty } from '../domain/journal';
import { useBookmarks, useJournalEntries, usePreferences, useScenarioProgress } from '../hooks/useStores';
import { downloadFile } from '../platform/download';
import { getPersistenceState, requestPersistence, type PersistenceState } from '../platform/persistence';
import { applyRestore, createBackup, isEmptyPlan, MAX_BACKUP_BYTES, parseBackup, planRestore, type RestorePlan } from '../storage/backup';
import { useToast } from './Toast';

type RestoreState =
  | { step: 'idle' }
  | { step: 'reading' }
  | { step: 'error'; message: string }
  | { step: 'preview'; fileName: string; exportedAt: string | null; plan: RestorePlan };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Settings → Your data: backup, restore, storage protection and deletion. */
export function DataSettings() {
  const entries = useJournalEntries();
  const { list: bookmarks } = useBookmarks();
  const preferences = usePreferences();
  const progress = useScenarioProgress();
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const [restore, setRestore] = useState<RestoreState>({ step: 'idle' });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const written = entries.filter((e) => !isEntryEmpty(e));
  const nothingToBackUp = written.length === 0 && bookmarks.length === 0 && Object.keys(progress).length === 0;

  const downloadBackup = () => {
    const json = createBackup({ journal: written, bookmarks, preferences, scenarioProgress: Object.values(progress) });
    downloadFile(`wize-backup-${toDateKey(new Date())}.json`, json, 'application/json');
    toast(`Backup downloaded: ${plural(written.length, 'entry', 'entries')}`);
  };

  const exportMarkdown = () => {
    downloadFile(`wize-journal-${toDateKey(new Date())}.md`, entriesToMarkdown(written), 'text/markdown');
    toast(`Exported ${plural(written.length, 'entry', 'entries')}`);
  };

  const onFileChosen = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ''; // allow choosing the same file again
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      setRestore({ step: 'error', message: 'This file is larger than 5 MB, so it can’t be a Wize backup. Choose the .json file downloaded from Wize Settings.' });
      return;
    }
    setRestore({ step: 'reading' });
    try {
      const result = parseBackup(await file.text());
      if (!result.ok) {
        setRestore({ step: 'error', message: result.error });
        return;
      }
      const plan = planRestore(
        {
          journal: services.journal.repository.getSnapshot(),
          bookmarks: services.bookmarks.repository.getSnapshot(),
          preferences: services.preferences.repository.getSnapshot(),
          scenarioProgress: services.scenarioProgress.repository.getSnapshot(),
        },
        result.backup,
      );
      setRestore({ step: 'preview', fileName: file.name, exportedAt: result.backup.exportedAt, plan });
    } catch {
      setRestore({ step: 'error', message: 'This file couldn’t be read. Try choosing it again.' });
    }
  };

  const confirmRestore = (plan: RestorePlan) => {
    try {
      applyRestore(services, plan);
      const { entriesAdded, entriesUpdated } = plan.summary;
      toast(`Backup restored: ${plural(entriesAdded, 'new entry', 'new entries')}${entriesUpdated ? `, ${entriesUpdated} updated` : ''}`);
      setRestore({ step: 'idle' });
    } catch {
      setRestore({ step: 'error', message: 'Nothing was restored: this browser’s storage is full or unavailable. Your existing data is unchanged.' });
    }
  };

  const deleteAll = () => {
    try {
      services.journal.clear();
      setConfirmDelete(false);
      toast('All journal entries deleted');
    } catch {
      toast('Could not delete — browser storage is unavailable');
    }
  };

  return (
    <>
      <p>
        You have <strong className="font-semibold text-ink">{written.length}</strong> {written.length === 1 ? 'entry' : 'entries'}. They’re stored only in this
        browser on this device. They are not encrypted and not synced. Clearing your browser data, or uninstalling the browser, will erase them.
      </p>

      {services.storageIsPersistent && <StorageProtection />}

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-primary" onClick={downloadBackup} disabled={nothingToBackUp}>
          <Download size={16} aria-hidden /> Download backup
        </button>
        <button
          type="button"
          className="btn-quiet"
          onClick={() => fileInput.current?.click()}
          disabled={!services.storageIsPersistent || restore.step === 'reading' || restore.step === 'preview'}
        >
          <FileUp size={16} aria-hidden /> Restore from backup
        </button>
        <button type="button" className="btn-quiet" onClick={exportMarkdown} disabled={written.length === 0}>
          <Download size={16} aria-hidden /> Export Markdown
        </button>
        <input ref={fileInput} type="file" accept=".json,application/json" className="sr-only" tabIndex={-1} aria-hidden onChange={onFileChosen} />
      </div>
      <p className="text-xs">
        A backup holds your journal, saved proverbs, Wisdom in Action progress and settings. Download one regularly, and use it to move Wize to a new browser or
        device. Markdown is easy to read or print, but can’t be restored.
      </p>

      {restore.step === 'reading' && (
        <p role="status" className="text-sm text-ink">
          Reading backup…
        </p>
      )}
      {restore.step === 'error' && (
        <div role="alert" className="space-y-3 rounded-xl border border-clay/30 bg-clay/5 px-4 py-3 text-sm text-ink">
          <p>{restore.message}</p>
          <button type="button" className="btn-quiet" onClick={() => setRestore({ step: 'idle' })}>
            OK
          </button>
        </div>
      )}
      {restore.step === 'preview' && (
        <RestorePreview
          fileName={restore.fileName}
          exportedAt={restore.exportedAt}
          plan={restore.plan}
          onCancel={() => setRestore({ step: 'idle' })}
          onConfirm={() => confirmRestore(restore.plan)}
        />
      )}

      <div className="border-t border-line pt-4">
        {confirmDelete ? (
          <div role="alertdialog" aria-labelledby="delete-all" className="space-y-3">
            <p id="delete-all" className="text-ink">
              Permanently delete all {written.length} journal entries from this device? Consider downloading a backup first. This can’t be undone.
            </p>
            <div className="flex gap-2">
              <button type="button" className="btn-quiet" onClick={() => setConfirmDelete(false)} autoFocus>
                Cancel
              </button>
              <button type="button" className="btn-danger" onClick={deleteAll}>
                Delete everything
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-2 text-sm text-clay hover:underline disabled:opacity-50 disabled:no-underline"
            onClick={() => setConfirmDelete(true)}
            disabled={entries.length === 0}
          >
            <Trash2 size={15} aria-hidden /> Delete all journal entries
          </button>
        )}
      </div>
    </>
  );
}

function RestorePreview({
  fileName,
  exportedAt,
  plan,
  onCancel,
  onConfirm,
}: {
  fileName: string;
  exportedAt: string | null;
  plan: RestorePlan;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const titleId = useId();
  const s = plan.summary;
  const empty = isEmptyPlan(plan);
  const lines = [
    s.entriesAdded > 0 && plural(s.entriesAdded, 'new journal entry', 'new journal entries'),
    s.entriesUpdated > 0 && `${plural(s.entriesUpdated, 'entry', 'entries')} replaced by a more recently edited version`,
    s.bookmarksAdded > 0 && plural(s.bookmarksAdded, 'saved proverb', 'saved proverbs'),
    s.scenariosAdded + s.scenariosUpdated > 0 && plural(s.scenariosAdded + s.scenariosUpdated, 'Wisdom in Action choice', 'Wisdom in Action choices'),
    s.preferencesChanged && 'Your appearance, text size and translation settings from the backup',
  ].filter((line): line is string => !!line);

  return (
    <div role="alertdialog" aria-labelledby={titleId} className="space-y-3 rounded-xl border border-line-strong bg-cream px-4 py-4 text-sm text-ink">
      <p id={titleId} className="font-medium">
        {empty ? 'Everything in this backup is already on this device.' : 'Restore this backup?'}
      </p>
      <p className="text-muted">
        <span className="break-all">{fileName}</span>
        {exportedAt && <> · made {formatDateTime(exportedAt, 'en-GB')}</>}
      </p>
      {!empty && (
        <>
          <ul className="list-disc space-y-1 pl-5">
            {lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          {s.entriesUnchanged > 0 && <p className="text-muted">{plural(s.entriesUnchanged, 'entry is', 'entries are')} already up to date here.</p>}
          <p className="text-muted">Nothing on this device will be deleted. Where an entry exists in both places, the most recently edited version is kept.</p>
        </>
      )}
      {s.skippedEntries > 0 && (
        <p className="text-clay">{plural(s.skippedEntries, 'entry', 'entries')} in the file couldn’t be read and will be skipped.</p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-quiet" onClick={onCancel} autoFocus>
          {empty ? 'OK' : 'Cancel'}
        </button>
        {!empty && (
          <button type="button" className="btn-primary" onClick={onConfirm}>
            Restore
          </button>
        )}
      </div>
    </div>
  );
}

/** Shows whether the browser has agreed to keep Wize's data, and offers to ask. */
function StorageProtection() {
  const [state, setState] = useState<PersistenceState | null>(null);
  const toast = useToast();

  useEffect(() => {
    let active = true;
    void getPersistenceState().then((s) => active && setState(s));
    return () => {
      active = false;
    };
  }, []);

  if (state === null || state === 'unsupported') return null;

  const ask = async () => {
    const result = await requestPersistence();
    setState(result);
    toast(result === 'persisted' ? 'This browser will keep Wize’s data' : 'The browser declined for now. Keep a recent backup.');
  };

  return state === 'persisted' ? (
    <p className="flex gap-2 text-sm">
      <ShieldCheck size={17} className="mt-0.5 shrink-0 text-sage-deep" aria-hidden />
      <span>This browser has agreed not to clear Wize’s data automatically. It’s still erased if you clear your browser data yourself.</span>
    </p>
  ) : (
    <div className="space-y-2 text-sm">
      <p className="flex gap-2">
        <ShieldAlert size={17} className="mt-0.5 shrink-0 text-clay" aria-hidden />
        <span>This browser may clear Wize’s data if your device runs low on space or you don’t visit for a while.</span>
      </p>
      <button type="button" className="btn-quiet" onClick={ask}>
        Ask browser to keep data
      </button>
    </div>
  );
}
