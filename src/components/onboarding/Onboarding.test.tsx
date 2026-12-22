import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { forgetLeftSetup, isFirstRun } from '../../app/firstRun';
import { services } from '../../app/services';
import { placementLesson } from '../../content/lessons';
import { getDailyProverbId, getProverb } from '../../content/library';
import { situationFor } from '../../content/onboarding';
import { TOPICS } from '../../content/topics';
import { formatFullDate, toDateKey } from '../../domain/dates';
import { trialEnd } from '../../domain/entitlement';
import { ONBOARDING_STEPS, STEP_NAMES, type OnboardingStep } from '../../domain/onboarding';
import type { ExerciseItem } from '../../domain/exercises';
import { LevelCheckScreen, WelcomeScreen } from '../../screens/WelcomeScreen';
import { SettingsPageScreen, SettingsScreen } from '../../screens/SettingsScreen';
import { DEFAULT_PREFERENCES } from '../../storage/preferencesStore';
import { ToastProvider } from '../Toast';

function renderAt(path: string) {
  const user = userEvent.setup();
  const router = createMemoryRouter(
    [
      { path: '/', element: <h1>Today</h1> },
      { path: '/welcome', element: <WelcomeScreen /> },
      { path: '/level', element: <LevelCheckScreen /> },
      { path: '/settings', element: <SettingsScreen /> },
      { path: '/settings/:page', element: <SettingsPageScreen /> },
    ],
    { initialEntries: [path] },
  );
  const { unmount } = render(
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>,
  );
  return { user, router, unmount };
}
type User = ReturnType<typeof userEvent.setup>;

const prefs = () => services.preferences.repository.getSnapshot();
// Each step's title is the page's h1.
const heading = () => screen.getByRole('heading', { level: 1 });

/** The 1-based option number that answers an item right (or wrong). */
function optionNumber(item: ExerciseItem, right: boolean): string {
  if (item.type === 'complete') {
    const index = item.bank.findIndex((w) => (w === item.answer) === right);
    return String(index + 1);
  }
  if (item.type === 'meaning') {
    const index = item.options.findIndex((o) => (o.id === item.answerId) === right);
    return String(index + 1);
  }
  throw new Error('unexpected placement item');
}

/** Answer the three placement questions by keyboard: a number key picks, Enter checks, Enter continues. */
async function answerPlacement(user: ReturnType<typeof userEvent.setup>, rights: readonly boolean[]) {
  const items = placementLesson().items;
  for (const [i, item] of items.entries()) {
    expect(screen.getByRole('progressbar', { name: 'Level check progress' })).toHaveAttribute('aria-valuenow', String(i));
    await user.keyboard(optionNumber(item, rights[i] ?? false));
    await user.keyboard('{Enter}');
    expect((await screen.findAllByText(rights[i] ? /^That’s it/ : /^Not quite/)).length).toBeGreaterThan(0);
    await user.keyboard('{Enter}');
  }
}

beforeEach(() => {
  forgetLeftSetup();
  act(() => services.preferences.repository.commit({ ...DEFAULT_PREFERENCES, focusTopics: [] }));
  act(() => {
    services.learning.clear();
    services.onboarding.clear();
    services.setupLog.clear();
  });
  // The demo account is only ever ended by the app, so a clean slate is written by hand.
  localStorage.removeItem('wize.entitlement');
  window.dispatchEvent(new StorageEvent('storage', { key: 'wize.entitlement' }));
});

