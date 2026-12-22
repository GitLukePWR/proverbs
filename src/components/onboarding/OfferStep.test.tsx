import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { formatFullDate } from '../../domain/dates';
import { OFFER_LINKS, offerForm } from '../../domain/entitlement';
import { OfferStep } from './OfferStep';

/* The paid trial (Form B): built and tested, and off until payments are real. */
const NOW = new Date(2026, 11, 22, 9, 0, 0);
const date = (y: number, m: number, d: number) => formatFullDate(new Date(y, m, d));

function show(busy = false) {
  const on = { onTrial: vi.fn(), onFree: vi.fn(), onRestore: vi.fn() };
  render(
    <MemoryRouter>
      <OfferStep form="paid" links={{ terms: '/terms', privacy: '/privacy' }} line="At your own pace." now={NOW} busy={busy} problem={null} headingRef={createRef()} {...on} />
    </MemoryRouter>,
  );
  return { user: userEvent.setup(), ...on };
}

describe('the paid trial offer', () => {
  it('is switched off: no terms page exists, so a real provider offers nothing', () => {
    expect(OFFER_LINKS).toBeNull();
    expect(offerForm(false)).toBeNull();
    expect(offerForm(true)).toBe('preview');
    expect(offerForm(false, { terms: '/terms', privacy: '/privacy' })).toBe('paid');
  });

  it('says the length, the price, both dates and how to cancel, for the plan chosen', async () => {
    const { user, onTrial } = show();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Try Premium free for 14 days');
    // The smaller commitment starts chosen, as on the Premium page.
    expect(screen.getByRole('radio', { name: /£4.99 a month/ })).toBeChecked();
    expect(screen.getByText(/£4.99 is taken, then £4.99 every month until you cancel/)).toBeInTheDocument();
    expect(screen.getByText('Premium opens. You pay nothing.')).toBeInTheDocument();
    expect(screen.getByText(date(2027, 0, 2)).nextElementSibling).toHaveTextContent('We email you a reminder.');
    expect(screen.getByText(date(2027, 0, 5)).nextElementSibling).toHaveTextContent('£4.99 is taken');
    expect(screen.getByText(`Cancel in Settings → Premium → Cancel. If you cancel before ${date(2027, 0, 5)}, you pay nothing.`)).toBeInTheDocument();

    await user.click(screen.getByRole('radio', { name: /£34.99 a year/ }));
    expect(screen.getByText(/£34.99 is taken, then £34.99 every year until you cancel/)).toBeInTheDocument();
    expect(screen.getByText('Works out at £2.92 a month.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start 14-day free trial' }));
    expect(onTrial).toHaveBeenCalledWith('yearly');
  });

  it('links to the terms, privacy and restore, and Free is one plain press', async () => {
    const { user, onFree, onRestore } = show();
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
    await user.click(screen.getByRole('button', { name: 'Restore Premium' }));
    expect(onRestore).toHaveBeenCalledOnce();
    await user.click(screen.getByRole('button', { name: 'Continue with Free' }));
    expect(onFree).toHaveBeenCalledOnce();
  });

  it('takes no second press while it is starting, nor the second tap of a double tap', async () => {
    const { user, onTrial, onFree } = show(true);
    await user.click(screen.getByRole('button', { name: /Turning on/ }));
    await user.click(screen.getByRole('button', { name: 'Continue with Free' }));
    expect(onTrial).not.toHaveBeenCalled();
    expect(onFree).not.toHaveBeenCalled();
  });
});
