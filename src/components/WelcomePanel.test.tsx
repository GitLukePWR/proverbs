import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { WelcomePanel } from './WelcomePanel';

function setup() {
  const onDismiss = vi.fn();
  const onFinish = vi.fn();
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <WelcomePanel onDismiss={onDismiss} onFinish={onFinish} />
    </MemoryRouter>,
  );
  return { user, onDismiss, onFinish };
}

const heading = () => screen.getByRole('heading', { level: 2 });

describe('WelcomePanel', () => {
  it('opens on the intro, explaining the daily ritual and privacy', () => {
    setup();
    expect(heading()).toHaveTextContent('One proverb a day, put into practice');
    expect(screen.getByText('Welcome to Wize')).toBeInTheDocument();
    expect(screen.getByText(/Your reflections stay in this browser/)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'One proverb a day, put into practice' })).toBeInTheDocument();
  });

  it('skipping or closing the intro dismisses without choices', async () => {
    const { user, onDismiss, onFinish } = setup();
    await user.click(screen.getByRole('button', { name: 'Skip, start with today’s proverb' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Close welcome' }));
    expect(onDismiss).toHaveBeenCalledTimes(2);
    expect(onFinish).not.toHaveBeenCalled();
  });

  it('walks through the three stages and finishes with the choices made', async () => {
    const { user, onFinish } = setup();
    await user.click(screen.getByRole('button', { name: /Make it yours/ }));

    expect(heading()).toHaveTextContent('What would you like wisdom for?');
    expect(screen.getByText('Your daily practice · 1 of 3')).toBeInTheDocument();
    // Focus follows the stage change, so keyboard users land on the new heading.
    expect(heading()).toHaveFocus();

    await user.click(screen.getByRole('button', { name: 'Speech' }));
    await user.click(screen.getByRole('button', { name: 'Work' }));
    expect(screen.getByRole('button', { name: 'Speech' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('2 of 3 chosen.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Next/ }));
    expect(heading()).toHaveTextContent('How long would you like each day to take?');
    expect(screen.getByText('Your daily practice · 2 of 3')).toBeInTheDocument();
    expect(heading()).toHaveFocus();
    expect(screen.getByRole('radio', { name: /Standard/ })).toBeChecked();

    await user.click(screen.getByRole('radio', { name: /Deep/ }));
    await user.click(screen.getByRole('button', { name: /^Next/ }));
    expect(heading()).toHaveTextContent('Set a daily goal');
    expect(screen.getByText('Your daily practice · 3 of 3')).toBeInTheDocument();
    expect(heading()).toHaveFocus();
    // The goal follows the daily time until one is picked: Deep suggests Full.
    expect(screen.getByRole('radio', { name: /Full/ })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: /Steady/ }));
    await user.click(screen.getByRole('button', { name: /Start with today’s proverb/ }));
    expect(onFinish).toHaveBeenCalledWith({ focusTopics: ['speech', 'work'], dailyTime: 'deep', dailyGoal: 'steady' });
  });

  it('keeps the topics chosen so far when closed with × part-way', async () => {
    const { user, onDismiss, onFinish } = setup();
    await user.click(screen.getByRole('button', { name: /Make it yours/ }));
    await user.click(screen.getByRole('button', { name: 'Trust in God' }));
    await user.click(screen.getByRole('button', { name: 'Close welcome' }));

    expect(onFinish).toHaveBeenCalledWith({ focusTopics: ['faith'], dailyTime: 'standard', dailyGoal: 'steady' });
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('keeps the choices when closed with × on the time stage', async () => {
    const { user, onFinish } = setup();
    await user.click(screen.getByRole('button', { name: /Make it yours/ }));
    await user.click(screen.getByRole('button', { name: 'Money' }));
    await user.click(screen.getByRole('button', { name: /^Next/ }));
    await user.click(screen.getByRole('radio', { name: /Quick/ }));
    await user.click(screen.getByRole('button', { name: 'Close welcome' }));

    expect(onFinish).toHaveBeenCalledWith({ focusTopics: ['money'], dailyTime: 'quick', dailyGoal: 'gentle' });
  });

  it('keeps a chosen goal when closed with × on the goal stage, and the goal no longer follows the time', async () => {
    const { user, onFinish } = setup();
    await user.click(screen.getByRole('button', { name: /Make it yours/ }));
    await user.click(screen.getByRole('button', { name: /^Next/ }));
    await user.click(screen.getByRole('button', { name: /^Next/ }));
    expect(screen.getByRole('radio', { name: /Steady/ })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: /Gentle/ }));
    await user.click(screen.getByRole('button', { name: /Back/ }));
    await user.click(screen.getByRole('radio', { name: /Deep/ }));
    await user.click(screen.getByRole('button', { name: /^Next/ }));
    expect(screen.getByRole('radio', { name: /Gentle/ })).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Close welcome' }));

    expect(onFinish).toHaveBeenCalledWith({ focusTopics: [], dailyTime: 'deep', dailyGoal: 'gentle' });
  });

  it('goes back a stage without losing choices', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /Make it yours/ }));
    await user.click(screen.getByRole('button', { name: 'Humility' }));
    await user.click(screen.getByRole('button', { name: /^Next/ }));
    await user.click(screen.getByRole('button', { name: /Back/ }));

    expect(heading()).toHaveTextContent('What would you like wisdom for?');
    expect(screen.getByRole('button', { name: 'Humility' })).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: /Back/ }));
    expect(heading()).toHaveTextContent('One proverb a day, put into practice');
  });
});
