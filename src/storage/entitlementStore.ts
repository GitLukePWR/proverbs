import { type Entitlement, FREE_ENTITLEMENT, isPlan, type Plan, sanitizeEntitlement } from '../domain/entitlement';
import { NAMESPACE, type DocumentSpec, isObject } from './document';
import type { KeyValueStore } from './kv';
import { createRepository, type Repository } from './repository';

/**
 * The demo purchase record: what a payment provider's server would hold for
 * this buyer. The mock provider reads it back on Restore.
 */
export interface MockAccount {
  /** The plan bought. None for the free trial, which becomes nothing. */
  plan?: Plan;
  /** ISO time of the (simulated) purchase. */
  purchasedAt: string;
  /** ISO time the demo subscription was ended, if it was. */
  endedAt?: string;
  /** ISO time the free trial ends, if this was one. */
  trialEndsAt?: string;
}

/**
 * The mock entitlement (`wize.entitlement`), used only while payments are
 * not set up (see docs/payments-setup.md).
 *
 * - `entitlement` is what this device currently has.
 * - `account` stands in for the payment provider's record of the purchase,
 *   so Restore has something to read back. With real payments it lives on a
 *   server, never here.
 *
 * Device-only and left out of backups: a backup must never be a way to
 * grant Premium. It holds no journal text and no personal details.
 */
export interface EntitlementState {
  entitlement: Entitlement;
  account: MockAccount | null;
}

const isIsoTime = (v: unknown): v is string => typeof v === 'string' && v.length <= 40 && !Number.isNaN(Date.parse(v));

function sanitizeAccount(raw: unknown): MockAccount | null {
  if (!isObject(raw) || !isIsoTime(raw.purchasedAt)) return null;
  const account: MockAccount = { purchasedAt: raw.purchasedAt };
  if (isIsoTime(raw.trialEndsAt)) account.trialEndsAt = raw.trialEndsAt;
  else if (isPlan(raw.plan)) account.plan = raw.plan;
  else return null;
  if (isIsoTime(raw.endedAt)) account.endedAt = raw.endedAt;
  return account;
}

export const entitlementSpec: DocumentSpec<EntitlementState> = {
  key: `${NAMESPACE}.entitlement`,
  version: 1,
  defaultValue: () => ({ entitlement: FREE_ENTITLEMENT, account: null }),
  sanitize(data) {
    const d = isObject(data) ? data : {};
    const entitlement = sanitizeEntitlement(d.entitlement);
    // Only the mock writes this document; anything else claiming Premium here is ignored.
    return { entitlement: entitlement.source === 'mock' ? entitlement : FREE_ENTITLEMENT, account: sanitizeAccount(d.account) };
  },
};

export interface EntitlementStore {
  repository: Repository<EntitlementState>;
  /** Replace the stored state (re-reading first is the caller's job via `repository.sync`). Throws if storage rejects it. */
  write(next: EntitlementState): void;
}

export function createEntitlementStore(kv: KeyValueStore): EntitlementStore {
  // A document from a newer Wize is never overwritten by a stale tab.
  const repository = createRepository(kv, entitlementSpec, { protectNewer: true });
  return {
    repository,
    write: (next) => repository.commit(next),
  };
}
