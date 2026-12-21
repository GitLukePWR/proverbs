import { Lock } from 'lucide-react';
import { services } from '../app/services';
import { formatDateTime } from '../domain/dates';

/** The foot of a reflection, written or read: where it is kept, when it was started and last edited. */
export function EntryFooter({ createdAt, updatedAt }: { createdAt?: string; updatedAt?: string }) {
  return (
    <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-caption text-faint">
      <span className="inline-flex items-center gap-1.5">
        <Lock size={16} aria-hidden /> {services.storageIsPersistent ? 'Private to this device' : 'Private to this tab'}
      </span>
      {createdAt && (
        <span>
          Started {formatDateTime(createdAt)}
          {updatedAt && updatedAt !== createdAt && <> · edited {formatDateTime(updatedAt)}</>}
        </span>
      )}
    </footer>
  );
}
