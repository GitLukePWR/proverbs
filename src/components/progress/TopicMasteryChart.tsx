import { topicLabel } from '../../content/topics';
import type { TopicMastery } from '../../domain/progress';
import { ChartCard } from './ChartCard';

function Swatch({ kind }: { kind: 'strong' | 'learning' | 'notYet' }) {
  const style =
    kind === 'strong'
      ? { backgroundColor: 'var(--color-chart-strong)' }
      : kind === 'learning'
        ? undefined
        : { backgroundColor: 'var(--color-chart-track)' };
  return <span aria-hidden className={`inline-block h-2.5 w-2.5 shrink-0 rounded-[3px] ${kind === 'learning' ? 'chart-learning' : ''}`} style={style} />;
}

export function topicSummary(rows: readonly TopicMastery[]): string {
  const started = rows.filter((r) => r.strong + r.learning > 0);
  if (started.length === 0) return 'As you practise, each topic fills in here.';
  const best = [...rows].sort((a, b) => b.strong / (b.total || 1) - a.strong / (a.total || 1) || b.learning - a.learning)[0]!;
  const strongTotal = rows.some((r) => r.strong > 0);
  return strongTotal
    ? `You’ve started ${started.length} of ${rows.length} topics. ${topicLabel(best.topic)} is the most settled so far.`
    : `You’ve started ${started.length} of ${rows.length} topics. Proverbs become strong after a week or more of review.`;
}

/**
 * Mastery by topic: one bar per topic, split into strong or mastered,
 * still learning, and not yet started (one hue, darker for more settled),
 * with the counts written beside it so nothing relies on colour.
 */
export function TopicMasteryChart({ rows }: { rows: readonly TopicMastery[] }) {
  return (
    <ChartCard
      title="Mastery by topic"
      summary={topicSummary(rows)}
      table={{
        caption: 'Proverbs in each topic by how well they are known',
        columns: ['Topic', 'Strong or mastered', 'Learning', 'Not yet', 'In the library'],
        rows: rows.map((r) => [topicLabel(r.topic), r.strong, r.learning, r.notYet, r.total]),
      }}
      footnote="A proverb on two topics counts in both."
    >
      <ul aria-hidden className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-caption text-muted">
        <li className="flex items-center gap-1.5">
          <Swatch kind="strong" /> Strong or mastered
        </li>
        <li className="flex items-center gap-1.5">
          <Swatch kind="learning" /> Learning
        </li>
        <li className="flex items-center gap-1.5">
          <Swatch kind="notYet" /> Not yet
        </li>
      </ul>
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.topic} className="grid grid-cols-[minmax(0,7.5rem)_1fr] items-center gap-x-3 gap-y-1 sm:grid-cols-[9rem_1fr_10rem]">
            <span className="text-body-sm leading-snug text-ink [overflow-wrap:anywhere]">{topicLabel(r.topic)}</span>
            <span aria-hidden className="flex h-2.5 gap-[2px] overflow-hidden rounded-[4px]" style={{ backgroundColor: 'var(--color-chart-track)' }}>
              {r.strong > 0 && <span className="chart-mark h-full" style={{ width: `${(r.strong / r.total) * 100}%`, backgroundColor: 'var(--color-chart-strong)' }} />}
              {r.learning > 0 && <span className="chart-learning h-full" style={{ width: `${(r.learning / r.total) * 100}%` }} />}
            </span>
            <span className="col-start-2 text-caption tabular-nums text-muted sm:col-start-3 sm:text-right">
              {r.strong} strong · {r.learning} learning of {r.total}
            </span>
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}
