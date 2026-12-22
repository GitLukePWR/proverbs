import { Check, ChevronDown, ChevronRight, CircleCheck, Lock, Play, Route } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router';
import { getProverb } from '../../content/library';
import { topicLabel } from '../../content/topics';
import type { NodeState, PathState, UnitState } from '../../domain/path';
import { MASTERY_LABELS, type MasteryLevel } from '../../domain/learning';
import { paywallPath } from '../../domain/entitlement';
import { MasteryIndicator } from '../MasteryIndicator';

/** The words shown for a lesson: its step title, or the study's one-line gist. */
export function nodeTitle(node: Pick<NodeState, 'proverbId' | 'title'>): string {
  return node.title ?? getProverb(node.proverbId)?.gist ?? '';
}

export const nodeReference = (proverbId: string) => getProverb(proverbId)?.reference ?? proverbId;

/** Folded units named on their card; the count says how many there are. */
const NAMES_SHOWN = 3;

/** "Enough, Staying teachable, Friends worth keeping and more". */
export function namesInBrief(titles: readonly string[]): string {
  if (titles.length > NAMES_SHOWN) return `${titles.slice(0, NAMES_SHOWN).join(', ')} and more`;
  return titles.length < 2 ? (titles[0] ?? '') : `${titles.slice(0, -1).join(', ')} and ${titles.at(-1)}`;
}

/** The DOM id of a unit, for links from the unit index and scrolling to the current unit. */
export const unitAnchor = (unitId: string) => `unit-${unitId}`;

/** Locked units shown in full before the rest are folded into one disclosure. */
export const LOCKED_UNITS_SHOWN = 2;

/**
 * Locked units folded away for a free user: every locked unit after the
 * first LOCKED_UNITS_SHOWN, so the path is not a long run of locks.
 */
export function collapsedUnitIds(state: PathState): Set<string> {
  const locked = state.units.filter((u) => !u.open);
  return new Set(locked.slice(LOCKED_UNITS_SHOWN).map((u) => u.unit.id));
}

export interface JustPractised {
  proverbId: string;
  from: MasteryLevel;
}

interface Props {
  state: PathState;
  onStart: (proverbId: string) => void;
  /** The lesson just come back from, and how well its proverb was known before: what was gained fills once. */
  practised?: JustPractised | null;
  /** Units folded into the "more units" disclosure (see `collapsedUnitIds`). */
  collapsed?: ReadonlySet<string>;
  expanded?: boolean;
  onToggleExpanded?: () => void;
}

/**
 * The path itself: every unit in order, each with its lessons on a quiet
 * vertical line. A unit is a landmark section with a heading, and its
 * lessons are an ordered list of buttons whose names say the reference,
 * the step, the mastery level and whether it is up next. Locked units are
 * shown, calmly, with what they hold; for a free user, all but the first
 * two are folded into one "N more units with Wize Premium" disclosure.
 * Each locked unit, and the disclosure, opens the paywall in one tap.
 */
export function PathMap({ state, onStart, practised = null, collapsed = new Set(), expanded = false, onToggleExpanded }: Props) {
  const panelId = useId();
  const nextId = state.next?.proverbId ?? null;
  const unit = (u: UnitState) => <Unit unit={u} current={state.currentUnitId === u.unit.id} nextId={nextId} practised={practised} onStart={onStart} />;
  const folded = state.units.filter((u) => collapsed.has(u.unit.id));
  return (
    <ol aria-label="Learning path" className="space-y-section">
      {state.units
        .filter((u) => !collapsed.has(u.unit.id))
        .map((u) => (
          <li key={u.unit.id}>{unit(u)}</li>
        ))}
      {folded.length > 0 && (
        <li>
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={onToggleExpanded}
            data-more-units
            className="flex min-h-14 w-full items-start gap-3.5 rounded-2xl border border-dashed border-line-strong bg-cream/60 px-card py-3.5 text-left transition-colors hover:bg-sage-wash/40"
          >
            <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-wash text-sage-deep">
              <Lock size={16} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-x-4 gap-y-1.5 sm:flex-row sm:items-center sm:justify-between">
              <span className="min-w-0">
                <span className="block font-medium text-forest">
                  {folded.length} more {folded.length === 1 ? 'unit' : 'units'} with Wize Premium
                </span>
                <span aria-hidden className="mt-0.5 block text-body-sm leading-snug text-muted text-pretty">
                  {namesInBrief(folded.map((u) => u.unit.title))}
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 text-body-sm font-medium text-forest">
                {expanded ? 'Show fewer' : 'See all'}
                <ChevronDown size={16} aria-hidden className={`transition-transform duration-[var(--motion-base)] ease-calm ${expanded ? 'rotate-180' : ''}`} />
              </span>
            </span>
          </button>
          <p className="mt-2 text-body-sm text-muted">
            <Link
              to={paywallPath('allUnits')}
              data-premium-link="allUnits"
              className="inline-flex min-h-11 items-center gap-1 font-medium text-forest underline decoration-1 underline-offset-4"
            >
              See what Premium includes
              <ChevronRight size={16} aria-hidden />
            </Link>
          </p>
          <div id={panelId} hidden={!expanded}>
            {expanded && (
              <ol aria-label="More units with Wize Premium" className="animate-fade mt-section space-y-section">
                {folded.map((u) => (
                  <li key={u.unit.id}>{unit(u)}</li>
                ))}
              </ol>
            )}
          </div>
        </li>
      )}
    </ol>
  );
}

