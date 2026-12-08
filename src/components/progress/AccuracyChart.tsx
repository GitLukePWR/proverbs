import type { WeekAccuracy } from '../../domain/progress';
import { ChartCard, shortDay } from './ChartCard';

export function accuracySummary(weeks: readonly WeekAccuracy[]): string {
  const known = weeks.filter((w) => w.accuracy !== null);
  if (known.length === 0) return 'Once you answer some exercises, how often you answer well shows here, week by week.';
  const last = known[known.length - 1]!;
  const lastLabel = last === weeks[weeks.length - 1] ? 'This week' : `In the week of ${shortDay(last.week)}`;
  const first = known[0]!;
  const trend =
    known.length < 2 || first.accuracy === last.accuracy
      ? ''
      : last.accuracy! > first.accuracy!
        ? ` Up from ${first.accuracy}% in the week of ${shortDay(first.week)}.`
        : ` It was ${first.accuracy}% in the week of ${shortDay(first.week)}. Harder proverbs and longer gaps bring it down; that’s part of learning.`;
  return `${lastLabel} you answered ${last.accuracy}% well (${last.correct} of ${last.graded}).${trend}`;
}

/** The scale: 100% sits at this share of the plot's height, leaving room for the labels above the columns. */
const FULL = 0.8;

/**
 * Accuracy week by week: one column per week from 0 to 100%, the value on
 * each cap. A week with no answers shows a dash, never a zero, so a rest
 * week doesn't look like a bad one.
 */
export function AccuracyChart({ weeks }: { weeks: readonly WeekAccuracy[] }) {
  return (
    <ChartCard
      title="Accuracy by week"
      summary={accuracySummary(weeks)}
      table={{
        caption: 'Answers given well each week',
        columns: ['Week starting', 'Answered well', 'Answers', 'Accuracy'],
        rows: weeks.map((w) => [shortDay(w.week), w.correct, w.graded, w.accuracy === null ? 'No answers' : `${w.accuracy}%`]),
      }}
      footnote="Scenario choices are judgement calls, so they aren’t counted. Weeks start on Monday."
    >
      <div aria-hidden>
        <div className="relative ml-9 h-36 border-b border-line-strong">
          {[1, 0.5].map((f) => (
            <div key={f} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${f * FULL * 100}%` }}>
              <span className="absolute -left-9 -top-2 w-7 text-right text-[0.68rem] leading-none tabular-nums text-muted">{f * 100}%</span>
            </div>
          ))}
          <div className="absolute inset-0 flex items-end justify-around gap-2">
            {weeks.map((w) => (
              <div key={w.week} className="flex h-full w-full max-w-12 flex-col items-center justify-end">
                <span className="mb-1 text-[0.72rem] font-semibold tabular-nums text-ink">{w.accuracy === null ? '–' : `${w.accuracy}%`}</span>
                {w.accuracy !== null && w.accuracy > 0 && (
                  <div className="chart-mark w-full max-w-6 rounded-t-[4px]" style={{ height: `${w.accuracy * FULL}%`, backgroundColor: 'var(--color-chart-strong)' }} />
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="ml-9 mt-1.5 flex justify-around gap-2 text-[0.68rem] text-muted">
          {weeks.map((w, i) => (
            <span key={w.week} className="w-full max-w-12 whitespace-nowrap text-center">
              {i === weeks.length - 1 ? 'This week' : shortDay(w.week)}
            </span>
          ))}
        </div>
      </div>
    </ChartCard>
  );
}
