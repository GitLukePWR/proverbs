import { isValidDateKey } from '../domain/dates';
import { isFollowThroughOutcome } from '../domain/followThrough';
import { isTranslationId } from '../content/translations';
import type { JournalEntry, ReflectionPrompts } from '../domain/types';
import { NAMESPACE, type DocumentSpec, isObject, str } from './document';
import type { KeyValueStore } from './kv';
import { createRepository, type Repository } from './repository';

type JournalData = Record<string, JournalEntry>;

function sanitizeEntry(raw: unknown): JournalEntry | null {
  if (!isObject(raw)) return null;
  const id = str(raw.id);
  const proverbId = str(raw.proverbId);
  const writtenOn = raw.writtenOn;
  const createdAt = str(raw.createdAt);
  if (!id || !proverbId || !isValidDateKey(writtenOn) || Number.isNaN(Date.parse(createdAt))) return null;

  const answers = isObject(raw.answers) ? raw.answers : {};
  const snapshot = isObject(raw.snapshot) ? raw.snapshot : {};
  const prompts = isObject(snapshot.prompts) ? snapshot.prompts : {};
  const updatedAt = str(raw.updatedAt, createdAt);
  const followThrough = isObject(raw.followThrough) ? raw.followThrough : null;

  const entry: JournalEntry = {
    id,
    proverbId,
    proverbReference: str(raw.proverbReference, proverbId),
    snapshot: {
      text: str(snapshot.text),
      translationId: isTranslationId(snapshot.translationId) ? snapshot.translationId : 'web',
      prompts: {
        understand: str(prompts.understand),
        reflect: str(prompts.reflect),
        act: str(prompts.act),
      } satisfies ReflectionPrompts,
    },
    dailyDate: isValidDateKey(raw.dailyDate) ? raw.dailyDate : null,
    writtenOn,
    createdAt,
    updatedAt: Number.isNaN(Date.parse(updatedAt)) ? createdAt : updatedAt,
    answers: { understand: str(answers.understand), reflect: str(answers.reflect), act: str(answers.act) },
    notes: str(raw.notes),
  };
  // Kept only when it is well formed and the entry still has a plan to speak of.
  if (followThrough && isFollowThroughOutcome(followThrough.outcome) && isValidDateKey(followThrough.on) && entry.answers.act.trim()) {
    entry.followThrough = { outcome: followThrough.outcome, on: followThrough.on };
  }
  return entry;
}

export const journalSpec: DocumentSpec<JournalData> = {
  key: `${NAMESPACE}.journal`,
  version: 1,
  defaultValue: () => ({}),
  sanitize(data) {
    const out: JournalData = {};
    const items = Array.isArray(data) ? data : isObject(data) ? Object.values(data) : [];
    for (const item of items) {
      const entry = sanitizeEntry(item);
      if (entry) out[entry.id] = entry; // invalid entries are skipped individually
    }
    return out;
  },
};

export interface JournalStore {
  repository: Repository<JournalData>;
  list(): JournalEntry[];
  get(id: string): JournalEntry | undefined;
  save(entry: JournalEntry): void;
  /** Deletes the entry and returns it as it was stored, so it can be put back. */
  remove(id: string): JournalEntry | undefined;
  /**
   * Puts a deleted entry back exactly as it was. Returns false, changing
   * nothing, when an entry with its id is already there: what is stored now
   * may be newer, so it is never overwritten.
   */
  restore(entry: JournalEntry): boolean;
  clear(): void;
}

export function createJournalStore(kv: KeyValueStore): JournalStore {
  const repository = createRepository(kv, journalSpec);
  return {
    repository,
    list: () => Object.values(repository.getSnapshot()),
    get: (id) => repository.getSnapshot()[id],
    save(entry) {
      // Start from what is really stored, so another tab's writing is kept.
      repository.commit({ ...repository.sync(), [entry.id]: entry });
    },
    remove(id) {
      // Start from what is really stored, so another tab's writing is kept.
      const { [id]: removed, ...rest } = repository.sync();
      if (removed) repository.commit(rest);
      return removed;
    },
    restore(entry) {
      const current = repository.sync();
      if (current[entry.id]) return false;
      repository.commit({ ...current, [entry.id]: entry });
      return true;
    },
    clear() {
      repository.commit({});
    },
  };
}
