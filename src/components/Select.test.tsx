import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EmptyState } from './EmptyState';
import { Select } from './Select';

afterEach(cleanup);

describe('Select', () => {
  it('stays a native select, named by its label, with a decorative arrow', () => {
    const onChange = vi.fn();
    const { container } = render(
      <label>
        Month
        <Select defaultValue="a" onChange={onChange}>
          <option value="a">All dates</option>
          <option value="b">May</option>
        </Select>
      </label>,
    );
    fireEvent.change(screen.getByRole('combobox', { name: /Month/ }), { target: { value: 'b' } });
    expect(onChange).toHaveBeenCalledOnce();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('EmptyState', () => {
  it('draws a decorative picture above its words and action', () => {
    const { container } = render(
      <EmptyState art="journal" title="Nothing written yet" action={<button type="button">Start</button>}>
        Your answers collect here.
      </EmptyState>,
    );
    expect(container.querySelector('[data-empty-art="journal"]')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Nothing written yet' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
  });
});
