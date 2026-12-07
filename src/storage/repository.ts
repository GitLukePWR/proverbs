import { type DocumentSpec, parseDocument, type ReadStatus, writeDocument } from './document';
import type { KeyValueStore } from './kv';

export type Listener = () => void;

/** Thrown by `commit` on a protected repository whose stored document is from a newer version. */
export class NewerVersionError extends Error {
  constructor(key: string) {
    super(`${key} was saved by a newer version of Wize; not overwriting it`);
    this.name = 'NewerVersionError';
  }
}

/**
 * An observable, cached view of one stored document. `getSnapshot` returns a
 * stable reference between changes, which makes it suitable for React's
 * `useSyncExternalStore` without any React dependency here.
 */
export interface Repository<T> {
  getSnapshot(): T;
  readonly readStatus: ReadStatus;
  /** Replace the value. Throws if the underlying store rejects the write. */
  commit(next: T): void;
  subscribe(listener: Listener): () => void;
  /** Re-read from storage (e.g. after another tab changed it). */
  reload(): void;
  /**
   * Re-read from storage only if the stored value changed since this
   * repository last read or wrote it (another tab wrote it), and return the
   * current value. Call before a read-modify-write so it starts from what is
   * really stored, not from a stale cache.
   */
  sync(): T;
  readonly key: string;
}

export interface RepositoryOptions {
  /**
   * When the stored document was written by a newer version of Wize, refuse
   * to write over it (commit throws NewerVersionError) until it is read again
   * as a version this build understands. Use for documents whose loss a stale
   * tab must never cause.
   */
  protectNewer?: boolean;
}

export function createRepository<T>(kv: KeyValueStore, spec: DocumentSpec<T>, options: RepositoryOptions = {}): Repository<T> {
  let raw = kv.get(spec.key);
  let { value, status } = parseDocument(kv, spec, raw);
  const listeners = new Set<Listener>();
  const emit = () => listeners.forEach((l) => l());

  const read = () => {
    raw = kv.get(spec.key);
    ({ value, status } = parseDocument(kv, spec, raw));
  };

  return {
    key: spec.key,
    get readStatus() {
      return status;
    },
    getSnapshot: () => value,
    commit(next) {
      if (options.protectNewer && status === 'newer') throw new NewerVersionError(spec.key);
      writeDocument(kv, spec, next); // throws before state changes if storage fails
      value = next;
      raw = kv.get(spec.key);
      if (status !== 'ok') status = 'ok';
      emit();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    reload() {
      read();
      emit();
    },
    sync() {
      if (kv.get(spec.key) !== raw) {
        read();
        emit();
      }
      return value;
    },
  };
}
