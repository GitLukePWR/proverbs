import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import { AccuracyChart } from '../components/progress/AccuracyChart';
import { AchievementMoment } from '../components/progress/AchievementList';
import { PracticeCalendar } from '../components/progress/PracticeCalendar';
import { ReflectionThemes } from '../components/progress/ReflectionThemes';
import { TopicMasteryChart } from '../components/progress/TopicMasteryChart';
import { XpChart } from '../components/progress/XpChart';
import { getProverb } from '../content/library';
import { addDays, toDateKey } from '../domain/dates';
import { emptyHabitRecord } from '../domain/habit';
import { createEntry } from '../domain/journal';
import { emptyLearningRecord, type MasteryState } from '../domain/learning';
import { historyCalendar, xpSeries } from '../domain/progress';
import { noteAchievementsQuietly, useAchievementCelebration, useCelebrationHold, useFocusCelebrationHold } from '../hooks/useProgress';
import { DEFAULT_PREFERENCES } from '../storage/preferencesStore';
import { ProgressScreen } from './ProgressScreen';

const today = () => toDateKey(new Date());
const proverb = getProverb('prov-15-1')!;

function reset() {
  act(() => {
    services.journal.clear();
    services.scenarioProgress.clear();
    services.learning.repository.commit(emptyLearningRecord());
    services.habit.repository.commit(emptyHabitRecord());
    services.achievements.reset();
    services.review.repository.commit({ session: null });
    services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, focusTopics: [] });
  });
}

function reflect(on = today()) {
  act(() =>
    services.journal.save(createEntry({ proverb, dailyDate: on, writtenOn: on, now: new Date(), answers: { reflect: 'Kept my voice low.' } })),
  );
}

/** An active user: practice on several days, two proverbs well known. */
function seedActive() {
  const t = today();
  const dailyXp: Record<string, number> = {};
  for (let i = 0; i < 9; i++) dailyXp[addDays(t, -i)] = 12 + i;
  const strong: MasteryState = { proverbId: 'prov-15-1', box: 6, due: addDays(t, 60), lastPractisedOn: t, correctCount: 6, missedCount: 0, updatedAt: new Date().toISOString() };
  act(() => {
    services.habit.repository.commit({ ...emptyHabitRecord(), dailyXp });
    services.learning.repository.commit({ ...emptyLearningRecord(), mastery: { 'prov-15-1': strong, 'prov-3-5-6': { ...strong, proverbId: 'prov-3-5-6', box: 2 } } });
    services.achievements.start([], t);
  });
  reflect();
}

