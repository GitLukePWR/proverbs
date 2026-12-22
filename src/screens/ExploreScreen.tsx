import { Bookmark, BookOpen, ChevronRight, CircleCheck, Grid3x3, RotateCcw, Route, Search, Signpost, X } from 'lucide-react';
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { services } from '../app/services';
import { EmptyState } from '../components/EmptyState';
import { JourneyProgressBar } from '../components/JourneyProgressBar';
import { ProverbListItem } from '../components/ProverbListItem';
import { SearchField } from '../components/SearchField';
import { SegmentedTabs } from '../components/SegmentedTabs';
import { useToast } from '../components/Toast';
import { JOURNEYS } from '../content/journeys';
import { STUDY_COUNT, getProverb, listProverbs, studiesInChapter } from '../content/library';
import { SCENARIO_COUNT, listScenarios } from '../content/scenarioLibrary';
import { TOPICS, topicLabel } from '../content/topics';
import { CHAPTER_COUNT, getChapterVerses } from '../content/translations';
import { type ExploreTab, parseExploreTab } from '../domain/exploreTabs';
import { journeyProgress, reflectedProverbIds } from '../domain/journeys';
import { parseReference } from '../domain/reference';
import { searchProverbs, searchVerses } from '../domain/search';
import { LIST_PAGE, parseShown, shownCount } from '../domain/showMore';
import type { TopicId } from '../domain/types';
import { practisedLevel, reviewLinkLabel } from '../domain/review';
import { isKnownProverb, useReview } from '../hooks/useReview';
import { useChanged } from '../hooks/useChanged';
import { useToday } from '../hooks/useToday';
import { useBookmarks, useJournalEntries, useLearning, usePreferences, useScenarioProgress } from '../hooks/useStores';

const topicChipId = (topic: TopicId | null) => `explore-topic-${topic ?? 'all'}`;

const isTopic = (v: string | null): v is TopicId => !!v && TOPICS.some((t) => t.id === v);

/**
 * Explore is organised as four directly reachable sections. The active
 * section, search text, topic and how far the list is opened live in the
 * URL, so returning from a proverb (Back) restores exactly what the user
 * was looking at, and the same place in it.
 */