describe('Onboarding', () => {
  const step = () => document.querySelector('[data-onboarding-step]')?.getAttribute('data-onboarding-step');
  const click = (user: User, name: string | RegExp) => user.click(screen.getByRole('button', { name }));
  const pick = (user: User, name: RegExp) => user.click(screen.getByRole('radio', { name }));
  const log = () => services.setupLog.repository.getSnapshot().events;
  const draft = () => services.onboarding.repository.getSnapshot();
  const premium = () => services.entitlement.getEntitlement();
  /** Open setup and go on to a step, leaving everything before it blank. */
  const goTo = async (user: User, target: OnboardingStep) => {
    await click(user, 'Get started');
    while (step() !== target) await click(user, step() === 'week' ? /Looks good/ : /^Next/);
  };
  const atToday = async (router: ReturnType<typeof renderAt>['router']) => waitFor(() => expect(router.state.location.pathname).toBe('/'));

  it('welcomes first, with nothing asked for', () => {
    renderAt('/welcome');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(heading()).toHaveTextContent('A little wisdom for the day you’re having');
    expect(heading()).toHaveFocus();
    expect(screen.getByText('No account needed. Your answers stay on this device.')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).toBeNull();
  });

  it('every step has one heading, progress, Back and a way out, and starts with nothing chosen', async () => {
    const { user, router } = renderAt('/welcome');
    await click(user, 'Get started');
    for (const [i, name] of ONBOARDING_STEPS.entries()) {
      expect(step()).toBe(name);
      expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
      expect(heading()).toHaveFocus();
      expect(screen.getByRole('progressbar', { name: 'Setting up Wize' })).toHaveAttribute('aria-valuetext', `Step ${i + 1} of 9: ${STEP_NAMES[name]}`);
      expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Skip setup' })).toBeInTheDocument();
      expect(screen.queryByRole('radio', { checked: true })).toBeNull();
      expect(document.querySelector('main [aria-pressed="true"], [data-onboarding-step] [aria-pressed="true"]')).toBeNull();
      if (name !== 'offer') await click(user, name === 'week' ? /Looks good/ : /^Next/);
    }
    const before = prefs();
    await click(user, 'Continue with Free');
    await atToday(router);
    // Every question left blank changes nothing but the welcome itself.
    expect(prefs()).toEqual({ ...before, welcomeDismissed: true });
    expect(premium().premium).toBe(false);
  });

  it('saves every answer, and turns it into preferences at the end', async () => {
    const { user, router } = renderAt('/welcome');
    await click(user, 'Get started');
    await pick(user, /Better words and relationships/);
    expect(draft()).toMatchObject({ stage: 'why', answers: { why: 'relationships' } });
    await click(user, /^Next/);
    // Topics that suit the answer come first, and none is ticked.
    const topics = within(screen.getByRole('group', { name: 'Topics' })).getAllByRole('button').map((b) => b.textContent);
    expect(topics.slice(0, 3)).toEqual(['Speech', 'Relationships', 'Emotions']);
    await click(user, 'Work');
    await click(user, /^Next/);
    await click(user, /^Next/);
    await pick(user, /New to it/);
    expect(screen.queryByRole('button', { name: /Check my level/ })).toBeNull();
    await click(user, /^Next/);
    await pick(user, /About 2 minutes/);
    await click(user, /^Next/);
    await pick(user, /Evening/);
    await click(user, /^Next/);
    await user.type(screen.getByRole('textbox', { name: 'First name' }), '  Mary   Ann ');
    // Nothing is a preference until setup ends.
    expect(prefs().goal).toBeNull();
    await click(user, /^Next/);

    expect(screen.getByText('Built from your answers. Each day, one proverb to help you listen, speak and treat people well.')).toBeInTheDocument();
    expect(screen.getByText('Proverbs on work')).toBeInTheDocument();
    expect(screen.getByText('About 2 minutes, in the evening')).toBeInTheDocument();
    const today = getProverb(getDailyProverbId(toDateKey(new Date()), ['work']))!;
    expect(screen.getByText(today.reference)).toBeInTheDocument();
    await click(user, /Looks good/);
    expect(screen.getByText(/Spend longer on the subjects you care about/)).toBeInTheDocument();
    await click(user, 'Continue with Free');
    await atToday(router);
    expect(prefs()).toMatchObject({
      name: 'Mary Ann',
      goal: 'relationships',
      focusTopics: ['work'],
      familiarity: 'new',
      startingDifficulty: null,
      dailyTime: 'quick',
      dailyGoal: 'gentle',
      reminders: { enabled: false, time: '20:00' },
      welcomeDismissed: true,
    });
    expect(router.state.location.state).toEqual({ fromWelcome: toDateKey(new Date()) });
    expect(draft()).toBeNull();
  });

  it('every question has a neutral answer that keeps the plain defaults', async () => {
    const { user, router } = renderAt('/welcome');
    await click(user, 'Get started');
    await pick(user, /Just looking around/);
    await click(user, /^Next/);
    await click(user, 'Speech');
    await click(user, /A bit of everything/);
    expect(screen.getByRole('button', { name: 'Speech' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: /A bit of everything/ })).toHaveAttribute('aria-pressed', 'true');
    await click(user, /^Next/);
    await pick(user, /Just show me the proverb/);
    expect(screen.queryByText('How this might play out')).toBeNull();
    expect(screen.getByText('Proverbs 15:1')).toBeInTheDocument();
    await click(user, /^Next/);
    await pick(user, /Not sure/);
    await click(user, /^Next/);
    await pick(user, /It varies/);
    await click(user, /^Next/);
    await pick(user, /No set time/);
    await click(user, /^Next/);
    await click(user, /^Next/);
    expect(screen.getByText('Built from your answers. Each day, one proverb and one small way to live it.')).toBeInTheDocument();
    expect(screen.getByText('A mix from across the book')).toBeInTheDocument();
    expect(screen.getByText('About 5 minutes')).toBeInTheDocument();
    await click(user, /Looks good/);
    expect(screen.getByText(/Work through the whole path at your own pace/)).toBeInTheDocument();
    await click(user, 'Continue with Free');
    await atToday(router);
    expect(prefs()).toEqual({ ...DEFAULT_PREFERENCES, focusTopics: [], welcomeDismissed: true });
    expect(log().filter((e) => e.name === 'onboarding_step_done').slice(1, 8).map((e) => ('answered' in e ? e.answered : null))).toEqual([
      'neutral', 'neutral', 'neutral', 'neutral', 'neutral', 'neutral', 'blank',
    ]);
  });

  it('takes at most three topics', async () => {
    const { user } = renderAt('/welcome');
    await goTo(user, 'where');
    for (const t of ['Work', 'Money', 'Speech', 'Justice']) await click(user, t);
    expect(draft()?.answers.where).toEqual(['work', 'money', 'speech']);
    expect(screen.getByRole('button', { name: 'Justice' })).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('3 of 3 chosen. Remove one to pick another.')).toBeInTheDocument();
  });

  it('has something to try for every topic, and records none of it as practice', async () => {
    const { user } = renderAt('/welcome');
    await goTo(user, 'where');
    for (const topic of TOPICS) {
      await click(user, topic.label);
      await click(user, /^Next/);
      const scenario = situationFor([topic.id]);
      if (topic.id === 'faith') {
        expect(scenario).toBeNull();
        expect(screen.getByText('Proverbs 3:5–6')).toBeInTheDocument();
        expect(screen.queryByRole('radio')).toBeNull();
      } else {
        expect(scenario!.topics).toContain(topic.id);
        expect(screen.getByRole('heading', { name: scenario!.title })).toBeInTheDocument();
        for (const option of scenario!.options) {
          await user.click(screen.getByRole('radio', { name: new RegExp(option.label.slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }));
          expect(screen.getByText(option.feedback)).toBeInTheDocument();
        }
        expect(screen.getByText(getProverb(scenario!.proverbId)!.reference)).toBeInTheDocument();
      }
      await click(user, 'Back');
      await waitFor(() => expect(step()).toBe('where'));
      await click(user, topic.label);
    }
    expect(services.scenarioProgress.repository.getSnapshot()).toEqual({});
    expect(services.learning.repository.getSnapshot().attempts).toEqual([]);
  });

  it('goes back one step at a time with answers kept, by the button or the browser', async () => {
    const { user, router } = renderAt('/welcome');
    await click(user, 'Get started');
    await pick(user, /Growing in character/);
    await click(user, /^Next/);
    await click(user, /^Next/);
    expect(step()).toBe('try');
    await act(() => router.navigate(-1));
    expect(step()).toBe('where');
    await click(user, 'Back');
    await waitFor(() => expect(step()).toBe('why'));
    expect(screen.getByRole('radio', { name: /Growing in character/ })).toBeChecked();
    await click(user, 'Back');
    await waitFor(() => expect(step()).toBe('welcome'));
  });

  it('Change something goes back to the start with every answer kept', async () => {
    const { user } = renderAt('/welcome');
    await click(user, 'Get started');
    await pick(user, /Wiser everyday decisions/);
    while (step() !== 'week') await click(user, /^Next/);
    await click(user, 'Change something');
    expect(step()).toBe('why');
    expect(screen.getByRole('radio', { name: /Wiser everyday decisions/ })).toBeChecked();
    await click(user, 'Back');
    await waitFor(() => expect(step()).toBe('welcome'));
  });

  it('opens again on the same step with the same answers after it is closed', async () => {
    const first = renderAt('/welcome');
    await click(first.user, 'Get started');
    await pick(first.user, /Getting to know Proverbs/);
    await click(first.user, /^Next/);
    await click(first.user, 'Money');
    first.unmount();

    const { user } = renderAt('/welcome');
    expect(step()).toBe('where');
    expect(screen.getByRole('button', { name: 'Money' })).toHaveAttribute('aria-pressed', 'true');
    await click(user, 'Back');
    expect(step()).toBe('why');
    expect(screen.getByRole('radio', { name: /Getting to know Proverbs/ })).toBeChecked();
    expect(log().filter((e) => e.name === 'onboarding_started')).toHaveLength(1);
    expect(log()).toContainEqual(expect.objectContaining({ name: 'onboarding_resumed', step: 'where' }));
  });

  it.each(['welcome', ...ONBOARDING_STEPS] as const)('Skip setup leaves from “%s” with answers kept and no trial', async (target) => {
    const { user, router } = renderAt('/welcome');
    if (target !== 'welcome') {
      await click(user, 'Get started');
      await pick(user, /Growing in character/);
      while (step() !== target) await click(user, step() === 'week' ? /Looks good/ : /^Next/);
    }
    await click(user, 'Skip setup');
    await atToday(router);
    expect(prefs()).toMatchObject({ welcomeDismissed: true, goal: target === 'welcome' ? null : 'character' });
    expect(premium().premium).toBe(false);
    expect(log().at(-1)).toMatchObject({ name: 'onboarding_skipped', step: target });
    expect(log().some((e) => e.name === 'offer_viewed')).toBe(target === 'offer');
  });

  it('Back from Today never lands in a setup that is over', async () => {
    const { user, router } = renderAt('/welcome');
    await goTo(user, 'try');
    await click(user, 'Skip setup');
    await atToday(router);
    await act(() => router.navigate(-1));
    expect(router.state.location.pathname).toBe('/');
  });

  it('starting the trial gives Premium for 14 days, and says so first', async () => {
    const { user, router } = renderAt('/welcome');
    await goTo(user, 'offer');
    const until = formatFullDate(trialEnd(new Date()));
    expect(screen.getByText(until)).toBeInTheDocument();
    expect(screen.getByText(/We don’t take card details, nothing renews and you can’t be charged/)).toBeInTheDocument();
    expect(screen.getByText(/We plan to charge £4.99 a month or £34.99 a year/)).toBeInTheDocument();
    await click(user, 'Try Premium for 14 days');
    await waitFor(() => expect(router.state.location.pathname).toBe('/'), { timeout: 3000 });
    expect(await screen.findByText(`Premium is on until ${until}`)).toBeInTheDocument();
    expect(premium()).toMatchObject({ premium: true, trial: true });
    expect(premium().plan).toBeUndefined();
    expect(log().slice(-3).map((e) => e.name)).toEqual(['offer_choice', 'onboarding_step_done', 'onboarding_completed']);
  });

  it('a trial that can’t start says so and leaves both choices open', async () => {
    const { user } = renderAt('/welcome');
    await goTo(user, 'offer');
    services.demoPayments!.setNextOutcome('fail');
    await click(user, 'Try Premium for 14 days');
    expect(await screen.findByRole('alert', {}, { timeout: 3000 })).toHaveTextContent('Couldn’t start the trial just now, and nothing was charged.');
    expect(premium().premium).toBe(false);
    expect(screen.getByRole('button', { name: 'Continue with Free' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Try Premium for 14 days' })).toBeEnabled();
  });

  it('makes no offer to someone who has, or has had, Premium', async () => {
    await services.entitlement.purchase('monthly');
    services.demoPayments!.end();
    const { user, router } = renderAt('/welcome');
    await goTo(user, 'week');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', 'Step 8 of 8: Your first week');
    await click(user, /Looks good/);
    await atToday(router);
    expect(log().at(-1)).toMatchObject({ name: 'onboarding_completed' });
  });

  it('the level check is offered only to someone who knows Proverbs well, and goes on to the next step', async () => {
    const { user, router } = renderAt('/welcome');
    await goTo(user, 'know');
    await pick(user, /I know some/);
    expect(screen.queryByRole('button', { name: /Check my level/ })).toBeNull();
    await pick(user, /I know it well/);
    await click(user, /Check my level/);
    expect(screen.queryByRole('button', { name: 'Skip setup' })).toBeNull();
    // Leaving the check comes back to the question.
    await click(user, 'Leave the level check');
    expect(step()).toBe('know');
    expect(heading()).toHaveFocus();
    await click(user, /Check my level/);
    await answerPlacement(user, [true, false, false]);
    await click(user, /Continue/);
    expect(step()).toBe('time');
    await click(user, 'Skip setup');
    await atToday(router);
    expect(prefs()).toMatchObject({ familiarity: 'well', startingDifficulty: 1, levelCheckpoint: null });
    expect(services.learning.repository.getSnapshot().attempts).toEqual([]);
  });

  it('another answer after the check drops the level it set', async () => {
    const { user, router } = renderAt('/welcome');
    await goTo(user, 'know');
    await pick(user, /I know it well/);
    await click(user, /Check my level/);
    await answerPlacement(user, [true, true, true]);
    await click(user, /Continue/);
    await click(user, 'Back');
    await waitFor(() => expect(step()).toBe('know'));
    await pick(user, /New to it/);
    await click(user, 'Skip setup');
    await atToday(router);
    expect(prefs()).toMatchObject({ familiarity: 'new', startingDifficulty: null });
  });

  describe('run again from Settings', () => {
    const settled = {
      name: 'Ruth', goal: 'scripture', familiarity: 'well', focusTopics: ['work', 'money'], dailyTime: 'deep', dailyGoal: 'gentle',
      startingDifficulty: 1, startingDifficultySetAt: '2026-12-01T09:00:00.000Z', reminders: { enabled: true, time: '07:15' }, welcomeDismissed: true,
    } as const;
    beforeEach(() => act(() => services.preferences.update({ ...settled, focusTopics: [...settled.focusTopics] })));

    it('is linked from Your daily practice', () => {
      renderAt('/settings/practice');
      expect(screen.getByRole('link', { name: /Run setup again/ })).toHaveAttribute('href', '/welcome');
    });

    it('shows what is set now, and changes nothing that isn’t changed', async () => {
      const { user, router } = renderAt('/welcome');
      await click(user, 'Get started');
      expect(screen.getByRole('radio', { name: /Getting to know Proverbs/ })).toBeChecked();
      await click(user, /^Next/);
      expect(screen.getByRole('button', { name: 'Work' })).toHaveAttribute('aria-pressed', 'true');
      while (step() !== 'name') await click(user, /^Next/);
      expect(screen.getByRole('textbox')).toHaveValue('Ruth');
      const before = prefs();
      await click(user, 'Save and close');
      await atToday(router);
      expect(prefs()).toEqual(before);
    });

    it('a half-finished run never puts old choices back over newer settings', async () => {
      const first = renderAt('/welcome');
      await goTo(first.user, 'where');
      await click(first.user, 'Speech');
      first.unmount();
      act(() => services.preferences.update({ focusTopics: ['justice'] }));
      const { user } = renderAt('/welcome');
      expect(step()).toBe('welcome');
      await goTo(user, 'where');
      expect(screen.getByRole('button', { name: 'Justice' })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('button', { name: 'Speech' })).toHaveAttribute('aria-pressed', 'false');
    });

    it('says a running reminder keeps its time, and “Not sure” goes back to the middle', async () => {
      const { user, router } = renderAt('/welcome');
      await goTo(user, 'know');
      await pick(user, /Not sure/);
      await click(user, /^Next/);
      await click(user, /^Next/);
      expect(screen.getByText(/Your reminder stays at .*7:15/)).toBeInTheDocument();
      await click(user, 'Save and close');
      await atToday(router);
      expect(prefs()).toMatchObject({ familiarity: null, startingDifficulty: null, reminders: { enabled: true, time: '07:15' } });
    });

    it('changes only what is answered differently; a running reminder and a chosen goal stay', async () => {
      const { user, router } = renderAt('/welcome');
      await goTo(user, 'where');
      await click(user, 'Work');
      await click(user, 'Money');
      while (step() !== 'know') await click(user, /^Next/);
      await pick(user, /New to it/);
      await click(user, /^Next/);
      await pick(user, /About 5 minutes/);
      await click(user, /^Next/);
      await pick(user, /Evening/);
      await click(user, /^Next/);
      await user.clear(screen.getByRole('textbox'));
      await click(user, 'Save and close');
      await atToday(router);
      expect(prefs()).toMatchObject({ goal: 'scripture', focusTopics: [], familiarity: 'new', startingDifficulty: null, dailyTime: 'standard', dailyGoal: 'gentle', reminders: { enabled: true, time: '07:15' }, name: null });
    });
  });

  it('logs the same thing whichever topic is chosen, Trust in God included', async () => {
    const logs: unknown[] = [];
    for (const topic of ['Trust in God', 'Work']) {
      act(() => {
        services.setupLog.clear();
        services.onboarding.clear();
      });
      const { user, unmount } = renderAt('/welcome');
      await goTo(user, 'where');
      await click(user, topic);
      await click(user, /^Next/);
      await click(user, /^Next/);
      logs.push(log().map((e) => ({ ...e, at: '', seconds: 0 })));
      unmount();
    }
    expect(logs[0]).toEqual(logs[1]);
  });

  it('going back while the trial starts keeps setup in place, and never leaves it twice', async () => {
    const { user, router } = renderAt('/welcome');
    await goTo(user, 'offer');
    await click(user, 'Try Premium for 14 days');
    // The buttons wait for the answer; the browser's own Back can't be stopped.
    await click(user, 'Skip setup');
    await click(user, 'Back');
    expect(step()).toBe('offer');
    await act(() => router.navigate(-1));
    expect(step()).toBe('week');
    expect(await screen.findByText(/^Premium is on until/, {}, { timeout: 3000 })).toBeInTheDocument();
    expect(step()).toBe('week');
    expect(router.state.location.pathname).toBe('/welcome');
    // They have it now, so there is no second offer.
    await click(user, /Looks good/);
    await atToday(router);
    expect(premium().trial).toBe(true);
    expect(log().filter((e) => e.name === 'onboarding_completed')).toHaveLength(1);
  });

  it('Enter in the name field goes on to the next step', async () => {
    const { user } = renderAt('/welcome');
    await goTo(user, 'name');
    await user.type(screen.getByRole('textbox', { name: 'First name' }), 'Ruth{Enter}');
    expect(step()).toBe('week');
    expect(draft()?.answers.name).toBe('Ruth');
  });

  it('Forward from Today stays on Today', async () => {
    const { user, router } = renderAt('/welcome');
    await goTo(user, 'where');
    await click(user, 'Skip setup');
    await atToday(router);
    await act(() => router.navigate(1));
    await atToday(router);
    expect(draft()).toBeNull();
  });

  it('a first setup under way is carried on, even after saving a shared proverb', async () => {
    const { user } = renderAt('/welcome');
    await goTo(user, 'where');
    act(() => services.scenarioProgress.save({ scenarioId: 'sc-unfair-criticism', proverbId: 'prov-15-1', selectedOptionId: 'a', viewedOptionIds: ['a'], completed: true, completedOn: '2026-12-01', completedAt: '2026-12-01T09:00:00.000Z', updatedAt: '2026-12-01T09:00:00.000Z', journalPrompted: false }));
    expect(isFirstRun()).toBe(true);
    act(() => services.scenarioProgress.clear());
  });

  it('the setup log never holds an answer', async () => {
    const { user, router } = renderAt('/welcome');
    await click(user, 'Get started');
    await pick(user, /Growing in character/);
    await click(user, /^Next/);
    await click(user, 'Trust in God');
    while (step() !== 'name') await click(user, /^Next/);
    await user.type(screen.getByRole('textbox'), 'Naomi');
    await click(user, 'Skip setup');
    await atToday(router);
    expect(JSON.stringify(log())).not.toMatch(/character|faith|Naomi/);
    const allowed = new Set(['at', 'name', 'version', 'step', 'answered', 'seconds', 'form', 'choice', 'plan']);
    for (const event of log()) for (const key of Object.keys(event)) expect(allowed).toContain(key);
  });

  it('still finishes when nothing can be stored', async () => {
    const { user, router } = renderAt('/welcome');
    await click(user, 'Get started');
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    try {
      await pick(user, /Growing in character/);
      await click(user, /^Next/);
      expect(step()).toBe('where');
      await click(user, 'Skip setup');
      await atToday(router);
      expect(await screen.findByText(/Couldn’t save your choices/)).toBeInTheDocument();
      // Today must not send them straight back.
      expect(isFirstRun()).toBe(false);
      // What was answered is still there for next time.
      expect(draft()).not.toBeNull();
    } finally {
      setItem.mockRestore();
    }
  });
});

describe('Settings › Your level', () => {
  it('shows the current level and lets the learner adjust it', async () => {
    act(() => services.preferences.update({ familiarity: 'new' }));
    const { user } = renderAt('/settings/level');
    const section = document.querySelector<HTMLElement>('[data-settings-page="level"]')!;
    expect(within(section).getByText(/They started from “New to it”/)).toBeInTheDocument();
    const group = within(section).getByRole('group', { name: 'Adjust your level' });
    expect(within(group).getByRole('radio', { name: /Gentle/ })).toBeChecked();

    await user.click(within(group).getByRole('radio', { name: /Stretching/ }));
    expect(prefs()).toMatchObject({ startingDifficulty: 3 });
    expect(prefs().startingDifficultySetAt).not.toBeNull();
    expect(within(group).getByRole('radio', { name: /Stretching/ })).toBeChecked();
    expect(within(section).getByRole('link', { name: /Take the three-question check/ })).toHaveAttribute('href', '/level');
  });

  it('the level check on its own saves its result, and keeping the level changes nothing', async () => {
    const { user, router } = renderAt('/level');
    expect(screen.getByText(/Lessons are on Standard now/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Keep my level' }));
    expect(prefs().startingDifficulty).toBeNull();
    await waitFor(() => expect(router.state.location.pathname).toBe('/settings/level'));

    await act(() => router.navigate('/level'));
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Try three questions/ }));
    // One way out during the check: its own close, back to the offer, where Settings is.
    expect(screen.queryByRole('button', { name: 'Settings' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Level check' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Leave the level check' }));
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Find your level' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: /Try three questions/ }));
    await answerPlacement(user, [true, true, false]);
    await user.click(screen.getByRole('button', { name: /Save this level/ }));
    expect(prefs().startingDifficulty).toBe(2);
    await waitFor(() => expect(router.state.location.pathname).toBe('/settings/level'));
    expect(await screen.findByText('Lessons now start on Standard')).toBeInTheDocument();
  });
});

describe('the optional name', () => {
  const field = () => screen.getByRole('textbox', { name: 'What should we call you?' });

  it('is changed and cleared in Settings, where the menu shows it', async () => {
    services.preferences.update({ name: 'Ruth' });
    const { user, router } = renderAt('/settings');
    expect(await screen.findByRole('link', { name: /Your name.*Ruth/ })).toHaveAttribute('href', '/settings/name');
    await act(() => router.navigate('/settings/name'));
    await user.clear(await screen.findByRole('textbox', { name: 'What should we call you?' }));
    expect(prefs().name).toBeNull();
    await user.type(field(), 'Naomi');
    expect(prefs().name).toBe('Naomi');
  });
});
