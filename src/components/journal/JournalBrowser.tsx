import { X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { entryDay, filterEntries, filterIsUseful, groupByMonth } from '../../domain/journal';
import { getProverb } from '../../content/library';
import type { JournalEntry } from '../../domain/types';
import { EntryCard } from '../EntryCard';
import { SearchField } from '../SearchField';
import { journalVisit } from './journalVisit';

function monthLabel(month: string) {
  const [y, m] = month.split('-').map(Number) as [number, number];
  return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

/**
 * The journal's search and filters. Month and proverb live in the URL so they
 * survive opening an entry and coming back. Search words can reveal private
 * content, so they are kept in memory for this session only: never in the
 * URL or browser history.
 */
export function useJournalFilters(entries: readonly JournalEntry[]) {
  const [params, setParams] = useSearchParams();
  const [text, setTextState] = useState(journalVisit.query);
  const setText = (v: string) => {
    journalVisit.query = v;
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

  // A filter in use is always among its choices, even once its last entry is deleted.
  const months = useMemo(() => {
    const found = [...new Set(entries.map((e) => entryDay(e).slice(0, 7)))];
    return /^\d{4}-(0[1-9]|1[0-2])$/.test(month) && !found.includes(month) ? [...found, month].sort().reverse() : found;
  }, [entries, month]);
  const references = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of entries) map.set(e.proverbId, e.proverbReference);
    const chosen = proverbId && !map.has(proverbId) ? getProverb(proverbId) : undefined;
    if (chosen) map.set(chosen.id, chosen.reference);
    return [...map].sort((a, b) => a[1].localeCompare(b[1], undefined, { numeric: true }));
  }, [entries, proverbId]);
  // Filters appear once there is enough to filter. One in use is never hidden,
  // and one that has been shown stays for this visit, so choosing "All dates",
  // opening an entry or deleting one never takes a control from under the user.
  const wanted = {
    month: !!month || filterIsUseful(entries.length, months.length),
    proverb: !!proverbId || filterIsUseful(entries.length, references.length),
  };
  const [shown, setShown] = useState(journalVisit.filters);
  if ((wanted.month && !shown.month) || (wanted.proverb && !shown.proverb)) {
    setShown({ month: shown.month || wanted.month, proverb: shown.proverb || wanted.proverb });
  }
  useEffect(() => {
    journalVisit.filters = shown;
  }, [shown]);
  const results = filterEntries(entries, { text, month: month || null, proverbId: proverbId || null });
  // Keeps the filters when an entry opens beside the list.
  const search = params.toString();

  // Names what there is to clear.
  const clearLabel = !month && !proverbId ? 'Clear search' : text ? 'Clear search and filters' : 'Clear filters';

  return { shown, clearLabel, text, setText, month, proverbId, setFilter, clear, months, references, results, filtering: !!(text || month || proverbId), search };
}

export type JournalFilters = ReturnType<typeof useJournalFilters>;

/**
 * Search, filters and the list of entries. `selectedId` marks the entry open
 * beside the list on a wide screen; `split` makes picking another one replace
 * the history entry, so Back leaves the journal rather than stepping through
 * every entry looked at.
 */
export function JournalBrowser({ filters, selectedId, split = false }: { filters: JournalFilters; selectedId?: string; split?: boolean }) {
  const { shown, clearLabel, text, setText, month, proverbId, setFilter, clear, months, references, results, filtering, search } = filters;
  const clearAll = () => {
    clear();
    // The button goes with what it cleared. The list, not the search box, so no keyboard pops up.
    document.getElementById('journal-entries-heading')?.focus();
  };
  return (
    <>
      <h2 id="journal-entries-heading" tabIndex={-1} className="sr-only">
        All entries
      </h2>
      <div className="mb-6 space-y-3">
        <SearchField value={text} onChange={setText} label="Search your journal" placeholder="Search your reflections" />
        {(shown.month || shown.proverb) && (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-3">
            {shown.month && (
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
            )}
            {shown.proverb && (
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
            )}
          </div>
        )}
        {/* With no matches the message below carries the way out; the count is still announced. */}
        {filtering && (
          <div className={results.length === 0 ? 'sr-only' : 'flex flex-wrap items-center justify-between gap-x-3 text-body-sm text-muted'}>
            <span aria-live="polite">
              {results.length} {results.length === 1 ? 'match' : 'matches'}
            </span>
            {results.length > 0 && (
              <button type="button" className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-forest hover:underline" onClick={clearAll}>
                <X size={16} aria-hidden /> {clearLabel}
              </button>
            )}
          </div>
        )}
      </div>

      {results.length === 0 && !filtering ? (
        <p className="px-1 text-body-sm text-muted">Nothing written yet.</p>
      ) : results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line-strong px-6 py-10 text-center text-muted">
          <p>{!month && !proverbId ? 'No reflections match that search.' : text ? 'No reflections match that search and those filters.' : 'No reflections match those filters.'}</p>
          <button type="button" className="btn-quiet mt-4" onClick={clearAll}>
            <X size={16} aria-hidden /> {clearLabel}
          </button>
        </div>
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
