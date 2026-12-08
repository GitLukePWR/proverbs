import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../../app/services';
import { getDailyProverbId } from '../../content/library';
import { LEARNING_PATH, pathLesson } from '../../content/path';
import { toDateKey } from '../../domain/dates';
import { lessonAttemptId } from '../../domain/lessonRun';
import { unitOf } from '../../domain/path';
import { LearnScreen } from '../../screens/LearnScreen';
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
    expect(within(path).getAllByRole('region')).toHaveLength(LEARNING_PATH.length);
    expect(screen.getByText(/of 83 proverbs practised/)).toHaveTextContent('0 of 83 proverbs practised');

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
    expect(document.querySelectorAll('[data-node]')).toHaveLength(83);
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
    // The next lesson moves on.
    expect(document.querySelector('[data-next]')).toHaveAttribute('data-node', FIRST.nodes[1]!.proverbId);
    expect(screen.getByText('1 of 5 practised')).toBeInTheDocument();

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
