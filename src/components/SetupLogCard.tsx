import { Download, Trash2 } from 'lucide-react';
import { useRef } from 'react';
import { services } from '../app/services';
import { useRepository } from '../hooks/useStores';
import { downloadFile } from '../platform/download';
import { useToast } from './Toast';

/** Settings › Privacy: what the setup log holds, a copy of it, and a way to clear it. */
export function SetupLogCard() {
  const log = useRepository(services.setupLog.repository);
  const toast = useToast();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const empty = log.events.length === 0;
  return (
    <section aria-labelledby="setup-log" className="card space-y-4 p-card text-body-sm leading-relaxed text-muted" data-setup-log>
      <h2 ref={headingRef} id="setup-log" tabIndex={-1} className="font-serif text-title text-forest outline-none">
        Setup log
      </h2>
      <p>
        Wize keeps a short log of how setting up went: which steps you opened, how long they took, whether you answered,
        chose the “no preference” option or left it blank, whether you tried Premium, and which days you finished. It never says what you picked, your topics, your
        name or anything from your journal. It stays on this device and is never sent.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn-quiet"
          disabled={empty}
          onClick={() => {
            try {
              downloadFile('wize-setup-log.json', JSON.stringify(log, null, 2), 'application/json');
            } catch {
              toast('Could not create the file');
            }
          }}
        >
          <Download size={16} aria-hidden /> Download a copy
        </button>
        <button
          type="button"
          className="btn-quiet"
          disabled={empty}
          onClick={() => {
            services.setupLog.clear();
            // Both buttons are off now: keep focus on the card.
            headingRef.current?.focus();
            toast('Setup log cleared');
          }}
        >
          <Trash2 size={16} aria-hidden /> Clear the log
        </button>
      </div>
      {empty && <p className="text-caption">The log is empty.</p>}
    </section>
  );
}
