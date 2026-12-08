import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { takesTyping, useTypingFocus } from './useTypingFocus';

function Probe() {
  const typing = useTypingFocus();
  return (
    <div>
      <p data-testid="state">{typing ? 'typing' : 'idle'}</p>
      <textarea aria-label="Reflection" />
      <input aria-label="Search" type="search" />
      <input aria-label="Agree" type="checkbox" />
      <button type="button">Save</button>
    </div>
  );
}

const nextFrame = () => act(() => new Promise<void>((r) => requestAnimationFrame(() => r())));

describe('useTypingFocus', () => {
  it('is on while a text field has focus, across fields, and off once focus leaves them', async () => {
    const user = userEvent.setup();
    render(<Probe />);
    const state = screen.getByTestId('state');
    expect(state).toHaveTextContent('idle');

    await user.click(screen.getByLabelText('Reflection'));
    expect(state).toHaveTextContent('typing');

    await user.click(screen.getByLabelText('Search'));
    await nextFrame();
    expect(state).toHaveTextContent('typing');

    await user.click(screen.getByRole('button', { name: 'Save' }));
    await nextFrame();
    expect(state).toHaveTextContent('idle');

    await user.click(screen.getByLabelText('Agree'));
    await nextFrame();
    expect(state).toHaveTextContent('idle');
  });

  it('knows which fields bring up a keyboard', () => {
    const area = document.createElement('textarea');
    const read = document.createElement('textarea');
    read.readOnly = true;
    const range = document.createElement('input');
    range.type = 'range';
    expect(takesTyping(area)).toBe(true);
    expect(takesTyping(read)).toBe(false);
    expect(takesTyping(range)).toBe(false);
    expect(takesTyping(null)).toBe(false);
  });
});
