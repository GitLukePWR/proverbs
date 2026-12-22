import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../../app/services';
import { getDailyProverbId } from '../../content/library';
import { LEARNING_PATH, pathLesson } from '../../content/path';
import { toDateKey } from '../../domain/dates';
import { lessonAttemptId } from '../../domain/lessonRun';
import { canOpen, PATH_LIMIT_MESSAGE, unitOf } from '../../domain/path';
import { XP_FULL_MESSAGE } from '../lesson/LessonReward';
import { LearnScreen, LOCKED_LESSON_MESSAGE } from '../../screens/LearnScreen';
import { ToastProvider } from '../Toast';

const NOW = new Date(2026, 11, 8, 9, 0, 0);
const TODAY_ID = getDailyProverbId(toDateKey(NOW));
const TODAY_UNIT = unitOf(LEARNING_PATH, TODAY_ID)!;
const FIRST = LEARNING_PATH[0]!;
// A unit that is neither the first nor today's: locked for a free user.
const LOCKED = LEARNING_PATH.find((u) => u.id !== FIRST.id && u.id !== TODAY_UNIT.id)!;

function renderLearn(path = '/learn', premium = false) {
  const router = createMemoryRouter(
    [
      { path: '/', element: <p>Today screen</p> },
      { path: '/learn', element: <LearnScreen premium={premium} /> },
      { path: '/journey/:id', element: <p>Journey screen</p> },
      { path: '/proverb/:id', element: <p>Proverb screen</p> },
    ],
    { initialEntries: ['/', path], initialIndex: 1 },
  );
  render(
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>,
  );
  return router;
}

const unitSection = (title: string) => screen.getByRole('region', { name: title });

