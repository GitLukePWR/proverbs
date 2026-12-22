import { Award, ChevronDown, Circle } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { groupAchievements, type AchievementStatus } from '../../domain/achievements';
import { useClaimAchievements } from '../../hooks/useProgress';
import { shortDay } from './ChartCard';

/**
 * Every achievement: what you have reached first, then the next few, then
 * the rest behind "Show more". All free; nothing compares you with anyone.
 */
export function AchievementList({ statuses, run }: { statuses: readonly AchievementStatus[]; /** Days in a row now. */ run: number }) {
  const { reached, next, later } = groupAchievements(statuses, run);
  const [open, setOpen] = useState(false);
  const moreId = useId();
  return (
    <div className="space-y-section">
      {reached.length > 0 && (
        <Group title="Reached">
          <Cards statuses={reached} />
        </Group>
      )}
      {next.length > 0 && (
        <Group title="Next">
          <Cards statuses={next} />
          {later.length > 0 && (
            <>
              <button type="button" className="btn-quiet mt-stack w-full sm:w-auto" aria-expanded={open} aria-controls={moreId} onClick={() => setOpen((o) => !o)}>
                {open ? 'Show fewer' : `Show ${later.length} more`}
                <ChevronDown size={16} aria-hidden className={`transition-transform duration-[var(--motion-base)] ease-calm ${open ? 'rotate-180' : ''}`} />
              </button>
              <div id={moreId} hidden={!open} className="animate-fade mt-stack">
                {open && <Cards statuses={later} />}
              </div>
            </>
          )}
        </Group>
      )}
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId} className="eyebrow mb-3">
        {title}
      </h3>
      {children}
    </section>
  );
}

/**
 * Reached ones have a filled badge and the word "Reached"; the rest an
 * outline badge, how to reach them and, for counted ones, how far along.
 */
function Cards({ statuses }: { statuses: readonly AchievementStatus[] }) {
  return (
    <ul className="grid grid-cols-1 gap-stack sm:grid-cols-2 lg:grid-cols-3">
      {statuses.map((a) => (
        <li
          key={a.id}
          data-achievement={a.id}
          data-earned={a.earned}
          className={`flex gap-3.5 rounded-2xl border p-card ${a.earned ? 'border-line bg-paper' : 'border-dashed border-line-strong'}`}
        >
          <span
            aria-hidden
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${a.earned ? 'chart-mark text-cream' : 'border border-line-strong text-faint'}`}
            style={a.earned ? { backgroundColor: 'var(--color-chart-strong)', color: 'var(--color-paper)' } : undefined}
          >
            {a.earned ? <Award size={20} strokeWidth={2} /> : <Circle size={20} strokeWidth={1.5} />}
          </span>
          <div className="min-w-0 flex-1">
            <h4 className={`text-ui font-semibold leading-snug ${a.earned ? 'text-ink' : 'text-forest'}`}>{a.title}</h4>
            <p className="mt-0.5 text-body-sm leading-relaxed text-muted">{a.earned ? a.description : a.hint}</p>
            {a.earned ? (
              <p className="mt-1.5 text-caption font-medium text-sage-deep">{a.seenOn ? `Reached ${shortDay(a.seenOn)}` : 'Reached'}</p>
            ) : (
              a.progress && (
                <div className="mt-2">
                  <span aria-hidden className="block h-1.5 overflow-hidden rounded-full" style={{ backgroundColor: 'var(--color-chart-track)' }}>
                    <span
                      className="chart-mark block h-full rounded-full"
                      style={{ width: `${(a.progress.current / a.progress.target) * 100}%`, backgroundColor: 'var(--color-chart-soft)' }}
                    />
                  </span>
                  <p className="mt-1 text-caption tabular-nums text-muted">
                    {a.progress.current} of {a.progress.target}
                  </p>
                </div>
              )
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * On a finish (a lesson, a review, the day's Done card): any achievement
 * just reached, celebrated here instead of with a toast (and noted, so the toast doesn't
 * repeat it). Nothing at all when none was reached.
 */
export function AchievementMoment({ className = 'mt-3 max-w-md' }: { className?: string }) {
  const reached = useClaimAchievements();
  if (reached.length === 0) return null;
  return (
    <section aria-label="Achievement reached" className={`animate-rise mx-auto rounded-2xl border border-line px-4 pb-1.5 pt-3.5 text-left ${className}`}>
      <ul className="space-y-3">
        {reached.map((a) => (
          <li key={a.id} className="flex items-center gap-3.5">
            <span
              aria-hidden
              className="chart-mark flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--color-chart-strong)', color: 'var(--color-paper)' }}
            >
              <Award size={20} />
            </span>
            <p className="min-w-0 text-body-sm leading-relaxed">
              <span className="block font-semibold text-ink">
                {/* The name stays whole, on its own line when both don't fit. */}
                Achievement reached: <span className="inline-block">{a.title}</span>
              </span>
              <span className="block text-muted">{a.description}</span>
            </p>
          </li>
        ))}
      </ul>
      <Link to="/progress?tab=achievements" className="mt-1 inline-flex min-h-11 items-center text-body-sm font-medium text-forest underline decoration-1 underline-offset-4">
        See your achievements
      </Link>
    </section>
  );
}
