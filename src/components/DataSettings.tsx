import { Download, FileUp, RotateCcw, ShieldCheck, ShieldAlert, Trash2 } from 'lucide-react';
import { noteAchievementsQuietly } from '../hooks/useProgress';
import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { services } from '../app/services';
import { formatDateTime, toDateKey } from '../domain/dates';
import { entriesToMarkdown, isEntryEmpty } from '../domain/journal';
import { totalXp } from '../domain/habit';
import { hasLearningProgress } from '../domain/learning';
import { useBookmarks, useJournalEntries, useLearning, usePreferences, useRepository, useScenarioProgress } from '../hooks/useStores';
import { downloadFile } from '../platform/download';
import { getPersistenceState, requestPersistence, type PersistenceState } from '../platform/persistence';
import { applyRestore, createBackup, isEmptyPlan, MAX_BACKUP_BYTES, parseBackup, type ParsedBackup, planRestore, type RestorePlan } from '../storage/backup';
import { NewerVersionError } from '../storage/repository';
import { useToast } from './Toast';

type RestoreState =
  | { step: 'idle' }
  | { step: 'reading' }
  | { step: 'error'; message: string }
  | { step: 'preview'; fileName: string; backup: ParsedBackup; plan: RestorePlan };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Settings → Your data: backup, restore, storage protection and deletion. */
