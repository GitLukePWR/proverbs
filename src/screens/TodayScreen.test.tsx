import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../app/services';
import { ToastProvider } from '../components/Toast';
import { DEFAULT_PREFERENCES } from '../storage/preferencesStore';
import { emptyHabitRecord, type HabitRecord } from '../domain/habit';
import type { DateKey, JournalEntry } from '../domain/types';
import { forgetSessionSteps, TodayScreen } from './TodayScreen';

function renderAt(path: string) {
  const router = createMemoryRouter([{ path: '/', element: <TodayScreen /> }, { path: '/day/:date', element: <TodayScreen /> }, { path: '/journal', element: <p>Journal</p> }], { initialEntries: [path] });
  render(
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>,
  );
  return router;
}

const shownDate = () => screen.getByRole('heading', { level: 1 }).querySelector('time')?.getAttribute('datetime');

beforeEach(() => {
  forgetSessionSteps();
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
  services.learning.clear();
  services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, focusTopics: [], welcomeDismissed: true });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('Today with the lesson open', () => {
  it('keeps the lesson’s day when midnight passes, until the lesson is closed', () => {
    vi.setSystemTime(new Date(2026, 11, 6, 23, 59, 0));
    renderAt('/?step=practise&lesson=2026-12-06');
    expect(shownDate()).toBe('2026-12-06');
    expect(screen.getByRole('progressbar', { name: 'Lesson progress' })).toBeInTheDocument();
    const question = screen.getByRole('heading', { level: 2 }).textContent;

    // Midnight: Today's clock moves on, but the open lesson stays put.
    act(() => {
      vi.setSystemTime(new Date(2026, 11, 7, 0, 1, 0));
      vi.advanceTimersByTime(3 * 60_000);
    });
    expect(shownDate()).toBe('2026-12-06');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(question ?? '');
  });

  it('shows today when no lesson is open', () => {
    vi.setSystemTime(new Date(2026, 11, 7, 9, 0, 0));
    renderAt('/?step=practise');
    expect(shownDate()).toBe('2026-12-07');
    expect(screen.getByRole('button', { name: 'Start the lesson' })).toBeInTheDocument();
  });
});

describe('Today: coming back mid-session', () => {
  it('returns to the step you were on when you come back to Today with no step (the Today tab)', async () => {
    vi.setSystemTime(new Date(2026, 11, 8, 9, 0, 0));
    const router = renderAt('/?step=practise');
    expect(screen.getByRole('region', { name: /Step 2 of 3: Practise/ })).toBeInTheDocument();
    // Another tab, then the Today tab ("/"): progress alone would resume at Read.
    await act(() => router.navigate('/journal'));
    await act(() => router.navigate('/'));
    expect(screen.getByRole('region', { name: /Step 2 of 3: Practise/ })).toBeInTheDocument();
  });

  it('resumes from progress on a day with no step to go back to', () => {
    vi.setSystemTime(new Date(2026, 11, 8, 9, 0, 0));
    renderAt('/');
    expect(screen.getByRole('region', { name: /Step 1 of 3: Read/ })).toBeInTheDocument();
  });
});

describe('Today: the first-run welcome', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date(2026, 11, 8, 9, 0, 0));
    services.preferences.repository.commit({ ...services.preferences.repository.getSnapshot(), welcomeDismissed: false });
  });

  it('shows a compact welcome that invites onboarding, above the proverb', () => {
    renderAt('/');
    const welcome = screen.getByRole('region', { name: 'One proverb a day, put into practice' });
    expect(within(welcome).getByRole('link', { name: /Make it yours/ })).toHaveAttribute('href', '/welcome');
    expect(within(welcome).getByText(/Your reflections stay on this device/)).toBeInTheDocument();
    // The proverb is still on the page with it.
    expect(screen.getByText('Proverb of the day')).toBeInTheDocument();
  });

  it('closes for good with ×, handing focus to the day’s heading', async () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: 'Close welcome' }));
    await vi.waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus());
    expect(screen.queryByRole('region', { name: 'One proverb a day, put into practice' })).toBeNull();
    expect(services.preferences.repository.getSnapshot().welcomeDismissed).toBe(true);
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  });

  it('is not shown to someone who has already onboarded', () => {
    services.preferences.update({ welcomeDismissed: true });
    renderAt('/');
    expect(screen.queryByRole('region', { name: 'One proverb a day, put into practice' })).toBeNull();
  });
});

