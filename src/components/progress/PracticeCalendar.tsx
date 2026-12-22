import { Check, Snowflake } from 'lucide-react';
import { fromDateKey } from '../../domain/dates';
import type { DayCell } from '../../domain/progress';
import { ChartCard, dayLabel, shortDay } from './ChartCard';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const STATE_WORDS: Record<DayCell['state'], string> = {
  practised: 'Practised',
  covered: 'Covered by a streak freeze',
  rest: 'Rest day',
  future: 'Still to come',
};

/** One day of the calendar: filled when practised, hatched when a freeze covered it, an empty square on a rest day. */
function Cell({ day }: { day: DayCell }) {
  const base = 'block aspect-square w-full rounded-[4px]';
  if (day.state === 'practised') return <span className={`chart-mark ${base}`} style={{ backgroundColor: 'var(--color-chart-strong)' }} title={`${dayLabel(day.day)}: ${day.xp} XP`} />;
  if (day.state === 'covered') return <span className={`cell-covered ${base}`} title={`${dayLabel(day.day)}: covered by a streak freeze`} />;
  if (day.state === 'future') return <span className={base} />;
  return <span className={base} style={{ backgroundColor: 'var(--color-chart-track)' }} title={dayLabel(day.day)} />;
}

export function calendarSummary(weeks: readonly DayCell[][]): string {
  const days = weeks.flat();
  const practised = days.filter((d) => d.state === 'practised').length;
  const covered = days.filter((d) => d.state === 'covered').length;
  if (practised === 0) return `Days you practise fill in here, ${weeks.length} weeks at a time.`;
  return `${plural(practised, 'day', 'days')} of practice in the last ${weeks.length} weeks${covered ? `, and ${plural(covered, 'day', 'days')} covered by a streak freeze` : ''}.`;
}

/**
 * The history calendar: the last 12 weeks, a column per week (Monday at the
 * top) and a square per day. Practised days are filled, days a streak
 * freeze covered are hatched, rest days are plain, so the three never rely
 * on colour alone. The table lists each week's days in words.
 */
export function PracticeCalendar({ weeks }: { weeks: readonly DayCell[][] }) {
  const monthLabels = weeks.map((week, i) => {
    const first = week[0]!;
    const month = fromDateKey(first.day).getMonth();
    const prev = i > 0 ? fromDateKey(weeks[i - 1]![0]!.day).getMonth() : null;
    return i === 0 || month !== prev ? fromDateKey(first.day).toLocaleDateString('en-GB', { month: 'short' }) : '';
  });

  return (
    <ChartCard
      title="Practice calendar"
      summary={calendarSummary(weeks)}
      table={{
        caption: 'Practice each week',
        columns: ['Week starting', 'Days practised', 'Covered by a freeze'],
        rows: [...weeks].reverse().map((week) => [
          shortDay(week[0]!.day),
          week.filter((d) => d.state === 'practised').map((d) => WEEKDAYS[(fromDateKey(d.day).getDay() + 6) % 7]).join(', ') || 'None',
          week.filter((d) => d.state === 'covered').map((d) => WEEKDAYS[(fromDateKey(d.day).getDay() + 6) % 7]).join(', ') || '–',
        ]),
      }}
    >
      <div
        aria-hidden
        className="grid max-w-[25rem] items-center gap-[3px] text-micro leading-none text-muted"
        style={{ gridTemplateColumns: `2rem repeat(${weeks.length}, minmax(0, 1fr))` }}
      >
        <span />
        {monthLabels.map((m, i) => (
          <span key={`m${i}`} className="overflow-visible whitespace-nowrap pb-1">
            {m}
          </span>
        ))}
        {WEEKDAYS.map((label, row) => [
          <span key={label}>{row % 2 === 0 ? label : ''}</span>,
          ...weeks.map((week) => <Cell key={week[row]!.day} day={week[row]!} />),
        ])}
      </div>
      <ul aria-hidden className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-caption text-muted">
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: 'var(--color-chart-strong)' }} /> Practised
        </li>
        <li className="flex items-center gap-1.5">
          <span className="cell-covered h-3 w-3 rounded-[3px]" /> Covered by a streak freeze
        </li>
        <li className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: 'var(--color-chart-track)' }} /> Rest day
        </li>
      </ul>
    </ChartCard>
  );
}

/**
 * This week, Monday to Sunday (free): a tick on each day practised, a
 * snowflake on a day a streak freeze covered. Every day is described in
 * words for screen readers.
 */
/** `current` rings one day (the day a Done panel is about). */
export function WeekStrip({ days, current }: { days: readonly DayCell[]; current?: string }) {
  return (
    <ol aria-label="This week, Monday to Sunday" className="grid grid-cols-7 gap-1.5">
      {days.map((d) => {
        const weekday = WEEKDAYS[(fromDateKey(d.day).getDay() + 6) % 7]!;
        return (
          <li key={d.day} className="flex flex-col items-center gap-1.5">
            <span className="text-micro font-medium text-muted" aria-hidden>
              {weekday.slice(0, 1)}
            </span>
            <span
              aria-hidden
              className={`flex aspect-square w-full max-w-9 items-center justify-center rounded-full ${d.day === current ? 'ring-2 ring-forest/40 ring-offset-2 ring-offset-paper ' : ''}${
                d.state === 'practised'
                  ? 'chart-mark text-cream'
                  : d.state === 'covered'
                    ? 'border border-sage-deep text-sage-deep'
                    : d.state === 'future'
                      ? 'border border-dashed border-line-strong'
                      : 'border border-line-strong'
              }`}
              style={d.state === 'practised' ? { backgroundColor: 'var(--color-chart-strong)', color: 'var(--color-paper)' } : undefined}
            >
              {d.state === 'practised' && <Check size={16} strokeWidth={2.5} />}
              {d.state === 'covered' && <Snowflake size={16} />}
            </span>
            <span className="sr-only">
              {dayLabel(d.day)}: {STATE_WORDS[d.state]}
              {d.state === 'practised' ? `, ${d.xp} XP` : ''}
            </span>
            <span aria-hidden className="h-4 text-micro tabular-nums text-muted">
              {d.state === 'practised' ? d.xp : ''}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
