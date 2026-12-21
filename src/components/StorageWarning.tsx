import { TriangleAlert } from 'lucide-react';

/** What happens to writing when the browser won't let Wize store anything. One sentence, the same everywhere. */
export const NOT_STORED_MESSAGE =
  'This browser isn’t allowing Wize to store data (often due to private browsing). Anything you write will be lost when you close or reload this tab.';

/** A quiet, always visible warning. `alert` announces it at once; leave it off where the page already says so by other means. */
export function StorageWarning({ children = NOT_STORED_MESSAGE, id, alert = false, className = '' }: { children?: string; id?: string; alert?: boolean; className?: string }) {
  return (
    <div id={id} role={alert ? 'alert' : undefined} data-storage-warning className={`flex gap-3 rounded-2xl border border-clay/30 bg-clay/5 px-5 py-4 text-body-sm text-ink ${className}`}>
      <TriangleAlert size={20} className="mt-0.5 shrink-0 text-clay" aria-hidden />
      <p>{children}</p>
    </div>
  );
}
