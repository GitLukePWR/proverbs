import { X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { entryDay, filterEntries, groupByMonth } from '../../domain/journal';
import type { JournalEntry } from '../../domain/types';
import { EntryCard } from '../EntryCard';
import { SearchField } from '../SearchField';

function monthLabel(month: string) {
  const [y, m] = month.split('-').map(Number) as [number, number];
  return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

/** Session-only memory of the journal search (not persisted, not in the URL). */
let rememberedQuery = '';

/**
 * The journal's search and filters. Month and proverb live in the URL so they
 * survive opening an entry and coming back. Search words can reveal private
 * content, so they are kept in memory for this session only: never in the
 * URL or browser history.
 */
export function useJournalFilters(entries: readonly JournalEntry[]) {
  const [params, setParams] = useSearchParams();
  const [text, setTextState] = useState(rememberedQuery);
  const setText = (v: string) => {
    rememberedQuery = v;
    setTextState(v);
  };
  const month = params.get('month') ?? '';
  const proverbId = params.get('proverb') ?? '';
  const setFilter = (key: 'month' | 'proverb', value: string) => {
    const p = new URLSearchParams(params);
    if (value) p.set(key, value);
    else p.delete(key);
    setParams(p, { replace: true, preventScrollReset: true });
  };
  const clear = () => {
    setText('');
    setParams(new URLSearchParams(), { replace: true, preventScrollReset: true });
  };

  const months = useMemo(() => [...new Set(entries.map((e) => entryDay(e).slice(0, 7)))], [entries]);
  const references = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of entries) map.set(e.proverbId, e.proverbReference);
    return [...map].sort((a, b) => a[1].localeCompare(b[1], undefined, { numeric: true }));
  }, [entries]);
  const results = filterEntries(entries, { text, month: month || null, proverbId: proverbId || null });
  // Keeps the filters when an entry opens beside the list.
  const search = params.toString();

  return { text, setText, month, proverbId, setFilter, clear, months, references, results, filtering: !!(text || month || proverbId), search };
}

export type JournalFilters = ReturnType<typeof useJournalFilters>;

/**
 * Search, filters and the list of entries. `selectedId` marks the entry open
 * beside the list on a wide screen; `split` makes picking another one replace
 * the history entry, so Back leaves the journal rather than stepping through
 * every entry looked at.
 */
export function JournalBrowser({ filters, selectedId, split = false }: { filters: JournalFilters; selectedId?: string; split?: boolean }) {
  const { text, setText, month, proverbId, setFilter, clear, months, references, results, filtering, search } = filters;
  return (
    <>
      <h2 id="journal-entries-heading" tabIndex={-1} className="sr-only">
        All entries
      </h2>
      <div className="mb-6 space-y-3">
        <SearchField value={text} onChange={setText} label="Search your journal" placeholder="Search your reflections" />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-3">
          <label className="block">
            <span className="sr-only">Filter by month</span>
            <select value={month} onChange={(e) => setFilter('month', e.target.value)} className="field min-h-11 py-2.5 text-body-sm">
              <option value="">All dates</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="sr-only">Filter by proverb</span>
            <select value={proverbId} onChange={(e) => setFilter('proverb', e.target.value)} className="field min-h-11 py-2.5 text-body-sm">
              <option value="">All proverbs</option>
              {references.map(([id, ref]) => (
                <option key={id} value={id}>
                  {ref}
                </option>
              ))}
            </select>
          </label>
        </div>
        {filtering && (
          <div className="flex flex-wrap items-center justify-between gap-x-3 text-body-sm text-muted">
            <span aria-live="polite">
              {results.length} {results.length === 1 ? 'match' : 'matches'}
            </span>
            <button type="button" className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-forest hover:underline" onClick={clear}>
              <X size={16} aria-hidden /> Clear filters
            </button>
          </div>
        )}
      </div>

      {results.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line-strong px-6 py-10 text-center text-muted">No reflections match those filters.</p>
      ) : (
        // By month, newest first: over weeks of entries, the headings say where in time you are.
        <div className="space-y-7">
          {groupByMonth(results).map((group) => (
            <section key={group.month} aria-labelledby={`journal-month-${group.month}`}>
              <h3 id={`journal-month-${group.month}`} className="eyebrow mb-2.5 flex items-baseline justify-between gap-3 px-1" data-journal-month={group.month}>
                {monthLabel(group.month)}
                <span className="text-micro font-medium normal-case tracking-normal text-muted">
                  {group.entries.length} {group.entries.length === 1 ? 'entry' : 'entries'}
                </span>
              </h3>
              <ul className="space-y-3">
                {group.entries.map((e) => (
                  <li key={e.id}>
                    <EntryCard entry={e} compact={split} current={e.id === selectedId} search={search} replace={split} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
