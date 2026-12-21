import { ChevronDown } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { fromDateKey } from '../../domain/dates';
import type { DateKey } from '../../domain/types';

/** "Tue 3 Dec": short, for chart labels and tables. */
export const dayLabel = (day: DateKey) => fromDateKey(day).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
/** "3 Dec". */
export const shortDay = (day: DateKey) => fromDateKey(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export interface TableData {
  caption: string;
  columns: string[];
  rows: (string | number)[][];
}

/**
 * One chart: a heading, a plain-words summary (what a screen reader hears
 * instead of the drawing, and what everyone reads first), the chart itself,
 * and the same numbers as a table behind "Show as a table".
 */
export function ChartCard({
  title,
  summary,
  table,
  children,
  footnote,
  id,
}: {
  title: string;
  summary: ReactNode;
  table?: TableData;
  children: ReactNode;
  footnote?: ReactNode;
  id?: string;
}) {
  const headingId = useId();
  return (
    <section id={id} aria-labelledby={headingId} className="card scroll-mt-24 px-5 py-5 md:px-6 md:py-6">
      <h3 id={headingId} className="font-serif text-title leading-snug text-forest">
        {title}
      </h3>
      <p className="mt-1 text-body-sm leading-relaxed text-muted">{summary}</p>
      <div className="mt-5">{children}</div>
      {footnote && <p className="mt-4 text-caption leading-relaxed text-muted">{footnote}</p>}
      {table && <DataTable {...table} />}
    </section>
  );
}

function DataTable({ caption, columns, rows }: TableData) {
  return (
    <details className="group mt-4 border-t border-line pt-1">
      <summary className="-mx-2 inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-full px-2 text-body-sm font-medium text-forest hover:bg-sage-wash [&::-webkit-details-marker]:hidden">
        <ChevronDown size={16} aria-hidden className="transition-transform duration-200 group-open:rotate-180" />
        Show as a table
      </summary>
      <div className="mt-2 max-h-80 overflow-auto rounded-xl border border-line">
        <table className="w-full border-collapse text-left text-body-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="sticky top-0 bg-paper">
            <tr>
              {columns.map((c, i) => (
                <th key={c} scope="col" className={`border-b border-line px-3 py-2 font-semibold text-ink ${i > 0 ? 'text-right' : ''}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} className="border-b border-line last:border-0">
                {row.map((value, i) =>
                  i === 0 ? (
                    <th key={i} scope="row" className="px-3 py-1.5 font-normal text-ink">
                      {value}
                    </th>
                  ) : (
                    <td key={i} className="px-3 py-1.5 text-right tabular-nums text-muted">
                      {value}
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
