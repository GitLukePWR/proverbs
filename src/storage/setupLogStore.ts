import { toDateKey } from '../domain/dates';
import { MAX_SETUP_EVENTS, type NewSetupEvent, sanitizeSetupEvent, sessionEvent, type SetupEvent } from '../domain/setupLog';
import type { DateKey } from '../domain/types';
import { NAMESPACE, type DocumentSpec, isObject } from './document';
import type { KeyValueStore } from './kv';
import { createRepository, type Repository } from './repository';

/** The setup log (see `domain/setupLog.ts`). `startedOn` outlives the oldest events, so days are always counted from the first visit. */
export interface SetupLog {
  startedOn: DateKey | null;
  events: SetupEvent[];
}

export const setupLogSpec: DocumentSpec<SetupLog> = {
  key: `${NAMESPACE}.setupLog`,
  version: 1,
  defaultValue: () => ({ startedOn: null, events: [] }),
  sanitize(data) {
    const d = isObject(data) ? data : {};
    const events = (Array.isArray(d.events) ? d.events : []).map(sanitizeSetupEvent).filter((e) => e !== null);
    const first = events.find((e) => e.name === 'onboarding_started');
    const startedOn = typeof d.startedOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.startedOn) ? d.startedOn : first ? toDateKey(new Date(first.at)) : null;
    return { startedOn, events: events.slice(-MAX_SETUP_EVENTS) };
  },
};

export interface SetupLogStore {
  repository: Repository<SetupLog>;
  /** Add an event. Never throws: the log is never worth interrupting anyone for. */
  add(event: NewSetupEvent): void;
  /** Note a finished day, once. Does nothing if setup was never opened here. */
  sessionCompleted(day: DateKey): void;
  clear(): void;
}

export function createSetupLogStore(kv: KeyValueStore, now: () => Date = () => new Date()): SetupLogStore {
  const repository = createRepository(kv, setupLogSpec);
  const write = (next: SetupLog) => {
    try {
      repository.commit(next);
    } catch {
      // Storage full or unavailable: no log.
    }
  };
  const add = (event: NewSetupEvent) => {
    const at = now();
    const clean = sanitizeSetupEvent({ ...event, at: at.toISOString() });
    if (!clean) return;
    const log = repository.sync();
    const startedOn = log.startedOn ?? (clean.name === 'onboarding_started' ? toDateKey(at) : null);
    write({ startedOn, events: [...log.events, clean].slice(-MAX_SETUP_EVENTS) });
  };
  return {
    repository,
    add,
    sessionCompleted(day) {
      const { events, startedOn } = repository.sync();
      const event = sessionEvent(events, day, startedOn);
      if (event) add(event);
    },
    clear: () => write(setupLogSpec.defaultValue()),
  };
}
