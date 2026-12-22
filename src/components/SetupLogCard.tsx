import { Download, Trash2 } from 'lucide-react';
import { services } from '../app/services';
import { useRepository } from '../hooks/useStores';
import { downloadFile } from '../platform/download';
import { useToast } from './Toast';

/** Settings › Privacy: what the setup log holds, a copy of it, and a way to clear it. */
export function SetupLogCard() {
  const log = useRepository(services.setupLog.repository);
  const toast = useToast();
  const empty = log.events.length === 0;
  return (
    <section aria-labelledby="setup-log" className="card space-y-4 p-card text-body-sm leading-relaxed text-muted" data-setup-log>
      <h2 id="setup-log" className="font-serif text-title text-forest">
        Setup log
      </h2>
      <p>
        Wize keeps a short log of how setting up went: which steps were opened, how long they took, whether Premium was tried, and which days you finished. It
        never holds your answers, your name or anything from your journal. It stays on this device and is never sent.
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
