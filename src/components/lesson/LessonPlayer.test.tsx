import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { buildLesson } from '../../content/lessons';
import { attemptFor, grade, type ExerciseItem, type Lesson } from '../../domain/exercises';
import type { Attempt } from '../../domain/learning';
import { dailyLessonRequest, lessonAttemptId } from '../../domain/lessonRun';
import { LessonPlayer } from './LessonPlayer';

const DATE = '2026-12-07';
// prov-15-1 has a scenario and a misreading, so its lesson has every type.
const lesson = buildLesson(dailyLessonRequest(DATE, 'prov-15-1'));

function setup(options: { lesson?: Lesson; attempts?: Attempt[] } = {}) {
  const onRecord = vi.fn();
  const onSound = vi.fn();
  const onClose = vi.fn();
  const onFinish = vi.fn();
  const user = userEvent.setup();
  render(
    <LessonPlayer
      lesson={options.lesson ?? lesson}
      attempts={options.attempts ?? []}
      onRecord={onRecord}
      onSound={onSound}
      onClose={onClose}
      onFinish={onFinish}
      finishLabel="Next: Reflect"
      takeaway={<p>Live it today</p>}
    />,
  );
  return { user, onRecord, onSound, onClose, onFinish };
}

const progressbar = () => screen.getByRole('progressbar', { name: 'Lesson progress' });
const sheet = () => screen.getByRole('region', { name: /That’s it|Not quite|How this might play out|Right:/ });
const currentType = () => document.querySelector('[data-item-type]')?.getAttribute('data-item-type');
/** Answer the item on screen, rightly or not, by clicking. */
async function answer(user: ReturnType<typeof userEvent.setup>, item: ExerciseItem, right: boolean) {
  const group = screen.getByRole('group', { name: item.prompt });
  switch (item.type) {
    case 'match': {
      const ids = item.pairs.map((p) => p.proverbId);
      for (const [i, p] of item.pairs.entries()) {
        const target = right ? p.proverbId : ids[(i + 1) % ids.length]!;
        await user.click(within(group).getByRole('button', { name: new RegExp(`^${p.reference}`) }));
        const gist = item.options.find((o) => o.id === target)!.text;
        await user.click(within(group).getByRole('button', { name: new RegExp(`^${gist.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`) }));
      }
      break;
    }
    case 'complete': {
      const word = right ? item.answer : item.bank.find((w) => w !== item.answer)!;
      await user.click(within(group).getByRole('button', { name: new RegExp(`^${word}`) }));
      break;
    }
    case 'apply':
      await user.click(within(group).getAllByRole('button')[0]!);
      break;
    default: {
      const index = item.options.findIndex((o) => (right ? o.id === item.answerId : o.id !== item.answerId));
      await user.click(within(group).getAllByRole('button')[index]!);
    }
  }
}