export function DataSettings() {
  const entries = useJournalEntries();
  const { list: bookmarks } = useBookmarks();
  const preferences = usePreferences();
  const progress = useScenarioProgress();
  const learning = useLearning();
  const habit = useRepository(services.habit.repository);
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const [restore, setRestore] = useState<RestoreState>({ step: 'idle' });
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [alsoClearLearning, setAlsoClearLearning] = useState(false);
  const written = entries.filter((e) => !isEntryEmpty(e));
  const hasLearning = hasLearningProgress(learning);
  const hasXp = totalXp(habit.dailyXp) > 0;
  const nothingToBackUp = written.length === 0 && bookmarks.length === 0 && Object.keys(progress).length === 0 && !hasLearning && !hasXp;

  const downloadBackup = () => {
    const json = createBackup({ journal: written, bookmarks, preferences, scenarioProgress: Object.values(progress), learning, habit, achievements: services.achievements.repository.getSnapshot().seen });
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
      setRestore({ step: 'preview', fileName: file.name, backup: result.backup, plan: planAgainstStored(result.backup) });
    } catch {
      setRestore({ step: 'error', message: 'This file couldn’t be read. Try choosing it again.' });
    }
  };

  const confirmRestore = (backup: ParsedBackup) => {
    try {
      // Plan again from what is stored now: anything written since the preview (in this tab or another) is kept.
      const plan = planAgainstStored(backup);
      applyRestore(services, plan);
      // Milestones the restored data reaches are noted quietly, so this confirmation stays on screen.
      noteAchievementsQuietly();
      toast(restoredMessage(plan));
      setRestore({ step: 'idle' });
    } catch (error) {
      setRestore({
        step: 'error',
        message:
          error instanceof NewerVersionError
            ? 'Nothing was restored: your learning progress was saved by a newer version of Wize. Reload the page to update, then try again.'
            : 'Nothing was restored: this browser’s storage is full or unavailable. Your existing data is unchanged.',
      });
    }
  };

  const deleteAll = () => {
    try {
      services.journal.clear();
    } catch {
      toast('Could not delete — browser storage is unavailable');
      return;
    }
    let learningCleared = false;
    if (alsoClearLearning) {
      try {
        services.learning.clear();
        learningCleared = true;
        clearReviewSession();
      } catch {
        // The journal is already gone; say plainly that progress was kept.
      }
    }
    if (learningCleared) {
      try {
        services.habit.clear();
      } catch {
        // XP and streak history stay; they never block the rest.
      }
      try {
        // Milestones go with the XP and streak they came from; the next look starts quietly again.
        services.achievements.reset();
        // The setup log holds the days practice was finished.
        services.setupLog.clear();
      } catch {
        // At worst a milestone stays marked as reached; it never blocks the rest.
      }
    }
    closeDelete();
    toast(
      !alsoClearLearning
        ? 'All journal entries deleted'
        : learningCleared
          ? 'All journal entries and learning progress deleted'
          : 'Journal entries deleted. Learning progress couldn’t be cleared.',
    );
  };

  const closeDelete = () => {
    setConfirmDelete(false);
    setAlsoClearLearning(false);
  };

  return (
    <>
      <p>
        You have <strong className="font-semibold text-ink">{written.length}</strong> {written.length === 1 ? 'entry' : 'entries'}.{' '}
        {services.storageIsPersistent
          ? 'They’re stored only in this browser on this device. They are not encrypted and not synced. Clearing your browser data, or uninstalling the browser, will erase them.'
          : `This browser is blocking storage, so they last only while this tab is open.${written.length > 0 ? ' Export them before you close it if you want to keep them.' : ''}`}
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
      <p className="text-caption">
        A backup holds your journal, learning progress, XP, achievements, saved proverbs, Wisdom in Action progress and settings. Download one regularly, and use it to move Wize to a new browser or
        device. Markdown is easy to read or print, but can’t be restored.
      </p>

      {restore.step === 'reading' && (
        <p role="status" className="text-body-sm text-ink">
          Reading backup…
        </p>
      )}
      {restore.step === 'error' && (
        <div role="alert" className="space-y-3 rounded-xl border border-clay/30 bg-clay/5 px-4 py-3 text-body-sm text-ink">
          <p>{restore.message}</p>
          <button type="button" className="btn-quiet" onClick={() => setRestore({ step: 'idle' })}>
            OK
          </button>
        </div>
      )}
      {restore.step === 'preview' && (
        <RestorePreview
          fileName={restore.fileName}
          exportedAt={restore.backup.exportedAt}
          plan={restore.plan}
          onCancel={() => setRestore({ step: 'idle' })}
          onConfirm={() => confirmRestore(restore.backup)}
        />
      )}

      <LearningRecordSettings />

      <div className="border-t border-line pt-4">
        {confirmDelete ? (
          <div role="alertdialog" aria-labelledby="delete-all" className="space-y-3">
            <p id="delete-all" className="text-ink">
              Permanently delete all {written.length} journal entries from this device? Consider downloading a backup first. This can’t be undone.
            </p>
            {(hasLearning || hasXp) && (
              <label className="flex min-h-11 cursor-pointer items-start gap-3 text-body-sm text-ink">
                <input
                  type="checkbox"
                  className="mt-0.5 h-5 w-5 shrink-0 accent-clay"
                  checked={alsoClearLearning}
                  onChange={(e) => setAlsoClearLearning(e.target.checked)}
                />
                <span>
                  Also clear my learning progress, XP and streak
                  <span className="block text-caption text-muted">
                    This also takes away your level, achievements and the character items they unlocked. Leave it unticked to keep them all, and when each proverb comes back for review.
                  </span>
                </span>
              </label>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-quiet" onClick={closeDelete} autoFocus>
                Cancel
              </button>
              <button type="button" className="btn-danger" onClick={deleteAll}>
                Delete entries
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className="inline-flex min-h-11 items-center gap-2 text-body-sm text-clay hover:underline disabled:opacity-50 disabled:no-underline"
            onClick={() => setConfirmDelete(true)}
            disabled={entries.length === 0}
          >
            <Trash2 size={16} aria-hidden /> Delete all journal entries
          </button>
        )}
      </div>
    </>
  );
}

/** Merge a backup into what is stored right now (re-read, in case another tab wrote since). */
function planAgainstStored(backup: ParsedBackup): RestorePlan {
  return planRestore(
    {
      journal: services.journal.repository.sync(),
      bookmarks: services.bookmarks.repository.sync(),
      preferences: services.preferences.repository.sync(),
      scenarioProgress: services.scenarioProgress.repository.sync(),
      learning: services.learning.repository.sync(),
      habit: services.habit.repository.sync(),
      achievements: services.achievements.repository.sync(),
    },
    backup,
    toDateKey(new Date()),
  );
}

/** The toast after a restore: journal changes first, then learning, else a plain confirmation. */
function restoredMessage({ summary: s }: RestorePlan): string {
  const parts: string[] = [];
  if (s.entriesAdded > 0) parts.push(plural(s.entriesAdded, 'new entry', 'new entries'));
  if (s.entriesUpdated > 0) parts.push(`${plural(s.entriesUpdated, 'entry', 'entries')} updated`);
  const learned = s.learningAdded + s.learningUpdated;
  if (learned > 0) parts.push(`learning progress for ${plural(learned, 'proverb', 'proverbs')}`);
  else if (s.attemptsAdded > 0) parts.push(plural(s.attemptsAdded, 'past answer', 'past answers'));
  return parts.length ? `Backup restored: ${parts.join(', ')}` : 'Backup restored';
}

/** One plain line about the learning record, and a separate, confirmed way to clear it. */
function LearningRecordSettings() {
  const learning = useLearning();
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const titleId = useId();
  const proverbs = Object.keys(learning.mastery).length;
  const answers = learning.attempts.length;
  const empty = !hasLearningProgress(learning);
  // Saved by a newer version of Wize: shown as read-only until the page reloads into that version.
  const newer = services.learning.repository.readStatus === 'newer';

  const clear = () => {
    try {
      services.learning.clear();
      clearReviewSession();
      setConfirming(false);
      toast('Learning progress cleared');
    } catch {
      toast('Could not clear — browser storage is unavailable');
    }
  };

  return (
    <div className="space-y-3 border-t border-line pt-4">
      <p>
        {newer ? (
          'Your learning progress was saved by a newer version of Wize, so it can’t be shown here. Reload the page to update Wize; nothing has been changed.'
        ) : empty ? (
          'Your learning record is empty. It fills in as you practise.'
        ) : (
          <>
            <strong className="font-semibold text-ink">{plural(proverbs, 'proverb', 'proverbs')}</strong> in your learning record
            {answers > 0 && <>, from {plural(answers, 'answer', 'answers')}</>}.
          </>
        )}
      </p>
      {confirming ? (
        <div role="alertdialog" aria-labelledby={titleId} className="space-y-3">
          <p id={titleId} className="text-ink">
            Clear your learning progress on this device? Every proverb starts again as new. Your journal, saved proverbs and Wisdom in Action
            choices stay as they are, and so do your XP and streak. This can’t be undone.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-quiet" onClick={() => setConfirming(false)} autoFocus>
              Cancel
            </button>
            <button type="button" className="btn-danger" onClick={clear}>
              Clear progress
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 text-body-sm text-clay hover:underline disabled:opacity-50 disabled:no-underline"
          onClick={() => setConfirming(true)}
          disabled={empty || newer}
        >
          <RotateCcw size={16} aria-hidden /> Clear learning progress
        </button>
      )}
    </div>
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
  const { name } = usePreferences();
  const lines = [
    s.entriesAdded > 0 && plural(s.entriesAdded, 'new journal entry', 'new journal entries'),
    s.entriesUpdated > 0 && `${plural(s.entriesUpdated, 'entry', 'entries')} replaced by a more recently edited version`,
    s.bookmarksAdded > 0 && plural(s.bookmarksAdded, 'saved proverb', 'saved proverbs'),
    s.scenariosAdded + s.scenariosUpdated > 0 && plural(s.scenariosAdded + s.scenariosUpdated, 'Wisdom in Action choice', 'Wisdom in Action choices'),
    s.learningAdded > 0 && `${plural(s.learningAdded, 'proverb', 'proverbs')} added to your learning record`,
    s.learningUpdated > 0 && `More recent learning progress for ${plural(s.learningUpdated, 'proverb', 'proverbs')}`,
    s.attemptsAdded > 0 && `${plural(s.attemptsAdded, 'answer', 'answers')} from past practice`,
    s.practiceDaysAdded > 0 && `XP from ${plural(s.practiceDaysAdded, 'day', 'days')} of practice`,
    s.levelRaised && 'Your place in the levels',
    s.achievementsAdded > 0 && plural(s.achievementsAdded, 'achievement', 'achievements'),
    plan.preferences && plan.preferences.name !== name && `The name “${plan.preferences.name}”${name ? ` in place of “${name}”` : ''}`,
    s.preferencesChanged && 'Your appearance, text size and translation settings from the backup',
  ].filter((line): line is string => !!line);

  return (
    <div role="alertdialog" aria-labelledby={titleId} className="space-y-3 rounded-xl border border-line-strong bg-cream px-4 py-4 text-body-sm text-ink">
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
    <p className="flex gap-2 text-body-sm">
      <ShieldCheck size={16} className="mt-0.5 shrink-0 text-sage-deep" aria-hidden />
      <span>This browser has agreed not to clear Wize’s data automatically. It’s still erased if you clear your browser data yourself.</span>
    </p>
  ) : (
    <div className="space-y-2 text-body-sm">
      <p className="flex gap-2">
        <ShieldAlert size={16} className="mt-0.5 shrink-0 text-muted" aria-hidden />
        <span>This browser may clear Wize’s data if your device runs low on space or you don’t visit for a while.</span>
      </p>
      <button type="button" className="btn-quiet" onClick={ask}>
        Ask browser to keep data
      </button>
    </div>
  );
}

/** A review session holds no progress of its own; once its answers are cleared, it goes too. */
function clearReviewSession() {
  try {
    services.review.clear();
  } catch {
    // Harmless: with its answers cleared, the session is simply chosen afresh.
  }
}
