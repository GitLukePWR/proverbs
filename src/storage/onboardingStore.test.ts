import { describe, expect, it } from 'vitest';
import { MAX_SETUP_EVENTS } from '../domain/setupLog';
import { createMemoryStore } from './kv';
import { createOnboardingStore, type OnboardingDraft } from './onboardingStore';
import { createSetupLogStore } from './setupLogStore';

const draft: OnboardingDraft = { stage: 'time', answers: { why: 'looking', where: [] }, startedAt: '2026-12-01T09:00:00.000Z', updatedAt: '2026-12-01T09:01:00.000Z' };

describe('setup part-way through', () => {
  it('is there on the next visit, however late, for someone new', () => {
    const kv = createMemoryStore();
    createOnboardingStore(kv).save(draft);
    expect(createOnboardingStore(kv).resume(new Date('2027-06-01'), null)).toEqual(draft);
  });
  it('lasts a day for someone running it again', () => {
    const store = createOnboardingStore(createMemoryStore());
    const again = { ...draft, basis: 'A' };
    store.save(again);
    expect(store.resume(new Date('2026-12-02T08:00:00Z'), 'A')).toEqual(again);
    expect(store.resume(new Date('2026-12-02T08:00:00Z'), 'B')).toBeNull();
    expect(store.resume(new Date('2026-12-02T10:00:00Z'), 'A')).toBeNull();
  });
  it('begins again from anything it can’t read', () => {
    const kv = createMemoryStore();
    kv.set('wize.onboarding', JSON.stringify({ version: 1, data: { stage: 'gone', answers: {} } }));
    expect(createOnboardingStore(kv).resume(new Date(), null)).toBeNull();
  });
});

describe('the setup log', () => {
  const day = (n: number) => new Date(2026, 11, n, 9);
  it('counts finished days from the first visit, once each, and only if setup was opened', () => {
    let now = day(1);
    const log = createSetupLogStore(createMemoryStore(), () => now);
    log.sessionCompleted('2026-12-01');
    expect(log.repository.getSnapshot().events).toEqual([]);
    log.add({ name: 'onboarding_started', version: 'x' });
    now = day(8);
    log.sessionCompleted('2026-12-08');
    log.sessionCompleted('2026-12-08');
    expect(log.repository.getSnapshot().events.slice(1)).toEqual([{ at: now.toISOString(), name: 'session_completed', day: '2026-12-08', daysSinceStart: 7 }]);
  });
  it('keeps no field it doesn’t know, whatever it is given or finds stored', () => {
    const kv = createMemoryStore();
    const log = createSetupLogStore(kv);
    log.add({ name: 'onboarding_step_done', step: 'name', answered: 'answered', seconds: 3, value: 'Ruth' } as never);
    log.add({ name: 'journal', text: 'private' } as never);
    expect(kv.get('wize.setupLog')).not.toMatch(/Ruth|private/);
    expect(log.repository.getSnapshot().events).toHaveLength(1);
  });
  it('lets the oldest go, and never forgets the first day', () => {
    const log = createSetupLogStore(createMemoryStore(), () => day(1));
    log.add({ name: 'onboarding_started', version: 'x' });
    for (let i = 0; i < MAX_SETUP_EVENTS + 5; i++) log.add({ name: 'onboarding_back', step: 'why' });
    expect(log.repository.getSnapshot().events).toHaveLength(MAX_SETUP_EVENTS);
    expect(log.repository.getSnapshot().startedOn).toBe('2026-12-01');
  });
});
