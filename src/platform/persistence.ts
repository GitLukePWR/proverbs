/**
 * Persistent storage (StorageManager API). Without it, browsers may clear a
 * site's data under storage pressure, and Safari may clear it after a period
 * without visits. A native build would not need this.
 */
export type PersistenceState = 'persisted' | 'not-persisted' | 'unsupported';

const supported = () => typeof navigator !== 'undefined' && !!navigator.storage?.persist && !!navigator.storage?.persisted;

export async function getPersistenceState(): Promise<PersistenceState> {
  if (!supported()) return 'unsupported';
  try {
    return (await navigator.storage.persisted()) ? 'persisted' : 'not-persisted';
  } catch {
    return 'unsupported';
  }
}

/** Ask the browser to keep Wize's data. Some browsers decide silently; Firefox asks the user. */
export async function requestPersistence(): Promise<PersistenceState> {
  if (!supported()) return 'unsupported';
  try {
    return (await navigator.storage.persist()) ? 'persisted' : 'not-persisted';
  } catch {
    return 'not-persisted';
  }
}