describe('Today: the lesson’s difficulty', () => {
  const optionCount = () => document.querySelectorAll('[data-lesson-option]').length;
  const today = '2026-12-08';

  beforeEach(() => {
    vi.setSystemTime(new Date(2026, 11, 8, 9, 0, 0));
  });

  it('follows the starting level before the lesson is started', () => {
    services.preferences.update({ startingDifficulty: 1 });
    renderAt(`/?step=practise&lesson=${today}`);
    // Gentle: three options for the meaning question.
    expect(optionCount()).toBe(3);
    cleanup();
    services.preferences.update({ startingDifficulty: 3 });
    renderAt(`/?step=practise&lesson=${today}`);
    expect(optionCount()).toBe(4);
  });

  it('keeps the difficulty it started at when the level changes mid-lesson', () => {
    services.preferences.update({ startingDifficulty: 1 });
    renderAt(`/?step=practise&lesson=${today}`);
    fireEvent.click(document.querySelector('[data-lesson-option]') as HTMLElement);
    fireEvent.click(screen.getByRole('button', { name: 'Check' }));
    const recorded = services.learning.repository.getSnapshot().attempts;
    expect(recorded).toHaveLength(1);
    expect(recorded[0]?.lessonId).toMatch(/^lesson:[^:]+:1:daily:2026-12-08$/);

    // The level moves up (Settings, or another tab): the lesson stays as it started.
    act(() => services.preferences.update({ startingDifficulty: 3 }));
    cleanup();
    renderAt(`/?step=practise&lesson=${today}`);
    expect(screen.getByRole('progressbar', { name: 'Lesson progress' })).toHaveAttribute('aria-valuenow', '1');
    expect(services.learning.repository.getSnapshot().attempts.every((a) => a.lessonId === recorded[0]?.lessonId)).toBe(true);
  });
});

describe('Today: the greeting', () => {
  const line = () => document.querySelector('[data-greeting]')?.textContent;
  const entry = (day: DateKey, answers: Partial<JournalEntry['answers']>): JournalEntry => ({
    id: `je_${day}`,
    proverbId: 'prov-15-1',
    proverbReference: 'Proverbs 15:1',
    snapshot: { text: 'A gentle answer', translationId: 'web', prompts: { understand: 'u', reflect: 'r', act: 'a' } },
    dailyDate: day,
    writtenOn: day,
    createdAt: `${day}T09:00:00.000Z`,
    updatedAt: `${day}T09:00:00.000Z`,
    answers: { understand: '', reflect: '', act: '', ...answers },
    notes: '',
  });
  const store = (...entries: JournalEntry[]) => services.journal.repository.commit(Object.fromEntries(entries.map((e) => [e.id, e])));
  const habit = (over: Partial<HabitRecord> = {}) => services.habit.repository.commit({ ...emptyHabitRecord(), ...over });

  beforeEach(() => {
    vi.setSystemTime(new Date(2026, 11, 8, 9, 0, 0));
    store();
    habit();
  });
  afterEach(() => {
    cleanup();
    store();
    habit();
  });

  it('follows the clock while Today stays open', () => {
    renderAt('/');
    expect(line()).toBe('Good morning. Here’s today’s proverb.');
    act(() => {
      vi.advanceTimersByTime(3 * 3600_000 + 2000);
    });
    expect(line()).toBe('Good afternoon. Here’s today’s proverb.');
    act(() => {
      vi.advanceTimersByTime(6 * 3600_000);
    });
    expect(line()).toBe('Good evening. There’s still room for one proverb.');
  });

  it('mentions yesterday’s plan without its words, until you say how it went', () => {
    const planned = entry('2026-12-07', { act: 'Ring my sister about the house.' });
    store(planned);
    renderAt('/');
    expect(line()).toBe('Good morning. Yesterday you planned one thing to try.');
    cleanup();
    store({ ...planned, followThrough: { outcome: 'tried', on: '2026-12-08' } });
    renderAt('/');
    expect(line()).toBe('Good morning. Here’s today’s proverb.');
  });

  it('keeps its words while you write, and says the day is done on the next step', () => {
    renderAt('/?step=reflect');
    act(() => store({ ...entry('2026-12-08', { reflect: 'Fair beats big.' }), proverbId: 'prov-15-1' }));
    expect(line()).toBe('Good morning. Here’s today’s proverb.');
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(line()).toBe('That’s today done.');
  });

  it('keeps its words while you write as the clock moves on to the afternoon', () => {
    renderAt('/?step=reflect');
    act(() => store(entry('2026-12-08', { reflect: 'Fair beats big.' })));
    act(() => {
      vi.advanceTimersByTime(3 * 3600_000 + 2000);
    });
    expect(line()).toBe('Good afternoon. Here’s today’s proverb.');
  });

  it('keeps its words while you write in the one-page view, and says the day is done when you come back', async () => {
    const router = renderAt('/?view=full');
    act(() => store(entry('2026-12-08', { reflect: 'F' })));
    expect(line()).toBe('Good morning. Here’s today’s proverb.');
    // An earlier day and back is a new arrival, and so is another tab.
    await act(() => router.navigate('/day/2026-12-07?view=full'));
    expect(line()).toBeUndefined();
    await act(() => router.navigate('/?view=full'));
    expect(line()).toBe('That’s today done.');
    act(() => store());
    await act(() => router.navigate('/journal'));
    await act(() => router.navigate('/?view=full'));
    expect(line()).toBe('Good morning. Here’s today’s proverb.');
  });

  it('keeps the welcome back card while you write in the one-page view', () => {
    const earlier = entry('2026-12-03', { reflect: 'One.' });
    store(earlier);
    renderAt('/?view=full');
    const words = 'Welcome back.Your reflection is right where you left it.';
    expect(screen.getByRole('region', { name: 'Welcome back' })).toHaveTextContent(words);
    act(() => store(earlier, entry('2026-12-08', { reflect: 'F' })));
    expect(screen.getByRole('region', { name: 'Welcome back' })).toHaveTextContent(words);
    // The clock moving on does not take it away either.
    act(() => {
      vi.advanceTimersByTime(3 * 3600_000 + 2000);
    });
    expect(screen.getByRole('region', { name: 'Welcome back' })).toHaveTextContent(words);
    // Closed, the day is done.
    fireEvent.click(screen.getByRole('button', { name: 'Close welcome back' }));
    expect(line()).toBe('That’s today done.');
  });

  it('is a card after missed days, in place of the line; closed, the line takes over', async () => {
    store(entry('2026-12-02', { reflect: 'One.' }), entry('2026-12-01', { reflect: 'Two.' }));
    renderAt('/');
    const card = screen.getByRole('region', { name: 'Welcome back' });
    expect(card).toHaveTextContent('Welcome back.Your 2 reflections are right where you left them.');
    expect(document.querySelectorAll('[data-greeting]')).toHaveLength(1);
    fireEvent.click(within(card).getByRole('button', { name: 'Close welcome back' }));
    expect(line()).toBe('Good morning. Here’s today’s proverb.');
    await vi.waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus());
  });

  it('welcomes back when the app wakes on a later day', () => {
    store(entry('2026-12-08', { reflect: 'One.' }));
    renderAt('/?step=read');
    expect(line()).toBe('That’s today done.');
    act(() => {
      vi.setSystemTime(new Date(2026, 11, 28, 9, 0, 0));
      window.dispatchEvent(new Event('focus'));
    });
    expect(screen.getByRole('region', { name: 'Welcome back' })).toHaveTextContent('Start small: one proverb, two minutes.');
  });
});