/** Choose the first option (or a full set of pairs), check it and continue. */
async function answerOne(user: ReturnType<typeof userEvent.setup>) {
  const type = document.querySelector('[data-item-type]')?.getAttribute('data-item-type');
  if (type === 'match') {
    const group = screen.getByRole('group', { name: /Match/ });
    const lists = within(group).getAllByRole('list');
    const proverbs = within(lists[0]!).getAllByRole('button');
    for (const [i, p] of proverbs.entries()) {
      await user.click(p);
      await user.click(within(lists[1]!).getAllByRole('button')[i]!);
    }
    await user.click(screen.getByRole('button', { name: 'Check' }));
  } else {
    await user.keyboard('1{Enter}');
  }
  await user.keyboard('{Enter}');
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  services.learning.clear();
  services.preferences.update({ sounds: false });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Learn path', () => {
  it('shows every unit in order as a labelled list, with the next lesson up top', () => {
    renderLearn();
    expect(screen.getByRole('heading', { level: 1, name: 'Learn' })).toBeInTheDocument();
    const path = screen.getByRole('list', { name: 'Learning path' });
    // Free: two open units and two locked ones in full; the rest are folded away.
    const openUnits = new Set([FIRST.id, TODAY_UNIT.id]).size;
    expect(within(path).getAllByRole('region')).toHaveLength(openUnits + 2);
    expect(within(path).getByRole('button', { name: new RegExp(`^${LEARNING_PATH.length - openUnits - 2} more units with Wize Premium\\s*See all$`) })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.getByText(/of 108 proverbs practised/)).toHaveTextContent('0 of 108 proverbs practised');
    expect(screen.getByText(/Every proverb in Wize, theme by theme/)).toBeInTheDocument();

    const upNext = screen.getByRole('region', { name: FIRST.nodes[0]!.title! });
    expect(upNext).toHaveTextContent('Up next');
    expect(within(upNext).getByRole('button', { name: /Start the lesson/ })).toBeInTheDocument();

    const first = within(unitSection(FIRST.title)).getByRole('list', { name: `Lessons in ${FIRST.title}` });
    const nodes = within(first).getAllByRole('button');
    expect(nodes).toHaveLength(FIRST.nodes.length);
    expect(nodes[0]).toHaveAccessibleName(/Proverbs 18:21.*Words carry weight.*Mastery: New.*Up next\. Start/);
    expect(nodes[1]).toHaveAccessibleName(/Proverbs 18:13.*Mastery: New.*Start/);
  });

  it('free: locked units are shown calmly, with what they hold and nothing to start', () => {
    renderLearn();
    const locked = unitSection(LOCKED.title);
    expect(locked).toHaveAttribute('data-locked', 'true');
    expect(within(locked).getByText('Included with Wize Premium')).toBeInTheDocument();
    expect(within(locked).queryAllByRole('button')).toHaveLength(0);
    expect(within(locked).getAllByRole('listitem')).toHaveLength(LOCKED.nodes.length);
    expect(within(locked).getAllByText('(locked)')).toHaveLength(LOCKED.nodes.length);
  });

  it('free: the first unit and today’s unit are open, and today’s proverb is marked', () => {
    renderLearn();
    expect(unitSection(FIRST.title)).not.toHaveAttribute('data-locked');
    const today = unitSection(TODAY_UNIT.title);
    expect(today).not.toHaveAttribute('data-locked');
    expect(within(today).getByRole('button', { name: /today’s proverb/ })).toHaveAttribute('data-node', TODAY_ID);
  });

  it('premium: every unit is open', () => {
    renderLearn('/learn', true);
    expect(screen.queryByText('Included with Wize Premium')).not.toBeInTheDocument();
    expect(document.querySelectorAll('[data-node]')).toHaveLength(108);
  });

  it('a node starts its own lesson, records answers with path ids, and its mastery updates', async () => {
    const user = userEvent.setup();
    const router = renderLearn();
    const proverbId = FIRST.nodes[0]!.proverbId;
    await user.click(document.querySelector<HTMLElement>(`[data-node="${proverbId}"]`)!);
    expect(router.state.location.search).toBe(`?lesson=${proverbId}&round=1`);
    expect(screen.getByRole('region', { name: 'Lesson on Proverbs 18:21' })).toBeInTheDocument();

    const lesson = pathLesson(proverbId, 1);
    for (let i = 0; i < lesson.items.length; i++) await answerOne(user);
    expect(screen.getByRole('heading', { name: 'Lesson complete' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Read the full study/ })).toHaveAttribute('href', `/proverb/${proverbId}`);
    // The lesson's XP, as on today's lesson.
    expect(screen.getByText(/\d+ XP from this lesson/)).toBeInTheDocument();

    const attempts = services.learning.repository.getSnapshot().attempts;
    expect(attempts.map((a) => a.id).sort()).toEqual(lesson.items.map((item) => lessonAttemptId(lesson.id, item.id)).sort());
    expect(attempts.every((a) => a.lessonId === lesson.id && !a.lessonId.includes('daily:'))).toBe(true);

    await user.click(screen.getByRole('button', { name: /Back to the path/ }));
    await act(async () => {
      await new Promise((r) => requestAnimationFrame(r));
    });
    expect(router.state.location.search).toBe('');
    const node = document.querySelector<HTMLElement>(`[data-node="${proverbId}"]`)!;
    expect(node).toHaveAccessibleName(/Mastery: Learning.*Practise again/);
    expect(node).toHaveFocus();
    // The step just earned fills in, and only that one.
    expect(document.querySelectorAll('[data-gained]')).toHaveLength(1);
    expect(node.querySelectorAll('[data-gained="filled"]')).toHaveLength(1);
    // The next lesson moves on.
    expect(document.querySelector('[data-next]')).toHaveAttribute('data-node', FIRST.nodes[1]!.proverbId);
    expect(screen.getByText('1 of 5 practised')).toBeInTheDocument();
    // The introduction has done its job: Up next follows one line of progress.
    expect(screen.queryByText(/Every proverb in Wize, theme by theme/)).not.toBeInTheDocument();
    expect(screen.getByText(/of 108 proverbs practised/)).toHaveTextContent('1 of 108 proverbs practised');

    // Practising again is a fresh round, so nothing collides with the first.
    await user.click(node);
    expect(router.state.location.search).toBe(`?lesson=${proverbId}&round=2`);
  });

  it('a reload resumes the lesson where it was left', async () => {
    const user = userEvent.setup();
    const proverbId = FIRST.nodes[1]!.proverbId;
    renderLearn(`/learn?lesson=${proverbId}&round=1`);
    await answerOne(user);
    await user.click(screen.getByRole('button', { name: 'Leave the lesson for now' }));
    // Back on the path, it is suggested to continue.
    expect(screen.getByRole('button', { name: /Continue the lesson/ })).toBeInTheDocument();
    expect(document.querySelector(`[data-node="${proverbId}"]`)).toHaveAccessibleName(/Up next\. Continue/);

    document.body.innerHTML = '';
    renderLearn(`/learn?lesson=${proverbId}&round=1`);
    expect(screen.getByRole('progressbar', { name: 'Lesson progress' })).toHaveAttribute('aria-valuenow', '1');
  });

  it('an address for a locked lesson shows the path instead', async () => {
    const router = renderLearn(`/learn?lesson=${LOCKED.nodes[0]!.proverbId}&round=1`);
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Learn' })).toBeInTheDocument();
    await act(async () => {});
    expect(router.state.location.search).toBe('');
  });

  it('an address with no round opens the round to play', async () => {
    const router = renderLearn(`/learn?lesson=${FIRST.nodes[0]!.proverbId}`);
    await act(async () => {});
    expect(router.state.location.search).toBe(`?lesson=${FIRST.nodes[0]!.proverbId}&round=1`);
    expect(screen.getByRole('progressbar', { name: 'Lesson progress' })).toBeInTheDocument();
  });

  it('links a journey unit to its journey page', () => {
    renderLearn();
    expect(within(unitSection(FIRST.title)).getByRole('link', { name: /Journey and reflections/ })).toHaveAttribute('href', `/journey/${FIRST.id}`);
  });
});