function Unit({
  unit,
  current,
  nextId,
  practised,
  onStart,
}: {
  unit: UnitState;
  current: boolean;
  nextId: string | null;
  practised: JustPractised | null;
  onStart: (proverbId: string) => void;
}) {
  const headingId = useId();
  const { unit: u, open } = unit;
  const kind = u.kind === 'journey' ? 'Journey' : `Theme · ${topicLabel(u.topic)}`;
  return (
    <section
      id={unitAnchor(u.id)}
      aria-labelledby={headingId}
      data-unit={u.id}
      data-locked={open ? undefined : 'true'}
      data-current={current || undefined}
      className="scroll-mt-24"
    >
      <div className={`card relative overflow-hidden p-card ${open ? '' : 'border-dashed border-line-strong'}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow">
              Unit {unit.number} · {kind}
            </p>
            <h2 id={headingId} tabIndex={-1} className="mt-1.5 font-serif text-title-lg leading-tight text-forest text-balance md:text-display-sm">
              {u.title}
            </h2>
          </div>
          {open && unit.complete && (
            <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-sage-wash px-2.5 py-1 text-caption font-medium text-forest">
              <CircleCheck size={16} className="text-sage-deep" aria-hidden /> Complete
            </span>
          )}
        </div>
        <p className="mt-1.5 text-body-sm leading-relaxed text-muted text-pretty">{u.summary}</p>

        {open ? (
          <div className="mt-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <UnitProgress done={unit.practised} total={unit.total} />
            {u.kind === 'journey' && (
              <Link
                to={`/journey/${u.id}`}
                className="-mx-2 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-body-sm font-medium text-forest hover:underline"
              >
                <Route size={16} aria-hidden /> Journey and reflections
                <span className="sr-only">: {u.title}</span>
                <ChevronRight size={16} aria-hidden />
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* A locked unit shows what it holds, quietly, in one card. Today's proverb always opens its unit, so nothing here is playable. */}
            <ol aria-label={`Lessons in ${u.title}`} className="mt-4 divide-y divide-line border-y border-line">
              {unit.nodes.map((n) => (
                <li key={n.proverbId} data-proverb={n.proverbId} className="flex items-baseline justify-between gap-3 py-2.5 text-body-sm">
                  <span className="min-w-0 text-forest">{nodeTitle(n)}</span>
                  <span className="shrink-0 text-caption tabular-nums text-muted">
                    {nodeReference(n.proverbId).replace(/^Proverbs /, '')}
                    <span className="sr-only"> (locked)</span>
                  </span>
                </li>
              ))}
            </ol>
            <Link
              to={paywallPath('allUnits')}
              data-premium-link="allUnits"
              className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-sage-wash px-4 py-2 text-body-sm font-medium text-forest transition-colors hover:bg-sage-wash/70"
            >
              <Lock size={16} className="text-sage-deep" aria-hidden />
              Included with Wize Premium
              <span className="sr-only">: {u.title}. See Premium</span>
              <ChevronRight size={16} aria-hidden />
            </Link>
          </>
        )}
      </div>

      {open && (
        <ol aria-label={`Lessons in ${u.title}`} className="relative mt-stack space-y-stack">
          {unit.nodes.map((n, i) => (
            <PathNodeItem
              key={n.proverbId}
              node={n}
              next={n.proverbId === nextId}
              last={i === unit.nodes.length - 1}
              from={practised?.proverbId === n.proverbId ? practised.from : undefined}
              onStart={onStart}
            />
          ))}
        </ol>
      )}
    </section>
  );
}

function UnitProgress({ done, total }: { done: number; total: number }) {
  return (
    <div className="min-w-[min(10rem,100%)] flex-1 sm:max-w-64">
      <p className="text-body-sm text-muted tabular-nums">
        {done === 0 ? `${total} lessons` : `${done} of ${total} practised`}
      </p>
      <div aria-hidden className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sage-wash">
        <div
          className="h-full origin-left rounded-full bg-sage-deep transition-transform duration-[var(--motion-slow)] ease-settle"
          style={{ transform: `scaleX(${total ? done / total : 0})` }}
        />
      </div>
    </div>
  );
}

/**
 * One lesson on the path. The whole row is one button that starts (or
 * continues) the lesson. The marker on the line says where it stands:
 * practised (a tick), up next (filled, with a play mark), started, or not yet.
 */
function PathNodeItem({ node, next, last, from, onStart }: { node: NodeState; next: boolean; last: boolean; from?: MasteryLevel; onStart: (proverbId: string) => void }) {
  const reference = nodeReference(node.proverbId);
  const marker = next
    ? 'bg-forest text-cream ring-4 ring-sage-wash animate-pop'
    : node.practised
      ? 'bg-sage-deep text-cream'
      : node.inProgress
        ? 'border-2 border-sage-deep bg-paper text-sage-deep'
        : 'border-2 border-line-strong bg-paper text-faint';
  const action = node.inProgress ? 'Continue' : node.practised ? 'Practise again' : 'Start';
  // One clear name for the whole row, read in the same order whatever the layout.
  const name = `${reference}${node.isToday ? ', today’s proverb' : ''}: ${nodeTitle(node)}. Mastery: ${MASTERY_LABELS[node.level]}. ${next ? 'Up next. ' : ''}${action}`;

  return (
    <li className="relative pl-[3.75rem]">
      {/* The line between markers: decoration only. */}
      {!last && <span aria-hidden className="absolute bottom-[calc(-0.25rem-var(--space-stack))] left-[1.3125rem] top-9 w-0.5 rounded-full bg-line-strong/70" />}
      <button
        type="button"
        aria-label={name}
        data-node={node.proverbId}
        data-next={next || undefined}
        onClick={() => onStart(node.proverbId)}
        className={`group relative flex min-h-[4.25rem] w-full items-center gap-3 rounded-2xl border px-card py-3 text-left transition-[border-color,background-color,box-shadow] duration-[var(--motion-quick)] ease-calm ${
          next
            ? 'border-forest/70 bg-paper shadow-[0_6px_20px_-12px_rgb(35_56_44/0.45)]'
            : 'border-line bg-paper hover:border-line-strong hover:bg-sage-wash/40'
        }`}
      >
        <span
          aria-hidden
          className={`absolute -left-[3.75rem] top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full transition-colors duration-[var(--motion-base)] ${marker}`}
        >
          {next ? (
            <Play size={16} className="translate-x-px" fill="currentColor" />
          ) : node.practised ? (
            <Check size={20} strokeWidth={2.5} />
          ) : node.inProgress ? (
            <Play size={16} />
          ) : (
            <span className="h-2 w-2 rounded-full bg-line-strong" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-serif text-lead leading-snug text-forest">{reference}</span>
            {node.isToday && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sage-wash px-2 py-0.5 text-micro font-semibold tracking-wide text-forest">
                Today
                <span className="sr-only">’s proverb</span>
              </span>
            )}
          </span>
          <span className="mt-0.5 block text-body-sm leading-snug text-muted">{nodeTitle(node)}</span>
          <span className="mt-1.5 block">
            <MasteryIndicator level={node.level} from={from} />
          </span>
        </span>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full text-body-sm font-medium ${
            next ? 'bg-forest px-3.5 py-2 text-cream' : 'px-1 text-muted group-hover:text-forest'
          }`}
        >
          {next ? (
            <>
              <span className="sr-only">Up next. </span>
              {action}
            </>
          ) : (
            <>
              <span className="sr-only">{action}</span>
              <ChevronRight size={16} aria-hidden className="transition-transform duration-[var(--motion-quick)] group-hover:translate-x-0.5" />
            </>
          )}
        </span>
      </button>
    </li>
  );
}
