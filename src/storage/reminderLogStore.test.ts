import { describe, expect, it } from 'vitest';
import { createMemoryStore } from './kv';
import { createReminderLogStore } from './reminderLogStore';

describe('reminder log', () => {
  it('lets one claim through per day', () => {
    const log = createReminderLogStore(createMemoryStore());
    expect(log.repository.getSnapshot().lastNotifiedOn).toBeNull();
    expect(log.claim('2026-12-07')).toBe(true);
    expect(log.claim('2026-12-07')).toBe(false);
    expect(log.claim('2026-12-08')).toBe(true);
    expect(log.repository.getSnapshot().lastNotifiedOn).toBe('2026-12-08');
  });

  it('sees a claim made by another tab, even with a stale cache', () => {
    const kv = createMemoryStore();
    const tabA = createReminderLogStore(kv);
    const tabB = createReminderLogStore(kv);
    expect(tabA.claim('2026-12-07')).toBe(true);
    // Tab B never heard a storage event, but re-reads before claiming.
    expect(tabB.claim('2026-12-07')).toBe(false);
    expect(tabB.repository.getSnapshot().lastNotifiedOn).toBe('2026-12-07');
  });

  it('stays quiet when the claim cannot be saved', () => {
    const kv = createMemoryStore();
    kv.set = () => {
      throw new Error('quota');
    };
    expect(createReminderLogStore(kv).claim('2026-12-07')).toBe(false);
  });

  it('releases a claim whose reminder could not be shown, unless another tab wrote since', () => {
    const kv = createMemoryStore();
    const log = createReminderLogStore(kv);
    log.claim('2026-12-06');
    expect(log.claim('2026-12-07')).toBe(true);
    log.release('2026-12-07', '2026-12-06');
    expect(log.repository.getSnapshot().lastNotifiedOn).toBe('2026-12-06');
    expect(log.claim('2026-12-07')).toBe(true);

    // Another tab has moved on to a later day: leave it.
    createReminderLogStore(kv).claim('2026-12-08');
    log.release('2026-12-07', '2026-12-06');
    expect(createReminderLogStore(kv).repository.getSnapshot().lastNotifiedOn).toBe('2026-12-08');
  });

  it('ignores unreadable dates', () => {
    const kv = createMemoryStore({ 'wize.reminderLog': JSON.stringify({ version: 1, data: { lastNotifiedOn: 'yesterday' } }) });
    expect(createReminderLogStore(kv).repository.getSnapshot().lastNotifiedOn).toBeNull();
  });
});
