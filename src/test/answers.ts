import { screen, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { sceneAnswer, SCENE_NO, SCENE_YES, type ExerciseAnswer, type ExerciseItem } from '../domain/exercises';

/* Answers for tests that play lessons and reviews. */

/** A right answer for any item (the first option for a judgement call). */
export function rightAnswer(item: ExerciseItem): ExerciseAnswer {
  switch (item.type) {
    case 'match':
      return Object.fromEntries(item.pairs.map((p) => [p.proverbId, p.proverbId]));
    case 'complete':
      return item.answer;
    case 'scenes':
      return Object.fromEntries(item.scenes.map((s) => [s.id, sceneAnswer(s)]));
    case 'apply':
    case 'yours':
      return item.options[0]!.id;
    default:
      return item.answerId;
  }
}

/** A complete answer that misses (the first option for a judgement call, which can’t be missed). */
export function wrongAnswer(item: ExerciseItem): ExerciseAnswer {
  switch (item.type) {
    case 'match': {
      const ids = item.pairs.map((p) => p.proverbId);
      return Object.fromEntries(ids.map((id, i) => [id, ids[(i + 1) % ids.length]!]));
    }
    case 'complete':
      return item.bank.find((w) => w !== item.answer)!;
    case 'scenes':
      return Object.fromEntries(item.scenes.map((s) => [s.id, sceneAnswer(s) === SCENE_YES ? SCENE_NO : SCENE_YES]));
    case 'apply':
    case 'yours':
      return item.options[0]!.id;
    default:
      return item.options.find((o) => o.id !== item.answerId)!.id;
  }
}

/** Answer whatever exercise is on screen with its first options, and check it. */
export async function answerOnScreen(user: UserEvent) {
  const type = document.querySelector('[data-item-type]')?.getAttribute('data-item-type');
  if (type === 'match') {
    const lists = within(screen.getByRole('group', { name: /Match/ })).getAllByRole('list');
    for (const [i, p] of within(lists[0]!).getAllByRole('button').entries()) {
      await user.click(p);
      await user.click(within(lists[1]!).getAllByRole('button')[i]!);
    }
    await user.click(screen.getByRole('button', { name: 'Check' }));
  } else if (type === 'scenes') {
    for (const yes of screen.getAllByRole('button', { name: 'Yes' })) await user.click(yes);
    await user.click(screen.getByRole('button', { name: 'Check' }));
  } else {
    await user.keyboard('1{Enter}');
  }
}
