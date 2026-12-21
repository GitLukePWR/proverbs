import { ChevronRight, Lock } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router';
import { paywallPath } from '../../domain/entitlement';

const INCLUDED = [
  'XP over the last 30 days',
  'Mastery in each of the 12 topics',
  'Accuracy, week by week',
  'A calendar of your practice days',
  'The themes your reflections return to',
];

/** Outline shapes only: a sense of the charts, with no made-up numbers. */
function Outline() {
  const heights = [30, 55, 20, 70, 45, 85, 40, 60, 25, 75, 50, 65];
  return (
    <div aria-hidden className="grid gap-4 sm:grid-cols-2">
      <div className="flex h-24 items-end gap-1.5 rounded-xl border border-dashed border-line-strong px-3 pb-3">
        {heights.map((h, i) => (
          <span key={i} className="flex-1 rounded-t-[4px] border border-b-0 border-dashed border-line-strong" style={{ height: `${h}%` }} />
        ))}
      </div>
      <div className="flex h-24 flex-col justify-center gap-2.5 rounded-xl border border-dashed border-line-strong px-3">
        {[80, 55, 70].map((w, i) => (
          <span key={i} className="h-2.5 rounded-[4px] border border-dashed border-line-strong" style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  );
}

/**
 * What a free user sees in place of the detailed stats: what they are, an
 * outline of their shape (never fake data), and plainly that they come with
 * Premium. Calm: no countdowns, no nagging, and the free summary above
 * stays complete.
 */
export function LockedStats() {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="card px-5 py-6 md:px-7">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-wash text-forest">
          <Lock size={16} aria-hidden />
        </span>
        <div className="min-w-0">
          <h3 id={headingId} className="font-serif text-title leading-snug text-forest">
            Detailed stats
          </h3>
          <p className="mt-0.5 text-body-sm font-medium text-sage-deep">Included with Wize Premium</p>
        </div>
      </div>
      <p className="mt-4 text-body-sm leading-relaxed text-muted">See how your practice grows over time:</p>
      <ul className="mt-2 space-y-1.5 text-body-sm text-ink">
        {INCLUDED.map((item) => (
          <li key={item} className="flex gap-2.5">
            <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sage-deep" />
            {item}
          </li>
        ))}
      </ul>
      <div className="mt-5">
        <Outline />
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-body-sm leading-relaxed text-muted">Your summary and every achievement stay free, always.</p>
        <Link to={paywallPath('detailedStats')} data-premium-link="detailedStats" className="btn-quiet shrink-0 gap-1">
          See Premium
          <ChevronRight size={16} aria-hidden />
        </Link>
      </div>
    </section>
  );
}