export function ExploreScreen() {
  const [params, setParams] = useSearchParams();
  const { list: bookmarks } = useBookmarks();
  const progress = useScenarioProgress();
  const tab = parseExploreTab(params.get('tab'));
  const tabChanged = useChanged(tab);
  const explored = listScenarios().filter((s) => progress[s.id]).length;

  const setTab = (next: ExploreTab) => {
    const p = new URLSearchParams(params);
    if (next === 'studies') p.delete('tab');
    else p.set('tab', next);
    setParams(p, { replace: true });
  };

  const panel = (id: ExploreTab, children: ReactNode) =>
    tab === id && (
      <div id={`explore-panel-${id}`} role="tabpanel" aria-labelledby={`explore-tab-${id}`} tabIndex={-1} className={`pt-6 focus:outline-none ${tabChanged ? 'animate-fade' : ''}`}>
        {children}
      </div>
    );

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-4">
        <h1 className="font-serif text-display leading-tight tracking-[-0.015em] text-forest md:text-display-lg">Explore</h1>
        <p className="mt-1 text-ui text-muted">Find a proverb, read a chapter, or practise wisdom in real situations.</p>
      </header>

      {/*
        Part of the page, not pinned: it scrolls away with the header, as the
        Progress tabs do, so a long list has the whole screen. The Explore
        tab (tapped again) brings you back up to it.
      */}
      <div className="py-2">
        <SegmentedTabs
          label="Explore sections"
          idPrefix="explore"
          value={tab}
          onChange={setTab}
          items={[
            { id: 'studies', label: 'Studies', icon: <Search size={16} aria-hidden /> },
            { id: 'chapters', label: 'Chapters', icon: <Grid3x3 size={16} aria-hidden /> },
            { id: 'wisdom', label: 'Scenarios', icon: <Signpost size={16} aria-hidden /> },
            { id: 'saved', label: 'Saved', icon: <Bookmark size={16} aria-hidden />, badge: bookmarks.length },
          ]}
        />
      </div>

      {panel('studies', <StudiesPanel />)}
      {panel('chapters', <ChaptersPanel />)}
      {panel('wisdom', <WisdomPanel explored={explored} />)}
      {panel('saved', <SavedPanel onBrowse={() => setTab('studies')} />)}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function StudiesPanel() {
  const [params, setParams] = useSearchParams();
  const prefs = usePreferences();
  const learning = useLearning();
  const q = params.get('q') ?? '';
  const topicParam = params.get('topic');
  const topic = isTopic(topicParam) ? topicParam : null;

  const proverbs = useMemo(() => listProverbs(prefs.translationId), [prefs.translationId]);
  const results = useMemo(() => searchProverbs(proverbs, { text: q, topic }), [proverbs, q, topic]);
  const ref = q ? parseReference(q) : null;
  const allChapters = useMemo(
    () => Array.from({ length: CHAPTER_COUNT }, (_, i) => ({ chapter: i + 1, verses: getChapterVerses(prefs.translationId, i + 1) })),
    [prefs.translationId],
  );
  const verseHits = useMemo(() => (q.trim().length > 2 && !ref ? searchVerses(allChapters, q, 30) : []), [allChapters, q, ref]);

  // The first study "Show more" just added. Only those fade in; a list restored by Back is simply there.
  const [grownFrom, setGrownFrom] = useState<number | null>(null);

  // Search and filters update the URL in place: no history spam, no scroll jump.
  const update = (next: { q?: string; topic?: TopicId | null }) => {
    const p = new URLSearchParams(params);
    if (next.q) p.set('q', next.q);
    else if (next.q !== undefined) p.delete('q');
    if (next.topic) p.set('topic', next.topic);
    else if (next.topic !== undefined) p.delete('topic');
    p.delete('show'); // A new list starts at its first page.
    setGrownFrom(null);
    setParams(p, { replace: true, preventScrollReset: true });
  };
  const filtering = !!(q || topic);
  // From a control that goes away with the change, so focus moves to the topic it leaves you on.
  const goToTopic = (next: TopicId | null, text = '') => {
    update({ q: text, topic: next });
    document.getElementById(topicChipId(next))?.focus();
  };

  const shown = shownCount(results.length, parseShown(params.get('show')));
  const listRef = useRef<HTMLUListElement>(null);
  const showMore = () => {
    const p = new URLSearchParams(params);
    p.set('show', String(shown + LIST_PAGE));
    setGrownFrom(shown);
    setParams(p, { replace: true, preventScrollReset: true });
  };
  // The new studies take the button's place, so focus goes to the first of them and the page stays still.
  useLayoutEffect(() => {
    if (grownFrom === null || shown <= grownFrom) return;
    listRef.current?.children[grownFrom]?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
  }, [grownFrom, shown]);

  return (
    <>
      {/*
        Search first: it is what this tab is for ("Find a proverb"), and on a
        phone it was below the fold under Review and Journeys. Those follow the
        topic chips and step aside while you search or filter, so the results
        start right under the field and the field itself never moves.
      */}
      <SearchField value={q} onChange={(v) => update({ q: v })} label="Search studies by reference or keyword" placeholder="Try “3:5”, “anger” or “friend”" />

      <div role="group" aria-label="Filter by topic" className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        <button type="button" id={topicChipId(null)} className="chip shrink-0" aria-pressed={!topic} onClick={() => update({ topic: null })}>
          All topics
        </button>
        {TOPICS.map((t) => (
          <button key={t.id} id={topicChipId(t.id)} type="button" className="chip shrink-0" aria-pressed={topic === t.id} onClick={() => update({ topic: topic === t.id ? null : t.id })}>
            {t.label}
          </button>
        ))}
      </div>

      {!filtering && (
        <div className="mt-6 space-y-section">
          <ReviewLink />
          <JourneysSection />
        </div>
      )}

      <div className={`mb-1 flex min-h-11 flex-wrap items-center justify-between gap-2 ${filtering ? 'mt-3' : 'mt-section'}`}>
        <p className="text-body-sm text-muted" aria-live="polite">
          {filtering ? (
            <>
              {results.length} of {STUDY_COUNT} studies
              {topic && <> in <strong className="font-semibold text-forest">{topicLabel(topic)}</strong></>}
            </>
          ) : (
            <>{STUDY_COUNT} guided studies from across Proverbs</>
          )}
        </p>
        {filtering && (
          <button type="button" onClick={() => goToTopic(null)} className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-body-sm font-medium text-forest hover:underline">
            <X size={16} aria-hidden /> Clear
          </button>
        )}
      </div>

      {ref && (
        <Link
          to={`/explore/chapter/${ref.chapter}${ref.verseStart ? `?v=${ref.verseStart}` : ''}`}
          className="mb-4 flex min-h-12 items-center justify-between gap-3 rounded-xl border border-line bg-paper px-4 py-3 text-body-sm font-medium text-forest hover:border-line-strong"
        >
          <span className="inline-flex items-center gap-2">
            <BookOpen size={16} aria-hidden /> Read Proverbs {ref.chapter}
            {ref.verseStart ? `:${ref.verseStart}` : ''} in full
          </span>
          <ChevronRight size={16} aria-hidden />
        </Link>
      )}

      {results.length === 0 ? (
        <NoMatches
          query={q}
          topic={topic}
          elsewhere={topic ? searchProverbs(proverbs, { text: q, topic: null }).length : 0}
          inFullText={verseHits.length > 0}
          chapterOffered={ref !== null}
          onTopic={goToTopic}
        />
      ) : (
        <>
          <ul ref={listRef} data-studies className="grid grid-cols-1 gap-stack md:grid-cols-2">
            {results.slice(0, shown).map((p, i) => (
              <li key={p.id} className={grownFrom !== null && i >= grownFrom ? 'animate-fade' : undefined}>
                <ProverbListItem proverb={p} mastery={practisedLevel(learning.mastery, p.id)} />
              </li>
            ))}
          </ul>
          {shown < results.length && (
            <div className="mt-section flex flex-col items-center gap-3">
              <p className="text-body-sm text-muted tabular-nums">
                {shown} of {results.length} shown
              </p>
              <button type="button" onClick={showMore} className="btn-quiet min-w-44">
                Show more <span className="sr-only">studies</span>
              </button>
            </div>
          )}
        </>
      )}

      {verseHits.length > 0 && (
        <section aria-labelledby="verses-heading" className="mt-section">
          <h2 id="verses-heading" className="eyebrow mb-3">
            In the full text of Proverbs
          </h2>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper">
            {verseHits.map((v) => (
              <li key={`${v.chapter}:${v.number}`}>
                <Link to={`/explore/chapter/${v.chapter}?v=${v.number}`} className="block px-card py-3.5 hover:bg-sage-wash/50">
                  <span className="text-caption font-semibold text-sage-deep">
                    {v.chapter}:{v.number}
                  </span>
                  <span className="ml-2 font-serif text-lead text-ink/90">{v.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** Topics offered when nothing matches and there are no focus areas to offer. */
const TOPICS_TO_TRY: readonly TopicId[] = ['speech', 'emotions', 'work'];

/** No studies for this search: say so, and lead somewhere that has some. */
function NoMatches({
  query,
  topic,
  elsewhere,
  inFullText,
  chapterOffered,
  onTopic,
}: {
  query: string;
  topic: TopicId | null;
  /** Matches there would be without the topic. */
  elsewhere: number;
  /** Matching verses are listed below. */
  inFullText: boolean;
  /** The search was a reference, so its chapter is already offered above. */
  chapterOffered: boolean;
  onTopic: (topic: TopicId | null, text?: string) => void;
}) {
  const { focusTopics } = usePreferences();
  // One chapter for each day of the month: Proverbs has 31.
  const chapter = Number(useToday().slice(-2));
  // The one topic chosen may be the one being searched, so the usual ones fill in behind.
  const own = focusTopics.filter((t) => t !== topic);
  const suggested = (own.length > 0 ? own : TOPICS_TO_TRY.filter((t) => t !== topic)).slice(0, 3);
  return (
    <div data-no-matches className="rounded-2xl border border-dashed border-line-strong px-card py-8 text-center">
      <p className="font-serif text-title-sm text-forest text-balance">
        No guided studies match{query ? ` “${query}”` : ''}
        {topic ? ` in ${topicLabel(topic)}` : ''}.
      </p>
      {elsewhere > 0 ? (
        <button type="button" className="btn-primary mt-5" onClick={() => onTopic(null, query)}>
          See {elsewhere} {elsewhere === 1 ? 'study' : 'studies'} in other topics
        </button>
      ) : inFullText ? (
        <p className="mt-1 text-body-sm text-muted">There are matches in the full text below.</p>
      ) : (
        <>
          <p className="mt-1 text-body-sm text-muted">{chapterOffered ? 'Try a topic instead.' : 'Try a topic, or read a chapter.'}</p>
          <div role="group" aria-label="Topics to try" className="mt-5 flex flex-wrap justify-center gap-2">
            {suggested.map((t) => (
              <button key={t} type="button" className="chip bg-paper" onClick={() => onTopic(t)}>
                {topicLabel(t)}
              </button>
            ))}
          </div>
          {!chapterOffered && (
            <Link
              to={`/explore/chapter/${chapter}`}
              className="-mb-3 mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-body-sm font-medium text-forest hover:underline"
            >
              <BookOpen size={16} aria-hidden /> Read Proverbs {chapter}
              <ChevronRight size={16} aria-hidden />
            </Link>
          )}
        </>
      )}
    </div>
  );
}

/**
 * The way into Review from Explore, with a one-line summary of your
 * proverbs. Shown once anything has been practised.
 */
function ReviewLink() {
  const learning = useLearning();
  const { status } = useReview();
  const learned = Object.values(learning.mastery).filter((s) => s.box > 0 && isKnownProverb(s.proverbId)).length;
  if (learned === 0 && status.kind === 'empty') return null;
  const due = reviewLinkLabel(status);
  return (
    <Link
      to="/review"
      className="flex min-h-14 items-center gap-3.5 rounded-2xl border border-line bg-paper px-card py-3 transition-colors hover:border-line-strong hover:bg-sage-wash/40"
    >
      <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-wash text-sage-deep">
        <RotateCcw size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-forest">Review · {due}</span>
        <span className="block text-body-sm text-muted">
          {learned} {learned === 1 ? 'proverb' : 'proverbs'} learned, and how well each is known
        </span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-faint" aria-hidden />
    </Link>
  );
}

/** Short themed paths through the studies, shown above search and the full list. */
function JourneysSection() {
  const entries = useJournalEntries();
  const reflected = useMemo(() => reflectedProverbIds(entries), [entries]);
  return (
    <section aria-labelledby="journeys-heading">
      <div className="flex items-center gap-2">
        <Route size={16} className="text-sage-deep" aria-hidden />
        <h2 id="journeys-heading" className="eyebrow">
          Journeys
        </h2>
      </div>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3">
        <p className="text-body-sm text-muted">A few studies on one theme, in an order that builds.</p>
        <Link to="/learn" className="-mx-2 inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-body-sm font-medium text-forest hover:underline">
          Practise them in Learn <ChevronRight size={16} aria-hidden />
        </Link>
      </div>
      <ul className="-mx-5 mt-3 flex snap-x snap-mandatory scroll-px-5 gap-stack overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0">
        {JOURNEYS.map((j) => {
          const p = journeyProgress(j, reflected);
          return (
            <li key={j.id} className="w-[min(16.5rem,78vw)] shrink-0 snap-start md:w-auto">
              <Link
                to={`/journey/${j.id}`}
                className="card group flex h-full flex-col p-card transition-colors hover:border-line-strong"
              >
                <span className="flex items-start justify-between gap-2">
                  <span className="font-serif text-title-sm leading-snug text-forest">{j.title}</span>
                  {p.complete ? (
                    <CircleCheck size={16} className="mt-1 shrink-0 text-sage-deep" aria-hidden />
                  ) : (
                    <ChevronRight size={16} className="mt-1.5 shrink-0 text-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
                  )}
                </span>
                <span className="mt-1 line-clamp-2 flex-1 text-body-sm leading-relaxed text-muted">{j.summary}</span>
                <div className="mt-3">
                  <JourneyProgressBar done={p.doneCount} total={j.steps.length} compact />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function ChaptersPanel() {
  return (
    <section aria-labelledby="chapters-heading">
      <h2 id="chapters-heading" className="sr-only">
        Chapters
      </h2>
      <p className="mb-4 text-body-sm text-muted">Read any of the 31 chapters in full.</p>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-2 md:grid-cols-[repeat(11,minmax(0,1fr))]">
        {Array.from({ length: CHAPTER_COUNT }, (_, i) => i + 1).map((chapter) => {
          const studies = studiesInChapter(chapter).length;
          return (
            <li key={chapter}>
              <Link
                to={`/explore/chapter/${chapter}`}
                className="relative flex aspect-square min-h-12 items-center justify-center rounded-xl border border-line bg-paper font-serif text-title-sm text-forest transition-colors hover:border-forest hover:bg-sage-wash"
                aria-label={`Proverbs chapter ${chapter}${studies ? `, ${studies} guided ${studies === 1 ? 'study' : 'studies'}` : ''}`}
              >
                {chapter}
                {studies > 0 && <span aria-hidden className="absolute bottom-1.5 h-1 w-1 rounded-full bg-sage-deep" />}
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-caption text-faint">
        <span aria-hidden className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-sage-deep align-middle" />
        Includes a guided study
      </p>
    </section>
  );
}

function WisdomPanel({ explored }: { explored: number }) {
  const progress = useScenarioProgress();
  const prefs = usePreferences();
  return (
    <section aria-labelledby="wisdom-heading">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="wisdom-heading" className="font-serif text-title text-forest">
          Wisdom in Action
        </h2>
        <span className="text-body-sm text-muted">
          {explored} of {SCENARIO_COUNT} explored
        </span>
      </div>
      <p className="mb-5 text-body-sm leading-relaxed text-muted">
        Short, realistic decisions. Choose a response, see how it might play out, and connect it to Scripture. About two minutes each.
      </p>
      <ul className="grid gap-stack md:grid-cols-2">
        {listScenarios().map((sc) => {
          const done = !!progress[sc.id];
          const linked = getProverb(sc.proverbId, prefs.translationId);
          return (
            <li key={sc.id}>
              <Link
                to={`/wisdom/${sc.id}`}
                className="group flex min-h-[4.5rem] items-center gap-3 rounded-2xl border border-line bg-paper px-card py-3 transition-colors hover:border-line-strong"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-medium leading-snug text-ink">{sc.title}</span>
                  <span className="mt-0.5 block text-caption text-muted">
                    {linked?.reference} · {sc.topics.slice(0, 2).map(topicLabel).join(', ')}
                  </span>
                </span>
                {done && (
                  <span className="inline-flex shrink-0 items-center gap-1 text-caption font-medium text-sage-deep">
                    <CircleCheck size={16} aria-hidden /> Explored
                  </span>
                )}
                <ChevronRight size={16} className="shrink-0 text-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SavedPanel({ onBrowse }: { onBrowse: () => void }) {
  const { list } = useBookmarks();
  const prefs = usePreferences();
  const learning = useLearning();
  const toast = useToast();
  const saved = list.flatMap((b) => {
    const p = getProverb(b.proverbId, prefs.translationId);
    return p ? [p] : [];
  });

  if (saved.length === 0) {
    return (
      <EmptyState
        art="saved"
        title="No saved proverbs yet"
        action={
          <button type="button" onClick={onBrowse} className="btn-primary">
            Browse studies
          </button>
        }
      >
        Tap the bookmark on any proverb to keep it here.
      </EmptyState>
    );
  }

  return (
    <section aria-labelledby="saved-heading">
      <h2 id="saved-heading" className="sr-only">
        Saved proverbs
      </h2>
      <ul className="space-y-stack">
        {saved.map((p) => (
          <li key={p.id}>
            <ProverbListItem
              proverb={p}
              mastery={practisedLevel(learning.mastery, p.id)}
              trailing={
                <button
                  type="button"
                  className="icon-btn text-muted"
                  aria-label={`Remove ${p.reference} from saved`}
                  onClick={() => {
                    try {
                      services.bookmarks.remove(p.id);
                      toast(`${p.reference} removed`, { label: 'Undo', onClick: () => services.bookmarks.toggle(p.id) });
                    } catch {
                      toast('Couldn’t update — browser storage is unavailable');
                    }
                  }}
                >
                  <X size={20} aria-hidden />
                </button>
              }
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