/** Record a finished path round for a proverb, `minutesAgo` minutes ago today. */
function finishRound(proverbId: string, round: number, minutesAgo = 30) {
  const lesson = pathLesson(proverbId, round);
  const at = new Date(NOW.getTime() - minutesAgo * 60_000);
  for (const item of lesson.items) {
    services.learning.record({ id: lessonAttemptId(lesson.id, item.id), proverbId, kind: 'meaning', correct: true, lessonId: lesson.id }, at);
  }
}

describe('Learn path: free allowance, locked links and folding', () => {
  it('free: after two path lessons today, a new one shows the calm limit, and mastery still shows', async () => {
    const user = userEvent.setup();
    finishRound(FIRST.nodes[0]!.proverbId, 1, 60);
    finishRound(FIRST.nodes[1]!.proverbId, 1, 30);
    const router = renderLearn();

    const upNext = document.querySelector<HTMLElement>('[data-up-next]')!;
    expect(upNext).toHaveAttribute('data-at-limit', 'true');
    expect(upNext).toHaveTextContent(PATH_LIMIT_MESSAGE);
    expect(within(upNext).queryByRole('button')).not.toBeInTheDocument();
    expect(document.querySelector(`[data-node="${FIRST.nodes[0]!.proverbId}"]`)).toHaveAccessibleName(/Mastery: Learning/);

    await user.click(document.querySelector<HTMLElement>(`[data-node="${FIRST.nodes[2]!.proverbId}"]`)!);
    expect(router.state.location.search).toBe('');
    expect(screen.getByRole('status')).toHaveTextContent(PATH_LIMIT_MESSAGE);
  });

  it('a round already started can always be finished, even at the limit', async () => {
    const user = userEvent.setup();
    finishRound(FIRST.nodes[0]!.proverbId, 1, 60);
    finishRound(FIRST.nodes[1]!.proverbId, 1, 30);
    // A third round started yesterday, not finished.
    const third = pathLesson(FIRST.nodes[2]!.proverbId, 1);
    services.learning.record(
      { id: lessonAttemptId(third.id, third.items[0]!.id), proverbId: FIRST.nodes[2]!.proverbId, kind: 'meaning', correct: true, lessonId: third.id },
      new Date(NOW.getTime() - 24 * 3600_000),
    );
    const router = renderLearn();
    await user.click(document.querySelector<HTMLElement>(`[data-node="${FIRST.nodes[2]!.proverbId}"]`)!);
    expect(router.state.location.search).toBe(`?lesson=${FIRST.nodes[2]!.proverbId}&round=1`);
    expect(screen.getByRole('progressbar', { name: 'Lesson progress' })).toHaveAttribute('aria-valuenow', '1');
  });

  it('premium has no limit', () => {
    finishRound(FIRST.nodes[0]!.proverbId, 1, 60);
    finishRound(FIRST.nodes[1]!.proverbId, 1, 30);
    renderLearn('/learn', true);
    expect(document.querySelector('[data-up-next]')).not.toHaveAttribute('data-at-limit');
  });

  it('an open lesson stays open past midnight, even if its unit locks', async () => {
    const user = userEvent.setup();
    // Open today's proverb's lesson (its unit is open only today), answer one.
    renderLearn(`/learn?lesson=${TODAY_ID}&round=1`);
    await answerOne(user);
    // Midnight: a new day, a new proverb, so the unit may lock. The lesson stays.
    const tomorrow = new Date(NOW.getTime() + 24 * 3600_000);
    // The test only means something if the lesson's unit really locks tomorrow.
    expect(canOpen(LEARNING_PATH, { proverbId: TODAY_ID }, { todayProverbId: getDailyProverbId(toDateKey(tomorrow)) })).toBe(false);
    vi.setSystemTime(tomorrow);
    act(() => window.dispatchEvent(new Event('focus')));
    expect(screen.getByRole('progressbar', { name: 'Lesson progress' })).toHaveAttribute('aria-valuenow', '1');
    await answerOne(user);
    expect(screen.getByRole('progressbar', { name: 'Lesson progress' })).toHaveAttribute('aria-valuenow', '2');
  });

  it('a locked lesson’s link brings its unit into view, with a calm word on why', async () => {
    const scroll = vi.mocked(Element.prototype.scrollIntoView);
    renderLearn(`/learn?lesson=${LOCKED.nodes[0]!.proverbId}&round=1`);
    await act(async () => {});
    expect(screen.getByRole('status')).toHaveTextContent(LOCKED_LESSON_MESSAGE);
    expect(scroll.mock.contexts.some((el) => (el as HTMLElement).id === `unit-${LOCKED.id}`)).toBe(true);
  });

  it('a link to a folded unit unfolds it', async () => {
    const folded = LEARNING_PATH.filter((u) => u.id !== FIRST.id && u.id !== TODAY_UNIT.id).at(-1)!;
    renderLearn(`/learn?unit=${folded.id}`);
    await act(async () => {});
    expect(screen.getByRole('button', { name: /more units with Wize Premium/ })).toHaveAttribute('aria-expanded', 'true');
    expect(unitSection(folded.title)).toHaveAttribute('data-locked', 'true');
  });

  it('free: folded locked units open and close from one disclosure', async () => {
    const user = userEvent.setup();
    renderLearn();
    const folded = LEARNING_PATH.filter((u) => u.id !== FIRST.id && u.id !== TODAY_UNIT.id).slice(2);
    expect(screen.queryByRole('region', { name: folded[0]!.title })).not.toBeInTheDocument();
    const more = screen.getByRole('button', { name: /more units with Wize Premium/ });
    // The count and three names, not every name.
    expect(more).toHaveTextContent(`${folded[0]!.title}, ${folded[1]!.title}, ${folded[2]!.title} and more`);
    expect(more).not.toHaveTextContent(folded[3]!.title);
    await user.click(more);
    expect(more).toHaveAttribute('aria-expanded', 'true');
    expect(more).toHaveTextContent('Show fewer');
    for (const u of folded) expect(unitSection(u.title)).toHaveAttribute('data-locked', 'true');
    await user.click(more);
    expect(screen.queryByRole('region', { name: folded[0]!.title })).not.toBeInTheDocument();
  });

  it('the finish shows XP within the daily cap, and says so calmly when the day is full', async () => {
    const user = userEvent.setup();
    // 20 answers earlier today fill the day's 40 practice XP.
    const daily = 'lesson:x:2:daily:2026-12-08';
    for (let i = 0; i < 20; i++) services.learning.record({ id: `${daily}#${i}`, proverbId: TODAY_ID, kind: 'meaning', correct: true, lessonId: daily }, new Date(NOW.getTime() - 3600_000));
    renderLearn(`/learn?lesson=${FIRST.nodes[0]!.proverbId}&round=1`);
    // Twenty right answers move the adaptive level up (S10), so the lesson is built at Stretching.
    for (let i = 0; i < pathLesson(FIRST.nodes[0]!.proverbId, 1, 3).items.length; i++) await answerOne(user);
    expect(screen.getByRole('heading', { name: 'Lesson complete' })).toBeInTheDocument();
    expect(screen.getByText(XP_FULL_MESSAGE)).toBeInTheDocument();
    expect(screen.queryByText(/XP from this lesson/)).not.toBeInTheDocument();
  });
});
