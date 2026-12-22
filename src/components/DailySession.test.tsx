import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getProverb } from '../content/library';
import { STUDIES } from '../content/studies';
import type { SessionProgress, SessionStep } from '../domain/session';
import { createEntry } from '../domain/journal';
import type { DailyTime, JournalEntry } from '../domain/types';
import { thisWeek } from '../domain/progress';
import { services } from '../app/services';
import { DailySession } from './DailySession';

const proverb = getProverb(STUDIES[0]!.id)!;
const TODAY = '2026-12-07';

interface HarnessProps {
  practise?: ReactNode;
  lessonOpen?: boolean;
  onStartLesson?: () => void;
  review?: ReactNode;
  initialStep?: SessionStep;
  progress?: SessionProgress;
  isToday?: boolean;
  stepPinned?: boolean;
  dailyTime?: DailyTime;
  onPinStep?: (step: SessionStep) => void;
  onShowFull?: () => void;
  entry?: JournalEntry;
}

/** Holds the step like TodayScreen does (there it lives in the URL). */
function Harness({ entry, practise, lessonOpen, onStartLesson, review, initialStep = 'read', progress = { reflected: false, practised: false }, isToday = true, stepPinned = true, dailyTime = 'standard', onPinStep = () => {}, onShowFull = () => {} }: HarnessProps) {
  const [step, setStep] = useState<SessionStep>(initialStep);
  return (
    <DailySession
      proverb={proverb}
      entry={entry}
      date={TODAY}
      today={TODAY}
      isToday={isToday}
      editorKey={`daily-${TODAY}`}
      label="Today’s proverb"
      intro={<h1>Today</h1>}
      activity={<p>Scenario goes here</p>}
      practise={practise}
      lessonOpen={lessonOpen}
      onStartLesson={onStartLesson}
      review={review}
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
  const ui = (p: HarnessProps) => (
    <MemoryRouter>
      <Harness {...p} />
    </MemoryRouter>
  );
  const { rerender } = render(ui(props));
  return { user, rerender: (p: HarnessProps) => rerender(ui(p)) };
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

  it('hands back the plan you wrote as the day ends', () => {
    const entry = createEntry({ proverb, dailyDate: TODAY, writtenOn: TODAY, now: new Date(), answers: { reflect: 'A hard week.', act: 'Call Mum on Thursday.' } });
    setup({ initialStep: 'done', progress: { reflected: true, practised: false }, entry });
    const plan = screen.getByRole('figure');
    expect(plan).toHaveTextContent('Your one thing to try');
    expect(plan).toHaveTextContent('Call Mum on Thursday.');
  });

  it('offers to add a plan when the day is done without one, except on Quick days', async () => {
    const entry = createEntry({ proverb, dailyDate: TODAY, writtenOn: TODAY, now: new Date(), answers: { reflect: 'A hard week.' } });
    const { user } = setup({ initialStep: 'done', progress: { reflected: true, practised: false }, entry });
    expect(screen.queryByRole('figure')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Add one small thing to try' }));
    expect(stepRegion()).toHaveAccessibleName(/Reflect/);
  });

  it('does not offer a plan on a Quick day, where Reflect asks one question', () => {
    const entry = createEntry({ proverb, dailyDate: TODAY, writtenOn: TODAY, now: new Date(), answers: { reflect: 'A hard week.' } });
    setup({ initialStep: 'done', progress: { reflected: true, practised: false }, entry, dailyTime: 'quick' });
    expect(screen.queryByRole('button', { name: 'Add one small thing to try' })).toBeNull();
  });

  it('keeps the Done card to the finish, the plan, this week and tomorrow, with the rest below it', () => {
    const entry = createEntry({ proverb, dailyDate: TODAY, writtenOn: TODAY, now: new Date(), answers: { reflect: 'A hard week.', act: 'Call Mum on Thursday.' } });
    setup({ initialStep: 'done', practise: <p>lesson</p>, onStartLesson: () => {}, progress: { reflected: true, practised: false }, entry, review: <p>A review waits</p> });
    const card = screen.getByRole('region', { name: 'Done for today' });
    expect(within(card).getAllByRole('heading').map((h) => h.textContent)).toEqual(['Done for today', 'This week', 'Tomorrow']);
    expect(within(card).getByRole('figure')).toHaveTextContent('Call Mum on Thursday.');
    expect(within(card).queryAllByRole('button')).toEqual([]);
    for (const below of [
      screen.getByText('A review waits'),
      screen.getByRole('button', { name: /Start today’s lesson/ }),
      screen.getByRole('button', { name: /Review your reflection/ }),
      screen.getByRole('region', { name: 'A gentle reminder tomorrow?' }),
    ]) {
      expect(card).not.toContainElement(below);
    }
  });

  describe('the day’s celebration', () => {
    const ring = () => document.querySelector('.animate-glow-out');
    const written: SessionProgress = { reflected: true, practised: false };
    beforeEach(() => services.achievements.repository.reload());

    it('plays as the day is finished, and never on a return to Done', async () => {
      const { user } = setup({ initialStep: 'reflect', progress: written });
      await user.click(within(sessionNav()).getByRole('button', { name: /Finish/ }));
      expect(ring()).not.toBeNull();
      await user.click(screen.getByRole('button', { name: /Review your reflection/ }));
      await user.click(within(sessionNav()).getByRole('button', { name: /Finish/ }));
      expect(screen.getByRole('heading', { name: 'Done for today' })).toBeInTheDocument();
      expect(ring()).toBeNull();
    });

    it('stays still when the day opens already done, and after going back from there', async () => {
      const { user } = setup({ initialStep: 'done', progress: written });
      expect(ring()).toBeNull();
      await user.click(screen.getByRole('button', { name: /Review your reflection/ }));
      await user.click(within(sessionNav()).getByRole('button', { name: /Finish/ }));
      expect(ring()).toBeNull();
    });

    it('waits for the reflection: Done without one plays nothing and uses nothing up', async () => {
      const props: HarnessProps = { initialStep: 'practise' };
      const { user, rerender } = setup(props);
      await user.click(screen.getByRole('button', { name: 'Reflect' }));
      await user.click(within(sessionNav()).getByRole('button', { name: /Next: Done/ }));
      expect(ring()).toBeNull();
      // The last words saved a moment after Done appears: the day is complete now.
      rerender({ ...props, progress: written });
      expect(ring()).not.toBeNull();
    });

    it('is for today: catching up on a past day is quiet', async () => {
      const { user } = setup({ initialStep: 'reflect', isToday: false, progress: written });
      await user.click(within(sessionNav()).getByRole('button', { name: /Finish/ }));
      expect(screen.getByRole('heading', { name: 'Done for this day' })).toBeInTheDocument();
      expect(ring()).toBeNull();
    });
  });

  it('offers the lesson from Done only when it was skipped', async () => {
    const onStartLesson = vi.fn();
    const { user } = setup({ initialStep: 'done', practise: <p>lesson</p>, onStartLesson, progress: { reflected: true, practised: false } });
    await user.click(screen.getByRole('button', { name: /Start today’s lesson/ }));
    expect(onStartLesson).toHaveBeenCalledOnce();
  });

  it('a day with its lesson done offers no lesson on Done, and its steps say so', () => {
    setup({ initialStep: 'done', practise: <p>lesson</p>, onStartLesson: () => {}, progress: { reflected: true, practised: true } });
    expect(screen.queryByRole('button', { name: /lesson/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Practise, done' })).toBeInTheDocument();
  });
});
