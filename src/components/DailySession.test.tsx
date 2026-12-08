import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { getProverb } from '../content/library';
import { STUDIES } from '../content/studies';
import type { SessionProgress, SessionStep } from '../domain/session';
import type { DailyTime } from '../domain/types';
import { thisWeek } from '../domain/progress';
import { DailySession } from './DailySession';

const proverb = getProverb(STUDIES[0]!.id)!;
const TODAY = '2026-12-07';

interface HarnessProps {
  practise?: ReactNode;
  lessonOpen?: boolean;
  lessonDone?: boolean;
  initialStep?: SessionStep;
  progress?: SessionProgress;
  isToday?: boolean;
  stepPinned?: boolean;
  dailyTime?: DailyTime;
  onPinStep?: (step: SessionStep) => void;
  onShowFull?: () => void;
}

/** Holds the step like TodayScreen does (there it lives in the URL). */
function Harness({ practise, lessonOpen, lessonDone, initialStep = 'read', progress = { reflected: false, practised: false }, isToday = true, stepPinned = true, dailyTime = 'standard', onPinStep = () => {}, onShowFull = () => {} }: HarnessProps) {
  const [step, setStep] = useState<SessionStep>(initialStep);
  return (
    <DailySession
      proverb={proverb}
      entry={undefined}
      date={TODAY}
      today={TODAY}
      isToday={isToday}
      editorKey={`daily-${TODAY}`}
      label="Today’s proverb"
      intro={<h1>Today</h1>}
      activity={<p>Scenario goes here</p>}
      practise={practise}
      lessonOpen={lessonOpen}
      lessonDone={lessonDone}
      prefill={null}
      step={step}
      stepPinned={stepPinned}
      progress={progress}
      week={thisWeek(progress.reflected ? { [TODAY]: 5 } : {}, new Set(), TODAY)}
      dailyTime={dailyTime}
      onStepChange={setStep}
      onPinStep={onPinStep}
      onShowFull={onShowFull}
      translationId="web"
    />
  );
}

function setup(props: HarnessProps = {}) {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <Harness {...props} />
    </MemoryRouter>,
  );
  return { user };
}

const stepRegion = () => screen.getByRole('region', { name: /^(Step \d of 3|Finished)/ });
const sessionNav = () => screen.getByRole('navigation', { name: 'Session' });

describe('DailySession', () => {
  it('starts on Read with the proverb and a Next button, and no Back', () => {
    setup();
    expect(stepRegion()).toHaveAccessibleName('Step 1 of 3: Read');
    expect(screen.getByText('In Today’s Words')).toBeInTheDocument();
    expect(within(sessionNav()).getByRole('button', { name: /Next: Practise/ })).toBeInTheDocument();
    expect(within(sessionNav()).queryByRole('button', { name: /Back/ })).not.toBeInTheDocument();
    const steps = screen.getByRole('navigation', { name: 'Session steps' });
    expect(within(steps).getByRole('button', { name: 'Read' })).toHaveAttribute('aria-current', 'step');
  });

  it('moves forward and back through the steps, taking focus to each new step', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /Next: Practise/ }));
    expect(stepRegion()).toHaveAccessibleName('Step 2 of 3: Practise');
    expect(stepRegion()).toHaveFocus();
    expect(screen.getByText('Scenario goes here')).toBeInTheDocument();
    // Read counts as done once you've moved past it.
    expect(screen.getByRole('button', { name: 'Read, done' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Next: Reflect/ }));
    expect(stepRegion()).toHaveAccessibleName('Step 3 of 3: Reflect');
    expect(screen.getByRole('region', { name: 'Your Reflection' })).toBeInTheDocument();

    await user.click(within(sessionNav()).getByRole('button', { name: /Back/ }));
    expect(stepRegion()).toHaveAccessibleName('Step 2 of 3: Practise');
    expect(stepRegion()).toHaveFocus();
  });

  it('lets any step be opened from the step indicator', async () => {
    const { user } = setup();
    const steps = screen.getByRole('navigation', { name: 'Session steps' });
    await user.click(within(steps).getByRole('button', { name: 'Reflect' }));
    expect(stepRegion()).toHaveAccessibleName('Step 3 of 3: Reflect');
  });

  it('offers "Next: Done" on Reflect until something is written, then "Finish"', () => {
    setup({ initialStep: 'reflect' });
    expect(within(sessionNav()).getByRole('button', { name: /Next: Done/ })).toBeInTheDocument();
    expect(within(sessionNav()).queryByRole('button', { name: /Finish/ })).not.toBeInTheDocument();
  });

  it('shows Finish once reflected, leading to "Done for today"', async () => {
    const { user } = setup({ initialStep: 'reflect', progress: { reflected: true, practised: true } });
    await user.click(within(sessionNav()).getByRole('button', { name: /Finish/ }));
    expect(stepRegion()).toHaveAccessibleName('Finished');
    expect(screen.getByRole('heading', { name: 'Done for today' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Review your reflection/ })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Session' })).not.toBeInTheDocument();
  });

  it('says "Done for this day" when revisiting a past day', () => {
    setup({ initialStep: 'done', isToday: false, progress: { reflected: true, practised: false } });
    expect(screen.getByRole('heading', { name: 'Done for this day' })).toBeInTheDocument();
  });

  it('asks for one more step when Done is reached without a reflection', async () => {
    const { user } = setup({ initialStep: 'done' });
    expect(screen.getByRole('heading', { name: 'One step to go' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Write a reflection/ }));
    expect(stepRegion()).toHaveAccessibleName('Step 3 of 3: Reflect');
  });

  it('pins a resumed step straight away', () => {
    const onPinStep = vi.fn();
    setup({ initialStep: 'reflect', stepPinned: false, onPinStep });
    expect(onPinStep).toHaveBeenCalledWith('reflect');
  });

  it('uses the shorter Reflect hint on Quick days', () => {
    setup({ initialStep: 'reflect', dailyTime: 'quick' });
    expect(screen.getByText(/A single line is enough/)).toBeInTheDocument();
  });

  it('offers the one-page view', async () => {
    const onShowFull = vi.fn();
    const { user } = setup({ onShowFull });
    await user.click(screen.getByRole('button', { name: /Show today as one page/ }));
    expect(onShowFull).toHaveBeenCalledOnce();
  });

  it('shows the lesson on Practise, and hands Back/Next to it while it is under way', () => {
    setup({ initialStep: 'practise', practise: <p>Today’s lesson here</p>, lessonOpen: true });
    expect(screen.getByText('Today’s lesson here')).toBeInTheDocument();
    expect(screen.queryByText('Scenario goes here')).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Session' })).not.toBeInTheDocument();
  });

  it('keeps Back/Next on Practise while the lesson is closed', () => {
    setup({ initialStep: 'practise', practise: <p>Today’s lesson here</p> });
    expect(within(sessionNav()).getByRole('button', { name: /Next: Reflect/ })).toBeInTheDocument();
  });

  it('names a finished lesson on the Done panel', () => {
    setup({ initialStep: 'done', practise: <p>lesson</p>, lessonDone: true, progress: { reflected: true, practised: true } });
    expect(screen.getByRole('list', { name: 'What you did' })).toHaveTextContent('Finished today’s lesson, done');
  });
});
