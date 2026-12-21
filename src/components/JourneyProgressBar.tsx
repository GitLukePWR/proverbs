/**
 * "2 of 5 reflected" with a thin bar. The text carries the meaning; the bar is
 * decoration. It grows with a transform so it stays smooth, and reduced motion
 * makes it instant (global rule in index.css).
 */
export function JourneyProgressBar({ done, total, compact = false }: { done: number; total: number; compact?: boolean }) {
  const ratio = total > 0 ? done / total : 0;
  return (
    <div>
      <p className={`${compact ? 'text-caption' : 'text-body-sm'} text-muted tabular-nums`}>
        {done === 0 ? `${total} steps` : `${done} of ${total} reflected`}
      </p>
      <div aria-hidden className={`mt-1.5 overflow-hidden rounded-full bg-sage-wash ${compact ? 'h-1' : 'h-1.5'}`}>
        <div
          className="h-full origin-left rounded-full bg-sage-deep transition-transform duration-300 ease-calm"
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
    </div>
  );
}
