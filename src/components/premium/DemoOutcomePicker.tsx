import { useId, useState } from 'react';
import { services } from '../../app/services';
import type { DemoOutcome } from '../../platform/entitlement/mockProvider';

const OUTCOMES: readonly [DemoOutcome, string][] = [
  ['success', 'Succeeds'],
  ['cancel', 'Is cancelled'],
  ['fail', 'Fails'],
];

/**
 * Development builds only (callers check `import.meta.env.DEV`, so a
 * production build leaves this out entirely): choose what the next demo
 * purchase does, to see the cancelled and failed states.
 */
export function DemoOutcomePicker({ className = '' }: { className?: string }) {
  const demo = services.demoPayments;
  const [value, setValue] = useState<DemoOutcome>(demo?.nextOutcome ?? 'success');
  const legendId = useId();
  if (!demo) return null;
  return (
    <fieldset aria-labelledby={legendId} className={`rounded-2xl border border-dashed border-line-strong px-4 py-3.5 ${className}`} data-demo-outcome>
      <legend id={legendId} className="px-1 text-caption font-semibold uppercase tracking-wide text-muted">
        Development only: next demo purchase
      </legend>
      <div className="flex flex-wrap gap-2">
        {OUTCOMES.map(([outcome, label]) => (
          <button
            key={outcome}
            type="button"
            className="chip"
            aria-pressed={value === outcome}
            onClick={() => {
              demo.setNextOutcome(outcome);
              setValue(outcome);
            }}
          >
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