describe('coming from onboarding', () => {
  const arriveOn = (day: string) => {
    services.preferences.update({ name: 'Ruth', focusTopics: ['decisions'] });
    const router = renderAt('/journal');
    return act(() => router.navigate('/', { state: { fromWelcome: day } }));
  };

  it('says you are set, by name, with focus on the day', async () => {
    vi.setSystemTime(new Date(2026, 11, 22, 9));
    await arriveOn('2026-12-22');
    const day = screen.getByRole('heading', { level: 1 });
    expect(day).toHaveFocus();
    expect(day).toHaveAccessibleDescription('You’re all set, Ruth. Here’s today’s proverb.');
  });

  it('is an ordinary morning when the same tab is opened again the next day', async () => {
    vi.setSystemTime(new Date(2026, 11, 23, 9));
    await arriveOn('2026-12-22');
    expect(document.querySelector('[data-greeting]')).toHaveTextContent('Good morning, Ruth.');
  });

  it('adds no second full stop to a name that ends in one', async () => {
    vi.setSystemTime(new Date(2026, 11, 23, 9));
    await arriveOn('2026-12-22');
    act(() => services.preferences.update({ name: 'Ruth J.' }));
    expect(document.querySelector('[data-greeting]')?.textContent).toMatch(/^Good morning, Ruth J\.(?!\.)/);
  });

  it('gives a focus area as the reason only on a day it is the reason', () => {
    services.preferences.update({ focusTopics: ['decisions'] });
    const reason = (d: number) => {
      vi.setSystemTime(new Date(2026, 11, d, 9));
      forgetSessionSteps();
      renderAt('/');
      const text = document.querySelector('[data-chosen-for]')?.textContent ?? null;
      cleanup();
      return text;
    };
    expect([22, 23, 24].map(reason).sort()).toEqual(['Chosen for Decision-making', 'Chosen for Decision-making', null]);
  });
});
