import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { services } from '../app/services';
import { BackLink } from '../components/BackLink';
import { Onboarding, type OnboardingChoices } from '../components/onboarding/Onboarding';
import { PlacementCheck } from '../components/onboarding/PlacementCheck';
import { PageHeader } from '../components/PageHeader';
import { useToast } from '../components/Toast';
import { DIFFICULTY_LABELS } from '../domain/difficulty';
import { GOING_BACK } from '../domain/navigation';
import type { Difficulty } from '../domain/exercises';
import { useAdaptiveLevel } from '../hooks/useDifficulty';
import { usePreferences } from '../hooks/useStores';

/**
 * Onboarding (/welcome), opened from the welcome on Today. Finishing,
 * skipping or closing saves what was chosen, closes the welcome for good
 * and returns to Today, with focus on the day's heading.
 */
export function WelcomeScreen() {
  const prefs = usePreferences();
  const navigate = useNavigate();
  const toast = useToast();

  const finish = ({ startingDifficulty, ...choices }: OnboardingChoices) => {
    const now = new Date().toISOString();
    try {
      services.preferences.update({
        ...choices,
        welcomeDismissed: true,
        // A placement result is a fresh start: answers from before it no longer move the level.
        ...(startingDifficulty !== null
          ? { startingDifficulty, startingDifficultySetAt: now, levelCheckpoint: null }
          : // A new answer to "How well do you know Proverbs?" without the check starts again
            // from that answer, rather than from an older placement or level.
            choices.familiarity !== prefs.familiarity
            ? { startingDifficulty: null, startingDifficultySetAt: now, levelCheckpoint: null }
            : {}),
      });
    } catch {
      toast('Couldn’t save your choices — browser storage is unavailable. You can set them in Settings.');
    }
    navigate('/', { replace: true, state: { fromWelcome: true } });
  };

  return (
    <Onboarding
      initial={{ goal: prefs.goal, familiarity: prefs.familiarity, focusTopics: prefs.focusTopics, dailyTime: prefs.dailyTime, dailyGoal: prefs.dailyGoal }}
      onFinish={finish}
    />
  );
}

/**
 * The placement check on its own (/level), from Settings › Your level. The
 * result becomes the new starting level; skipping changes nothing.
 */
export function LevelCheckScreen() {
  const prefs = usePreferences();
  const navigate = useNavigate();
  const toast = useToast();
  const current = useAdaptiveLevel();
  const location = useLocation();
  const [checking, setChecking] = useState(false);
  // Back to Settings › Your level: the Settings already in history (so its own Back
  // still leads where it did), or, opened directly, Settings in this one's place.
  const back = () => (location.key !== 'default' ? navigate(-1) : navigate('/settings#level', { replace: true, state: GOING_BACK }));

  const done = (level: Difficulty) => {
    try {
      services.preferences.update({ startingDifficulty: level, startingDifficultySetAt: new Date().toISOString(), levelCheckpoint: null });
      toast(`Lessons now start on ${DIFFICULTY_LABELS[level].label}`);
    } catch {
      toast('Couldn’t save your level — browser storage is unavailable.');
    }
    back();
  };

  return (
    <div className="mx-auto max-w-xl">
      {/* While the questions are on screen, the player's own close is the one way out, back to here. */}
      {checking ? (
        <h1 className="sr-only">Level check</h1>
      ) : (
        <>
          <BackLink fallback="/settings#level" label="Settings" />
          <PageHeader eyebrow="Your level" title="Level check" />
        </>
      )}
      <PlacementCheck
        eyebrow="About a minute"
        fallback={current}
        familiarity={prefs.familiarity}
        onSkip={back}
        skipLabel="Keep my level"
        skipNote={`Lessons are on ${DIFFICULTY_LABELS[current].label} now. Keep it, and they carry on adjusting as you go.`}
        onDone={done}
        finishLabel="Save this level"
        onCheckingChange={setChecking}
      />
    </div>
  );
}
