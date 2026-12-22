import { Award, ChevronDown, Circle, EyeOff } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { followingInSet, groupAchievements, type AchievementStatus } from '../../domain/achievements';
import { itemFrom } from '../../domain/character';
import { TIER_LABELS } from '../../domain/progression';
import { useClaimAchievements } from '../../hooks/useProgress';
import { shortDay } from './ChartCard';

/** Reached ones shown before the rest are folded. */
const REACHED_SHOWN = 6;

/**
 * Every achievement: what you have reached first, then the next few, then
 * the rest behind "Show more". Of a set (10, 50, 200 days) only the next is
 * shown ahead, with a line on what follows. Hidden ones are only counted.
 * All free; nothing compares you with anyone.
 */
export function AchievementList({ statuses, run }: { statuses: readonly AchievementStatus[]; /** Days in a row now. */ run: number }) {
  const { reached, next, later, hidden } = groupAchievements(statuses, run);
  const fold = reached.length - REACHED_SHOWN > 1 ? REACHED_SHOWN : reached.length;
  return (
    <div className="space-y-section">
      {reached.length > 0 && (
        <Group title="Reached">
          <Cards statuses={reached.slice(0, fold)} />
          <Folded statuses={reached.slice(fold)} />
        </Group>
      )}
      {next.length > 0 && (
        <Group title="Next">
          <Cards statuses={next} />
          <Folded statuses={later} />
        </Group>
      )}
      {hidden > 0 && (
        <Group title="Hidden">
          <p className="flex items-center gap-3.5 rounded-2xl border border-dashed border-line-strong p-card text-body-sm leading-relaxed text-muted" data-achievements-hidden={hidden}>
            <span aria-hidden className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong text-faint">
              <EyeOff size={20} strokeWidth={1.5} />
            </span>
            {hidden === 1 ? 'One still to find. It appears here once you reach it.' : `${hidden} still to find. Each appears here once you reach it.`}
          </p>
        </Group>
      )}
    </div>
  );
}

function Folded({ statuses }: { statuses: readonly AchievementStatus[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (statuses.length === 0) return null;
  return (
    <>
      <button type="button" className="btn-quiet mt-stack w-full sm:w-auto" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {open ? 'Show fewer' : `Show ${statuses.length} more`}
        <ChevronDown size={16} aria-hidden className={`transition-transform duration-[var(--motion-base)] ease-calm ${open ? 'rotate-180' : ''}`} />
      </button>
      <div id={id} hidden={!open} className="animate-fade mt-stack">
        {open && <Cards statuses={statuses} />}
      </div>
    </>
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
              <p className="mt-1.5 text-caption font-medium text-sage-deep">
                {TIER_LABELS[a.tier]} · {a.seenOn && !a.undated ? `Reached ${shortDay(a.seenOn)}` : 'Reached'}
              </p>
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
            <Also status={a} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Its tier while ahead, what it unlocks, and what follows it in a set. */
function Also({ status }: { status: AchievementStatus }) {
  const item = itemFrom(status.id);
  const following = status.earned ? null : followingInSet(status);
  const parts = [
    !status.earned && TIER_LABELS[status.tier],
    item && (status.earned ? `Unlocked the ${item.name}` : `Unlocks the ${item.name}`),
    following && `Then ${following.title}`,
  ].filter(Boolean);
  if (parts.length === 0) return null;
  return <p className="mt-1.5 text-caption text-muted">{parts.join(' · ')}</p>;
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