function renderAt(path = '/progress', premium = false) {
  const user = userEvent.setup();
  const router = createMemoryRouter(
    [
      { path: '/progress', element: <ProgressScreen premium={premium} /> },
      { path: '/', element: <p>Today page</p> },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return { user, router };
}

beforeEach(reset);

describe('Progress screen', () => {
  it('explains streak freezes beside their figure, with one quiet way to hold more', () => {
    const t = today();
    const days = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [addDays(t, -i), 5]));
    act(() => services.habit.repository.commit({ ...emptyHabitRecord(), dailyXp: days(4) }));
    renderAt();
    const note = document.querySelector('[data-freeze-note]') as HTMLElement;
    expect(note).toHaveTextContent('Every 7 days of practice earn a streak freeze, which covers a missed day for you: 3 days to go.');
    expect(within(note).queryByRole('link')).toBeNull();
    act(() => services.habit.repository.commit({ ...emptyHabitRecord(), dailyXp: days(7) }));
    expect(note).toHaveTextContent('You can hold 1 at a time.');
    expect(within(note).getByRole('link', { name: 'Hold up to 3 with Premium' })).toHaveAttribute('href', '/premium?from=extraFreezes');
  });

  it('greets a brand-new user warmly, with one clear next step and nothing shaming', () => {
    renderAt();
    expect(screen.getByRole('heading', { level: 1, name: 'Your progress' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Your progress starts here' })).toBeInTheDocument();
    expect(screen.getByText(/^What your practice adds up to/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Go to today’s proverb/ })).toHaveAttribute('href', '/');
    expect(screen.getByText(/43 milestones of real practice to reach/)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/lost|behind|failed|0%/i);
  });

  it('shows the free summary for an active user: level, XP, streak, freezes, proverbs and this week', () => {
    seedActive();
    renderAt();
    expect(screen.queryByText('Your progress starts here')).not.toBeInTheDocument();
    // One plain sentence leads, in place of the explanation.
    expect(screen.getByText('9 days in a row, 1 reflection written.')).toBeInTheDocument();
    expect(screen.queryByText(/What your practice adds up to/)).not.toBeInTheDocument();
    // 12 + 13 + … + 20 from practice, and 5 for today's reflection.
    expect(screen.getByText('XP in all').parentElement).toHaveTextContent('149XP in all');
    expect(screen.getByRole('progressbar', { name: /Progress to/ })).toHaveAttribute('aria-valuetext', expect.stringMatching(/XP to go/));
    const tiles = screen.getAllByRole('definition');
    // Then the reflections: today's one, whose plan hasn't been answered yet.
    expect(tiles.map((t) => t.textContent)).toEqual(['9', '1of 1', '2of 108', '1', '1', '0']);
    expect(screen.getByText('Days in a row')).toBeInTheDocument();
    expect(screen.getByText('Reflection written')).toBeInTheDocument();
    expect(screen.getByText('Plans you tried')).toBeInTheDocument();
    expect(screen.getByText('Proverbs mastered')).toBeInTheDocument();
    // This week: every day is described in words.
    const week = screen.getByRole('list', { name: 'This week, Monday to Sunday' });
    expect(within(week).getAllByRole('listitem')).toHaveLength(7);
    expect(screen.getAllByText(/: Practised, \d+ XP/).length).toBeGreaterThan(0);
  });

  it('keeps the detailed stats for Premium, with a calm, honest preview and one way to the paywall', () => {
    seedActive();
    renderAt();
    const locked = screen.getByRole('region', { name: 'Detailed stats' });
    expect(within(locked).getByText('Included with Wize Premium')).toBeInTheDocument();
    expect(within(locked).getByText(/stay free, always/)).toBeInTheDocument();
    expect(within(locked).queryByRole('button')).not.toBeInTheDocument();
    expect(within(locked).getByRole('link', { name: 'See Premium' })).toHaveAttribute('href', '/premium?from=detailedStats');
    expect(screen.queryByRole('heading', { name: 'XP over the last 30 days' })).not.toBeInTheDocument();
  });

  it('shows every detailed chart with Premium', () => {
    seedActive();
    renderAt('/progress', true);
    for (const name of ['XP over the last 30 days', 'Practice calendar', 'Mastery by topic', 'Accuracy by week', 'Reflection themes']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    }
    expect(screen.queryByText('Included with Wize Premium')).not.toBeInTheDocument();
    expect(screen.getByText(/^Your reflections touch \d+ themes?\./)).toBeInTheDocument();
  });

  it('lists every achievement on its own tab, reached ones marked in words', async () => {
    reflect();
    act(() => services.achievements.start([], today()));
    const { user, router } = renderAt();
    await user.click(screen.getByRole('tab', { name: /Achievements/ }));
    expect(router.state.location.search).toBe('?tab=achievements');
    const panel = screen.getByRole('tabpanel');
    const items = () => within(panel).getAllByRole('listitem');
    // What is reached, then the next three; the rest are folded.
    expect(items().map((i) => i.dataset.achievement)).toEqual(['first-reflection', 'first-lesson', 'first-scenario', 'first-review']);
    const more = within(panel).getByRole('button', { name: 'Show 12 more' });
    expect(more).toHaveAttribute('aria-expanded', 'false');
    await user.click(more);
    // One card for each set, with what follows it, and the hidden ones only counted.
    expect(items()).toHaveLength(16);
    expect(within(panel).getByText(/^5 still to find/)).toBeInTheDocument();
    expect(within(panel).getByRole('button', { name: 'Show fewer' })).toHaveFocus();
    const reflection = items().find((i) => i.dataset.achievement === 'first-reflection')!;
    expect(reflection).toHaveAttribute('data-earned', 'true');
    expect(within(reflection).getByText('Bronze · Reached')).toBeInTheDocument();
    const mastered = items().find((i) => i.dataset.achievement === 'mastered-10')!;
    expect(within(mastered).getByText('0 of 10')).toBeInTheDocument();
    expect(within(mastered).getByText('Bronze · Then 30 proverbs mastered')).toBeInTheDocument();
  });

  it('opens straight on achievements from a link', () => {
    renderAt('/progress?tab=achievements');
    expect(screen.getByRole('tab', { name: /Achievements/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/Your first one is a lesson or a reflection away/)).toBeInTheDocument();
  });
});

describe('charts have text alternatives', () => {
  const t = '2026-12-08';

  it('XP: a plain summary and a table of every day', async () => {
    const user = userEvent.setup();
    const series = xpSeries({ [t]: 14, '2026-12-03': 24 }, t, 30);
    render(<XpChart series={series} goal={20} />);
    expect(screen.getByText('38 XP over the last 30 days, on 2 days. Most in one day: 24 XP on Thu 3 Dec.')).toBeInTheDocument();
    await user.click(screen.getByText('Show as a table'));
    const table = screen.getByRole('table', { name: 'XP each day for the last 30 days' });
    expect(within(table).getAllByRole('row')).toHaveLength(31);
    expect(within(table).getByRole('rowheader', { name: 'Tue 8 Dec' }).nextSibling).toHaveTextContent('14');
  });

  it('XP: says so kindly when there is none', () => {
    render(<XpChart series={xpSeries({}, t, 30)} goal={20} />);
    expect(screen.getByText(/No XP in the last 30 days yet/)).toBeInTheDocument();
  });

  it('calendar: practised, covered and rest days in words', () => {
    render(<PracticeCalendar weeks={historyCalendar({ [t]: 5, '2026-12-07': 3 }, new Set(['2026-12-06']), t, 12)} />);
    expect(screen.getByText('2 days of practice in the last 12 weeks, and 1 day covered by a streak freeze.')).toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'Practice each week' });
    const thisWeek = within(table).getByRole('rowheader', { name: '7 Dec' }).parentElement!;
    expect(thisWeek).toHaveTextContent('Mon, Tue');
    const lastWeek = within(table).getByRole('rowheader', { name: '30 Nov' }).parentElement!;
    expect(lastWeek).toHaveTextContent('NoneSun');
  });

  it('mastery by topic: counts in text beside every bar, and a table', () => {
    render(<TopicMasteryChart rows={[{ topic: 'speech', total: 12, strong: 3, learning: 4, notYet: 5 }]} />);
    expect(screen.getByText('3 strong · 4 learning of 12')).toBeInTheDocument();
    expect(screen.getByRole('table')).toHaveTextContent('Speech3451');
  });

  it('accuracy: a dash, not a zero, for weeks with no answers', () => {
    render(
      <AccuracyChart
        weeks={[
          { week: '2026-11-30', correct: 3, graded: 4, accuracy: 75 },
          { week: '2026-12-07', correct: 0, graded: 0, accuracy: null },
        ]}
      />,
    );
    expect(screen.getByText('In the week of 30 Nov you answered 75% well (3 of 4).')).toBeInTheDocument();
    expect(screen.getByRole('table')).toHaveTextContent('No answers');
  });

  it('reflection themes: never mention what was written', () => {
    render(<ReflectionThemes themes={[{ topic: 'speech', entries: 3 }]} />);
    expect(screen.getByText('Your reflections touch 1 theme. Speech comes up most.')).toBeInTheDocument();
    expect(screen.getByText(/never reads or analyses what you write/)).toBeInTheDocument();
  });
});

describe('celebrating an achievement once', () => {
  function Shell({ hold }: { hold: boolean }) {
    const [seen, setSeen] = useState(0);
    useCelebrationHold(hold);
    useAchievementCelebration(
      (message, onSee) => {
        document.body.dataset.lastToast = message;
        onSee();
      },
      () => setSeen((n) => n + 1),
    );
    return <p>Opened {seen}</p>;
  }

  it('achievements Wize has gained since come with one message between them, once', () => {
    seedActive();
    // As the version before saved it: no mark of which achievements it knew.
    act(() => services.achievements.repository.commit({ seen: { 'first-reflection': addDays(today(), -8), 'week-in-a-row': addDays(today(), -2) }, started: true, dayDoneOn: null, catalogue: 1, undated: [] }));
    const dailyXp = Object.fromEntries(Array.from({ length: 50 }, (_, i) => [addDays(today(), -i), 20]));
    act(() => services.habit.repository.commit({ ...emptyHabitRecord(), dailyXp }));
    delete document.body.dataset.lastToast;
    const { unmount } = render(<Shell hold={false} />);
    // Ten and fifty days, thirty in a row, one and four full weeks.
    expect(document.body.dataset.lastToast).toBe('5 new achievements you’d already reached');
    const { seen } = services.achievements.repository.getSnapshot();
    expect(seen).toMatchObject({ 'first-reflection': addDays(today(), -8), 'week-in-a-row': addDays(today(), -2), 'days-50': today(), 'run-30': today() });
    delete document.body.dataset.lastToast;
    unmount();
    render(<Shell hold={false} />);
    expect(document.body.dataset.lastToast).toBeUndefined();
  });

  it('the first look is quiet, then a newly reached achievement is celebrated once', () => {
    reflect();
    delete document.body.dataset.lastToast;
    const { rerender } = render(<Shell hold={false} />);
    // Already reached before the first look: noted, no toast.
    expect(document.body.dataset.lastToast).toBeUndefined();
    expect(services.achievements.repository.getSnapshot().seen['first-reflection']).toBe(today());

    act(() => services.scenarioProgress.save({
      scenarioId: 'sc-unfair-criticism',
      proverbId: 'prov-15-1',
      selectedOptionId: 'a',
      viewedOptionIds: ['a'],
      completed: true,
      completedOn: today(),
      completedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      journalPrompted: false,
    }));
    expect(document.body.dataset.lastToast).toBe('Achievement reached: Wisdom in action');
    delete document.body.dataset.lastToast;
    rerender(<Shell hold={false} />);
    expect(document.body.dataset.lastToast).toBeUndefined();
  });

  it('waits while someone is writing, and celebrates once they leave the editor', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    act(() => services.achievements.start([], today()));
    delete document.body.dataset.lastToast;
    function Editor() {
      const hold = useFocusCelebrationHold();
      return (
        <section {...hold}>
          <label>
            Reflect <textarea />
          </label>
          <button type="button">Inside</button>
        </section>
      );
    }
    render(
      <>
        <Shell hold={false} />
        <Editor />
        <button type="button">Next: Done</button>
      </>,
    );
    act(() => screen.getByRole('textbox', { name: 'Reflect' }).focus());
    reflect();
    expect(document.body.dataset.lastToast).toBeUndefined();
    // Moving within the editor still holds.
    act(() => screen.getByRole('button', { name: 'Inside' }).focus());
    expect(document.body.dataset.lastToast).toBeUndefined();
    act(() => screen.getByRole('button', { name: 'Next: Done' }).focus());
    // A moment's wait, in case the tap leads to a screen that shows it itself.
    expect(document.body.dataset.lastToast).toBeUndefined();
    act(() => void vi.advanceTimersByTime(500));
    expect(document.body.dataset.lastToast).toBe('Achievement reached: First reflection');
    vi.useRealTimers();
  });

  it('notes what a restore reaches quietly, so the restore’s own message stays', () => {
    act(() => services.achievements.start([], today()));
    delete document.body.dataset.lastToast;
    render(<Shell hold={false} />);
    act(() => {
      services.journal.save(createEntry({ proverb, dailyDate: today(), writtenOn: today(), now: new Date(), answers: { reflect: 'From a backup.' } }));
      noteAchievementsQuietly();
    });
    expect(document.body.dataset.lastToast).toBeUndefined();
    expect(services.achievements.repository.getSnapshot().seen['first-reflection']).toBe(today());
    // Later practice is celebrated as usual.
    act(() =>
      services.scenarioProgress.save({
        scenarioId: 'sc-unfair-criticism',
        proverbId: 'prov-15-1',
        selectedOptionId: 'a',
        viewedOptionIds: ['a'],
        completed: true,
        completedOn: today(),
        completedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        journalPrompted: false,
      }),
    );
    expect(document.body.dataset.lastToast).toBe('Achievement reached: Wisdom in action');
  });

  it('waits while a lesson holds celebrations', () => {
    act(() => services.achievements.start([], today()));
    delete document.body.dataset.lastToast;
    const { rerender } = render(<Shell hold />);
    reflect();
    expect(document.body.dataset.lastToast).toBeUndefined();
    rerender(<Shell hold={false} />);
    expect(document.body.dataset.lastToast).toBe('Achievement reached: First reflection');
  });

  it('a finish screen shows what was just reached itself, and the toast doesn’t repeat it', () => {
    act(() => services.achievements.start([], today()));
    delete document.body.dataset.lastToast;
    const { rerender } = render(
      <MemoryRouter>
        <Shell hold />
      </MemoryRouter>,
    );
    reflect();
    rerender(
      <MemoryRouter>
        <Shell hold={false} />
        <AchievementMoment />
      </MemoryRouter>,
    );
    const moment = screen.getByRole('region', { name: 'Achievement reached' });
    expect(moment).toHaveTextContent('Achievement reached: First reflection');
    expect(within(moment).getByRole('link', { name: 'See your achievements' })).toHaveAttribute('href', '/progress?tab=achievements');
    expect(services.achievements.repository.getSnapshot().seen['first-reflection']).toBe(today());
    expect(document.body.dataset.lastToast).toBeUndefined();
  });
});
