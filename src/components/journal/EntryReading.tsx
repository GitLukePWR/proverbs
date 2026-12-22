import { Footprints, PenLine } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';
import { services } from '../../app/services';
import { PROMPT_LABELS, writtenParts } from '../../domain/journal';
import type { JournalEntry, ReflectionPrompts } from '../../domain/types';
import { EntryFooter } from '../EntryFooter';
import { StorageWarning } from '../StorageWarning';

/**
 * A saved reflection, for reading: the user's own words in serif, each under
 * the question it answers. Questions left blank stay out of the way until
 * Edit opens the same entry in the editor (ReflectionJournal), which shares
 * this card's heading and foot so the change is calm.
 */
export function EntryReading({ entry, prompts, onEdit, focusEdit = false }: { entry: JournalEntry; prompts: ReflectionPrompts; onEdit: () => void; focusEdit?: boolean }) {
  const headingId = useId();
  const editRef = useRef<HTMLButtonElement>(null);
  const parts = writtenParts(entry);

  // Back from the editor: its Done button is gone, so focus returns to the control that opened it.
  useEffect(() => {
    if (focusEdit) editRef.current?.focus();
  }, [focusEdit]);

  return (
    <section aria-labelledby={headingId} className="card p-card" data-entry-reading>
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <PenLine size={16} className="shrink-0 text-sage-deep" aria-hidden />
            <h2 id={headingId} className="eyebrow">
              Your Reflection
            </h2>
          </div>
          <p className="mt-2 font-serif text-title text-forest">What you wrote</p>
        </div>
        <button ref={editRef} type="button" className="btn-quiet shrink-0 scroll-mt-24" onClick={onEdit} aria-label="Edit this reflection">
          Edit
        </button>
      </header>

      {!services.storageIsPersistent && <StorageWarning className="mt-5" />}

      {parts.length > 0 ? (
        <dl className="mt-6 space-y-7">
          {parts.map(({ part, text }) => {
            const question = part === 'notes' ? '' : prompts[part].trim();
            return (
              <div key={part} data-entry-part={part}>
                <dt>
                  <span className="flex items-center gap-1.5 text-micro font-semibold uppercase tracking-[0.14em] text-muted">
                    {part === 'act' && <Footprints size={16} className="text-sage-deep" aria-hidden />}
                    {part === 'notes' ? 'Notes' : PROMPT_LABELS[part]}
                  </span>
                  {question && <span className="mt-1 block text-body-sm leading-snug text-muted text-pretty">{question}</span>}
                </dt>
                <dd className="own-words mt-2.5 whitespace-pre-line border-l-2 border-sage pl-4 text-ink text-pretty">{text}</dd>
              </div>
            );
          })}
        </dl>
      ) : (
        <p className="mt-6 text-body-sm text-muted">Nothing is written here now. Edit it to start again, or delete the entry below.</p>
      )}

      <EntryFooter createdAt={entry.createdAt} updatedAt={entry.updatedAt} />
    </section>
  );
}
