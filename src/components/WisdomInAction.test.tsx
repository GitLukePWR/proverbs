import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { getProverb } from '../content/library';
import { listScenarios } from '../content/scenarioLibrary';
import { ToastProvider } from './Toast';
import { WisdomInAction } from './WisdomInAction';

// The last scenario is the least likely to be touched by other tests.
const scenario = listScenarios().at(-1)!;
const proverb = getProverb(scenario.proverbId)!;

function setup() {
  const user = userEvent.setup();
  render(
    <ToastProvider>
      <WisdomInAction scenario={scenario} proverb={proverb} context="study" onRevisitProverb={vi.fn()} onReflect={vi.fn()} />
    </ToastProvider>,
  );
  return { user };
}

describe('WisdomInAction options', () => {
  it('are a real list inside a group named by the question and described by the hint', () => {
    setup();
    const group = screen.getByRole('group', { name: scenario.question });
    expect(group).toHaveAccessibleDescription(/Pick the response closest to what you’d really do/);
    const list = within(group).getByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    expect(within(list).getAllByRole('button', { pressed: false })).toHaveLength(3);
  });

  it('marks the chosen option and drops the hint once a choice is made', async () => {
    const { user } = setup();
    const group = screen.getByRole('group', { name: scenario.question });
    const [first] = within(group).getAllByRole('button');
    await user.click(first!);
    expect(first).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('group', { name: scenario.question })).not.toHaveAttribute('aria-describedby');
  });
});

describe('WisdomInAction folded once explored', () => {
  // Its own scenario: the store keeps the choices made in the tests above.
  const scenario = listScenarios().at(-2)!;
  const proverb = getProverb(scenario.proverbId)!;
  const renderFolding = () =>
    render(
      <ToastProvider>
        <WisdomInAction scenario={scenario} proverb={proverb} context="study" onRevisitProverb={vi.fn()} onReflect={vi.fn()} foldWhenExplored />
      </ToastProvider>,
    );

  it('stays open while you choose, then opens folded on the next visit and unfolds on request', async () => {
    const user = userEvent.setup();
    const first = renderFolding();
    const [option] = within(screen.getByRole('group', { name: scenario.question })).getAllByRole('button');
    await user.click(option!);
    // Choosing never folds the card under your hand.
    expect(screen.getByRole('group', { name: scenario.question })).toBeInTheDocument();
    first.unmount();

    renderFolding();
    expect(screen.queryByRole('group', { name: scenario.question })).not.toBeInTheDocument();
    expect(screen.getByText(/You chose:/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open the scenario again' }));
    expect(screen.getByRole('group', { name: scenario.question })).toBeInTheDocument();
  });
});