describe('LessonPlayer', () => {
  it('keeps the feedback when Continue gets the second tap of a double tap on Check', async () => {
    const { user } = setup();
    await answer(user, lesson.items[0]!, true);
    await user.click(screen.getByRole('button', { name: 'Check' }));
    const next = within(sheet()).getByRole('button', { name: /Continue/ });
    fireEvent.click(next, { detail: 2 });
    expect(sheet()).toBeInTheDocument();
    fireEvent.click(next, { detail: 1 });
    expect(progressbar()).toHaveAttribute('aria-valuenow', '1');
    expect(document.querySelector('[data-tone]')).toBeNull();
  });

  it('opens on the first exercise with its question focused and Check waiting for an answer', () => {
    setup();
    expect(progressbar()).toHaveAttribute('aria-valuenow', '0');
    expect(progressbar()).toHaveAttribute('aria-valuemax', String(lesson.items.length));
    const first = lesson.items[0]!;
    expect(screen.getByRole('heading', { level: 2, name: first.prompt })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Check' })).toBeDisabled();
  });

  it('picks with a number key, checks with Enter, and gives calm feedback that takes focus', async () => {
    const { user, onRecord, onSound } = setup();
    const first = lesson.items[0]!;
    if (first.type !== 'meaning') throw new Error('expected a meaning item first');
    const wrong = first.options.findIndex((o) => o.id !== first.answerId);
    await user.keyboard(String(wrong + 1));
    expect(within(screen.getByRole('group', { name: first.prompt })).getAllByRole('button')[wrong]).toHaveAttribute('aria-pressed', 'true');
    await user.keyboard('{Enter}');

    expect(sheet()).toHaveAccessibleName('Not quite');
    expect(sheet()).toHaveFocus();
    expect(within(sheet()).getByText('What it means')).toBeInTheDocument();
    expect(within(sheet()).getByText(first.options.find((o) => o.id === first.answerId)!.text)).toBeInTheDocument();
    expect(screen.getByText(/^Not quite\. What it means:/)).toBeInTheDocument(); // the live announcement
    expect(screen.getAllByText('Your answer').length).toBeGreaterThan(0);
    expect(progressbar()).toHaveAttribute('aria-valuenow', '1');
    expect(onRecord).toHaveBeenCalledWith(first, first.options[wrong]!.id, expect.objectContaining({ correct: false }));
    expect(onSound).toHaveBeenCalledWith('notQuite');

    await user.keyboard('{Enter}');
    expect(screen.queryByRole('region', { name: 'Not quite' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: lesson.items[1]!.prompt })).toHaveFocus();
  });

  it('says "That’s it" for a right answer', async () => {
    const { user, onSound } = setup();
    await answer(user, lesson.items[0]!, true);
    await user.click(screen.getByRole('button', { name: 'Check' }));
    expect(sheet()).toHaveAccessibleName('That’s it');
    expect(onSound).toHaveBeenCalledWith('correct');
    await user.click(within(sheet()).getByRole('button', { name: 'Continue' }));
    expect(currentType()).toBe(lesson.items[1]!.type);
  });

  it('runs every exercise type to a calm finish', async () => {
    const { user, onRecord, onSound, onFinish } = setup();
    const seen = new Set<string>();
    for (const [i, item] of lesson.items.entries()) {
      seen.add(item.type);
      expect(currentType()).toBe(item.type);
      await answer(user, item, i % 2 === 0);
      await user.click(screen.getByRole('button', { name: item.type === 'apply' ? 'See how it plays out' : 'Check' }));
      if (item.type === 'apply') {
        expect(sheet()).toHaveAccessibleName('How this might play out');
        expect(within(sheet()).getByText('A wiser way through')).toBeInTheDocument();
        expect(within(sheet()).queryByText(/Not quite|That’s it/)).not.toBeInTheDocument();
      }
      const last = i === lesson.items.length - 1;
      await user.click(within(sheet()).getByRole('button', { name: last ? 'Finish the lesson' : 'Continue' }));
    }
    expect(seen).toEqual(new Set(['meaning', 'origin', 'misreading', 'complete', 'match', 'apply']));
    expect(onRecord).toHaveBeenCalledTimes(lesson.items.length);
    expect(onSound).toHaveBeenLastCalledWith('complete');

    const heading = screen.getByRole('heading', { name: 'Lesson complete' });
    expect(heading).toHaveFocus();
    expect(screen.getByText('Practised')).toBeInTheDocument();
    expect(screen.getByText(/aren’t scored/)).toBeInTheDocument();
    expect(screen.getByText('Live it today')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Next: Reflect/ }));
    expect(onFinish).toHaveBeenCalledOnce();
  });

  it('resumes after the answered items', () => {
    const answered = lesson.items.slice(0, 2).map((item) => {
      const right = item.type === 'match' ? Object.fromEntries(item.pairs.map((p) => [p.proverbId, p.proverbId])) : item.type === 'complete' ? item.answer : item.type === 'apply' ? item.options[0]!.id : item.answerId;
      return attemptFor(item, grade(item, right), { id: lessonAttemptId(lesson.id, item.id), answeredAt: `${DATE}T09:00:00.000Z`, dateKey: DATE, lessonId: lesson.id });
    });
    setup({ attempts: answered });
    expect(progressbar()).toHaveAttribute('aria-valuenow', '2');
    expect(screen.getByRole('heading', { level: 2, name: lesson.items[2]!.prompt })).toBeInTheDocument();
  });

  it('opens on the finish when every item is already answered, without replaying the celebration', () => {
    const all = lesson.items.map((item) =>
      attemptFor(item, { correct: item.type === 'apply' ? null : true, correctAnswer: null, explanation: '' }, { id: lessonAttemptId(lesson.id, item.id), answeredAt: `${DATE}T09:00:00.000Z`, dateKey: DATE, lessonId: lesson.id }),
    );
    setup({ attempts: all });
    expect(screen.getByRole('heading', { name: 'Lesson complete' })).toBeInTheDocument();
    // Counts, never a score.
    const graded = lesson.items.filter((i) => i.type !== 'apply').length;
    expect(screen.getByText(`${graded} of ${graded}`)).toBeInTheDocument();
    expect(screen.queryByText('Accuracy')).toBeNull();
    expect(screen.queryByText(/%/)).toBeNull();
    expect(document.querySelector('.animate-glow-out')).toBeNull();
  });

  it('keeps a way out on the finish screen, and the next step in the page flow', async () => {
    const all = lesson.items.map((item) =>
      attemptFor(item, { correct: item.type === 'apply' ? null : true, correctAnswer: null, explanation: '' }, { id: lessonAttemptId(lesson.id, item.id), answeredAt: `${DATE}T09:00:00.000Z`, dateKey: DATE, lessonId: lesson.id }),
    );
    const { user, onClose } = setup({ attempts: all });
    // Nothing pinned over the takeaway: the next step is not in a sticky footer.
    expect(screen.getByRole('button', { name: /Next: Reflect/ }).closest('.sticky')).toBeNull();
    await user.click(screen.getByRole('button', { name: /^Close:/ }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('shows the "which proverb says this?" variant with references', async () => {
    const hard = buildLesson({ ...dailyLessonRequest(DATE, 'prov-15-1'), difficulty: 3 });
    const index = hard.items.findIndex((i) => i.type === 'meaning' && i.direction === 'gist-to-verse');
    const item = hard.items[index]!;
    if (item.type !== 'meaning') throw new Error('expected meaning');
    const attempts = hard.items.slice(0, index).map((i) =>
      attemptFor(i, { correct: true, correctAnswer: null, explanation: '' }, { id: lessonAttemptId(hard.id, i.id), answeredAt: `${DATE}T09:00:00.000Z`, dateKey: DATE, lessonId: hard.id }),
    );
    const { user } = setup({ lesson: hard, attempts });
    expect(screen.getByRole('heading', { level: 2, name: 'Which proverb says this?' })).toBeInTheDocument();
    expect(screen.getByText(`“${item.stem}”`)).toBeInTheDocument();
    for (const o of item.options) expect(screen.getAllByText(o.reference!).length).toBeGreaterThan(0);
    await answer(user, item, false);
    await user.keyboard('{Enter}');
    expect(sheet()).toHaveAccessibleName('Not quite');
    expect(within(sheet()).getByText('The proverb that says it')).toBeInTheDocument();
  });

  it('pairs and re-pairs in a match', async () => {
    const index = lesson.items.findIndex((i) => i.type === 'match');
    const item = lesson.items[index]!;
    if (item.type !== 'match') throw new Error('expected match');
    const attempts = lesson.items.slice(0, index).map((i) =>
      attemptFor(i, { correct: true, correctAnswer: null, explanation: '' }, { id: lessonAttemptId(lesson.id, i.id), answeredAt: `${DATE}T09:00:00.000Z`, dateKey: DATE, lessonId: lesson.id }),
    );
    const { user } = setup({ attempts });
    const [a] = item.pairs;
    const group = screen.getByRole('group', { name: item.prompt });
    const proverb = () => within(group).getByRole('button', { name: new RegExp(`^${a!.reference}`) });
    expect(proverb()).toHaveAccessibleName(expect.stringContaining('not matched yet'));
    await user.click(proverb());
    await user.click(within(group).getByRole('button', { name: new RegExp(`^${item.options[0]!.text.slice(0, 15)}`) }));
    expect(proverb()).toHaveAccessibleName(expect.stringContaining(`matched with: ${item.options[0]!.text}`));
    expect(screen.getByRole('button', { name: 'Check' })).toBeDisabled();
    // Choosing it again frees it.
    await user.click(proverb());
    expect(proverb()).toHaveAccessibleName(expect.stringContaining('not matched yet'));
  });

  it('checks once, however fast the clicks', async () => {
    const { user, onRecord, onSound } = setup();
    await answer(user, lesson.items[0]!, true);
    await user.dblClick(screen.getByRole('button', { name: 'Check' }));
    expect(onRecord).toHaveBeenCalledTimes(1);
    expect(onSound).toHaveBeenCalledTimes(1);
  });

  it('can be left and picked up later', async () => {
    const { user, onClose } = setup();
    await user.click(screen.getByRole('button', { name: 'Leave the lesson for now' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('still moves on when an answer cannot be saved', async () => {
    function Failing() {
      const [attempts] = useState<Attempt[]>([]);
      return (
        <LessonPlayer
          lesson={lesson}
          attempts={attempts}
          onRecord={() => undefined}
          onClose={() => undefined}
          onFinish={() => undefined}
          finishLabel="Next"
        />
      );
    }
    const user = userEvent.setup();
    render(<Failing />);
    await answer(user, lesson.items[0]!, true);
    await user.keyboard('{Enter}');
    await act(async () => {
      await user.keyboard('{Enter}');
    });
    expect(progressbar()).toHaveAttribute('aria-valuenow', '1');
    expect(screen.getByRole('heading', { level: 2, name: lesson.items[1]!.prompt })).toBeInTheDocument();
  });
});

