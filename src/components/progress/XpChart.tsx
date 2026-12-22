import { useState } from 'react';
import { type DayXp, niceMax } from '../../domain/progress';
import { ChartCard, dayLabel, shortDay } from './ChartCard';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Plain words for the last 30 days: the total, how many days, and the best day. */
export function xpSummary(series: readonly DayXp[]): string {
  const total = series.reduce((sum, d) => sum + d.xp, 0);
  if (total === 0) return `No XP in the last ${series.length} days yet. Any practice shows up here.`;
  const days = series.filter((d) => d.xp > 0).length;
  const best = series.reduce((a, b) => (b.xp > a.xp ? b : a));
  return `${total} XP over the last ${series.length} days, on ${plural(days, 'day', 'days')}. Most in one day: ${best.xp} XP on ${dayLabel(best.day)}.`;
}

/**
 * XP for each of the last 30 days, as columns from one baseline (one series,
 * one colour, so no legend). Hover or touch a day to read it; the summary
 * and the table carry the same numbers for everyone else.
 */
export function XpChart({ series, goal }: { series: readonly DayXp[]; goal: number }) {
  const [active, setActive] = useState<number | null>(null);
  const top = niceMax(Math.max(goal, ...series.map((d) => d.xp)));
  const shown = series[active ?? series.length - 1];
  const goalAt = (goal / top) * 100;

  return (
    <ChartCard
      title="XP over the last 30 days"
      summary={xpSummary(series)}
      table={{
        caption: 'XP each day for the last 30 days',
        columns: ['Day', 'XP'],
        rows: [...series].reverse().map((d) => [dayLabel(d.day), d.xp]),
      }}
    >
      <p className="mb-2 h-5 text-body-sm tabular-nums text-ink" aria-hidden>
        {shown && (
          <>
            <span className="font-semibold">{shown.xp} XP</span> <span className="text-muted">· {active === null ? 'today' : dayLabel(shown.day)}</span>
          </>
        )}
      </p>
      <div aria-hidden className="relative">
        <div className="relative ml-7 h-36" onPointerLeave={() => setActive(null)}>
          {/* Recessive gridlines at the top of the scale and at half. */}
          {[1, 0.5].map((f) => (
            <div key={f} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${f * 100}%` }}>
              <span className="absolute -left-7 -top-2 w-6 text-right text-micro leading-none tabular-nums text-muted">{Math.round(top * f)}</span>
            </div>
          ))}
          {/* The daily goal, for reference. */}
          <div className="absolute inset-x-0 border-t border-dashed border-line-strong" style={{ bottom: `${goalAt}%` }} />
          <div className="absolute inset-0 flex items-end gap-[2px] border-b border-line-strong">
            {series.map((d, i) => (
              <div
                key={d.day}
                className="relative flex h-full min-w-0 flex-1 items-end justify-center"
                onPointerEnter={() => setActive(i)}
                onPointerDown={() => setActive(i)}
              >
                {d.xp > 0 && (
                  <div
                    className={`chart-mark w-full max-w-6 rounded-t-[4px] transition-opacity duration-200 ${active !== null && active !== i ? 'opacity-55' : ''}`}
                    style={{ height: `${(Math.min(d.xp, top) / top) * 100}%`, backgroundColor: 'var(--color-chart-strong)' }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="ml-7 mt-1.5 flex justify-between text-micro text-muted">
          <span>{shortDay(series[0]!.day)}</span>
          <span>Today</span>
        </div>
      </div>
      <p className="mt-3 flex items-center gap-2 text-caption text-muted" aria-hidden>
        <span className="inline-block w-5 border-t border-dashed border-line-strong" /> Your daily goal, {goal} XP
      </p>
    </ChartCard>
  );
}
