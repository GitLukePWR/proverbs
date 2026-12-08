import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { services } from '../../app/services';
import { buildLesson } from '../../content/lessons';
import { xpForLesson } from '../../domain/habit';
import { dailyLessonRequest, lessonAttemptId } from '../../domain/lessonRun';
import type { ScenarioOptionId, ScenarioProgress } from '../../domain/types';
import * as sound from '../../platform/sound';
import { ToastProvider } from '../Toast';
import { DailyLesson } from './DailyLesson';

const lesson = buildLesson(dailyLessonRequest('2026-12-07', 'prov-15-1'));

function Harness({ onFinish = () => {} }: { onFinish?: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <ToastProvider>
      <DailyLesson
        lesson={lesson}
        reference="Proverbs 15:1"
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
        onFinish={onFinish}
        finishLabel="Next: Reflect"
        takeaway={<p>Live It Today</p>}
        extras={<p>More practice</p>}
      />
    </ToastProvider>
  );
}

beforeEach(() => {
  services.learning.clear();
  services.scenarioProgress.clear();
  services.preferences.update({ sounds: false });
});

/** Choose the first option (or a full set of pairs) and check it. */
async function answerFirst(user: ReturnType<typeof userEvent.setup>) {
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
}

describe('DailyLesson', () => {
  it('invites you in, with what it covers and how long it takes', () => {
    render(<Harness />);
    expect(screen.getByRole('heading', { name: `${lesson.items.length} short exercises on Proverbs 15:1` })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'What the lesson covers' })).toHaveTextContent(/Understand.*Remember.*Apply/);
    expect(screen.getByText('Live It Today')).toBeInTheDocument();
    expect(screen.getByText('More practice')).toBeInTheDocument();
  });

  it('records each answer once in the learning record, and resumes where you left off', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Start the lesson' }));
    await answerFirst(user);
    await user.keyboard('{Enter}');
    await answerFirst(user);

    const attempts = services.learning.repository.getSnapshot().attempts;
    expect(attempts.map((a) => a.id)).toEqual(lesson.items.slice(0, 2).map((i) => lessonAttemptId(lesson.id, i.id)));
    expect(attempts.every((a) => a.lessonId === lesson.id)).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Leave the lesson for now' }));
    expect(screen.getByRole('button', { name: /Continue the lesson, 2 of/ })).toBeInTheDocument();
    unmount();

    // As after a reload: the lesson picks up at the third item.
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: /Continue the lesson/ }));
    expect(screen.getByRole('progressbar', { name: 'Lesson progress' })).toHaveAttribute('aria-valuenow', '2');
    expect(screen.getByRole('heading', { level: 2, name: lesson.items[2]!.prompt })).toHaveFocus();
  });

  it('finishes, saves the scenario choice as Wisdom in Action progress, and sums up when closed', async () => {
    const onFinish = vi.fn();
    const play = vi.spyOn(sound, 'playSound');
    const user = userEvent.setup();
    render(<Harness onFinish={onFinish} />);
    await user.click(screen.getByRole('button', { name: 'Start the lesson' }));
    for (let i = 0; i < lesson.items.length; i++) {
      await answerFirst(user);
      await user.keyboard('{Enter}');
    }
    expect(screen.getByRole('heading', { name: 'Lesson complete' })).toBeInTheDocument();
    expect(play).not.toHaveBeenCalled(); // sounds are off by default

    const apply = lesson.items.find((i) => i.type === 'apply');
    if (apply?.type === 'apply') {
      expect(services.scenarioProgress.repository.getSnapshot()[apply.scenarioId]).toMatchObject({ completed: true, selectedOptionId: apply.options[0]!.id });
    }
    expect(services.learning.repository.getSnapshot().attempts).toHaveLength(lesson.items.length);

    // The finish shows the XP this lesson earned (S7), from the same attempts the goal ring counts.
    const xp = xpForLesson(lesson.id, services.learning.repository.getSnapshot().attempts);
    expect(xp).toBeGreaterThanOrEqual(lesson.items.length);
    expect(screen.getByText(`${xp} XP from this lesson`)).toBeInTheDocument();
    expect(screen.getByText(/XP today/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Next: Reflect/ }));
    expect(onFinish).toHaveBeenCalledOnce();
    play.mockRestore();
  });

  it('never replaces an earlier Wisdom in Action choice; the lesson answer only joins those seen', async () => {
    const apply = lesson.items.find((i) => i.type === 'apply');
    if (apply?.type !== 'apply') throw new Error('expected a scenario item');
    const earlier = apply.options[1]!.id as ScenarioOptionId;
    const prior: ScenarioProgress = {
      scenarioId: apply.scenarioId,
      proverbId: apply.proverbId,
      selectedOptionId: earlier,
      viewedOptionIds: [earlier],
      completed: true,
      completedOn: '2026-11-20',
      completedAt: '2026-11-20T09:00:00.000Z',
      updatedAt: '2026-11-20T09:00:00.000Z',
      journalPrompted: true,
    };
    services.scenarioProgress.save(prior);
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Start the lesson' }));
    for (let i = 0; i < lesson.items.length; i++) {
      await answerFirst(user);
      await user.keyboard('{Enter}');
    }
    const saved = services.scenarioProgress.repository.getSnapshot()[apply.scenarioId];
    expect(saved).toMatchObject({ selectedOptionId: earlier, completedOn: '2026-11-20', journalPrompted: true });
    expect(saved?.viewedOptionIds).toEqual([earlier, apply.options[0]!.id]);
  });

  it('plays sounds only when they are turned on', async () => {
    services.preferences.update({ sounds: true });
    const play = vi.spyOn(sound, 'playSound').mockImplementation(() => undefined);
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Start the lesson' }));
    await answerFirst(user);
    expect(play).toHaveBeenCalledWith(expect.stringMatching(/^(correct|notQuite)$/));
    play.mockRestore();
  });

  it('keeps going, and says so, when storage refuses an answer', async () => {
    const record = vi.spyOn(services.learning, 'record').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Start the lesson' }));
    await answerFirst(user);
    expect(await screen.findByText(/Couldn’t save this answer/)).toBeInTheDocument();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 2, name: lesson.items[1]!.prompt })).toBeInTheDocument();
    record.mockRestore();
  });
});
