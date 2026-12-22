import { topicLabel } from '../../content/topics';
import type { ThemeCount } from '../../domain/progress';
import { ChartCard } from './ChartCard';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function themesSummary(themes: readonly ThemeCount[]): string {
  if (themes.length === 0) return 'When you write reflections, the themes they touch appear here.';
  const [first, second] = themes;
  return second && second.entries === first!.entries
    ? `Your reflections touch ${plural(themes.length, 'theme', 'themes')}. ${topicLabel(first!.topic)} and ${topicLabel(second.topic)} come up most.`
    : `Your reflections touch ${plural(themes.length, 'theme', 'themes')}. ${topicLabel(first!.topic)} comes up most.`;
}

/**
 * Reflection themes: how many reflections touch each topic, by the topics
 * of the proverb each one is about. Bars from one baseline, the count at
 * each tip. Wize never reads what was written.
 */
export function ReflectionThemes({ themes }: { themes: readonly ThemeCount[] }) {
  const most = Math.max(1, ...themes.map((t) => t.entries));
  return (
    <ChartCard
      title="Reflection themes"
      summary={themesSummary(themes)}
      table={
        themes.length
          ? { caption: 'Reflections by theme', columns: ['Theme', 'Reflections'], rows: themes.map((t) => [topicLabel(t.topic), t.entries]) }
          : undefined
      }
      footnote="Counted from the topics of the proverbs you reflected on. Wize never reads or analyses what you write, and it stays on this device."
    >
      {themes.length > 0 && (
        <ul aria-hidden className="space-y-2.5">
          {themes.map((t) => (
            <li key={t.topic} className="grid grid-cols-[minmax(0,7.5rem)_1fr] items-center gap-3 sm:grid-cols-[9rem_1fr]">
              <span className="text-body-sm leading-snug text-ink [overflow-wrap:anywhere]">{topicLabel(t.topic)}</span>
              <span className="flex items-center gap-2">
                <span className="chart-mark h-2.5 rounded-r-[4px]" style={{ width: `${(t.entries / most) * 85}%`, backgroundColor: 'var(--color-chart-strong)' }} />
                <span className="text-caption tabular-nums text-muted">{t.entries}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </ChartCard>
  );
}
