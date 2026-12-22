import { ArrowRight, Bell, BookOpen, Compass, Gauge, Gem, HardDrive, Info, Monitor, Moon, Sun, ShieldCheck, Signpost, Trash2, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { services, storageRecoveredFromError } from '../app/services';
import { STUDY_COUNT } from '../content/library';
import { listTranslations } from '../content/translations';
import { FullPage } from '../components/FullPage';
import { PageHeader } from '../components/PageHeader';
import { Select } from '../components/Select';
import { NOT_STORED_MESSAGE, StorageWarning } from '../components/StorageWarning';
import { useToast } from '../components/Toast';
import type { ReadingSize, ThemePreference, TranslationId } from '../domain/types';
import { DataSettings } from '../components/DataSettings';
import { ReminderSettings } from '../components/ReminderSettings';
import { PremiumSettings } from '../components/premium/PremiumSettings';
import { ChoiceCards, DailyGoalPicker, DailyTimePicker, FocusTopicPicker } from '../components/PracticeChoices';
import { DIFFICULTY_LABELS, FAMILIARITY_LABELS } from '../domain/difficulty';
import { DIFFICULTIES } from '../domain/exercises';
import { useAdaptiveLevel } from '../hooks/useDifficulty';
import { PRACTICE_DAYS_PER_FREEZE } from '../domain/habit';
import { scrollToElement } from '../platform/scroll';
import { usePreferences, useScenarioProgress } from '../hooks/useStores';
import { PROFILE_SETTINGS_ID } from '../components/ProfileButton';
import { playSound, soundSupported } from '../platform/sound';

function Section({ title, icon, children, id }: { title: string; icon: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="card scroll-mt-24 p-card">
      <h2 className="flex items-center gap-2 font-serif text-title text-forest">
        <span className="text-sage-deep">{icon}</span>
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-body-sm leading-relaxed text-muted">{children}</div>
    </section>
  );
}

export function SettingsScreen() {
  const prefs = usePreferences();
  const toast = useToast();
  const [confirmReset, setConfirmReset] = useState(false);
  const explored = Object.keys(useScenarioProgress()).length;
  const translations = listTranslations();
  const level = useAdaptiveLevel();
  const { hash } = useLocation();

  // "Change daily goal" on Profile lands on the goal.
  useEffect(() => {
    if (hash === '#daily-goal') scrollToElement('daily-goal', { focus: true });
    // "Change focus areas" on Profile lands on them.
    if (hash === '#focus-areas') scrollToElement('focus-areas', { focus: true });
    // "Change the time in Settings" from the reminder offer lands on Reminders.
    if (hash === '#reminders') scrollToElement('reminders');
    // "Manage in Settings" from the paywall lands on Premium.
    if (hash === '#premium') scrollToElement('premium');
    // Back from the level check lands on the level.
    if (hash === '#level') scrollToElement('level');
    if (hash === '#appearance') scrollToElement('appearance');
  }, [hash]);

  const updatePrefs = (patch: Parameters<typeof services.preferences.update>[0]) => {
    try {
      services.preferences.update(patch);
    } catch {
      toast('Could not save preference');
    }
  };

  const resetScenarios = () => {
    try {
      services.scenarioProgress.clear();
      setConfirmReset(false);
      toast('Wisdom in Action progress cleared');
    } catch {
      toast('Could not clear — browser storage is unavailable');
    }
  };

  return (
    // A full page. Back returns to wherever Settings was opened from (Profile,
    // the paywall, a reminder offer); opened directly, it goes to Profile.
    <FullPage fallback="/profile" returnFocus={PROFILE_SETTINGS_ID}>
      <PageHeader eyebrow="Settings" title="Settings & privacy" />

      {(storageRecoveredFromError || !services.storageIsPersistent) && (
        <StorageWarning alert className="mb-6">
          {!services.storageIsPersistent
            ? NOT_STORED_MESSAGE
            : 'Some saved data couldn’t be read and was set aside so the app could keep working. A copy was kept in browser storage.'}
        </StorageWarning>
      )}

      {/*
        Ordered by how often people come here for each thing: how Wize looks
        and reads first (a quick change, often made on day one), then the
        daily practice, reminders and level, then plan, data and the rest.
      */}
      <div className="space-y-stack">
        <Section title="Appearance & reading" icon={<BookOpen size={20} aria-hidden />} id="appearance">
          <fieldset>
            <legend className="mb-2 text-body-sm font-medium text-ink">Appearance</legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['system', 'Automatic', Monitor],
                  ['light', 'Light', Sun],
                  ['dark', 'Dark', Moon],
                ] as [ThemePreference, string, typeof Sun][]
              ).map(([value, label, Icon]) => (
                <button key={value} type="button" className="chip gap-1.5" aria-pressed={prefs.theme === value} onClick={() => updatePrefs({ theme: value })}>
                  <Icon size={16} aria-hidden /> {label}
                </button>
              ))}
            </div>
            <span className="mt-2 block text-caption">Automatic matches your device’s light or dark setting.</span>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-body-sm font-medium text-ink">Text size</legend>
            <div className="flex flex-wrap gap-2">
              {(['standard', 'large'] as ReadingSize[]).map((size) => (
                <button key={size} type="button" className="chip" aria-pressed={prefs.readingSize === size} onClick={() => updatePrefs({ readingSize: size })}>
                  {size === 'standard' ? 'Standard' : 'Large'}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-body-sm font-medium text-ink">Lesson sounds</legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  [false, 'Off', VolumeX],
                  [true, 'On', Volume2],
                ] as [boolean, string, typeof Sun][]
              ).map(([value, label, Icon]) => (
                <button
                  key={label}
                  type="button"
                  className="chip gap-1.5"
                  aria-pressed={prefs.sounds === value}
                  onClick={() => {
                    updatePrefs({ sounds: value });
                    // A soft sample, so you know what you turned on.
                    if (value && !prefs.sounds) playSound('correct');
                  }}
                >
                  <Icon size={16} aria-hidden /> {label}
                </button>
              ))}
            </div>
            <span className="mt-2 block text-caption">
              {soundSupported()
                ? 'Soft tones when you check an answer and when you finish a lesson. Off unless you turn them on.'
                : 'This browser can’t play Wize’s sounds, so lessons stay silent.'}
            </span>
          </fieldset>
          <label className="block">
            <span className="mb-2 block text-body-sm font-medium text-ink">Bible translation</span>
            <Select
              value={prefs.translationId}
              onChange={(e) => updatePrefs({ translationId: e.target.value as TranslationId })}
              disabled={translations.length < 2}
            >
              {translations.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.abbreviation})
                </option>
              ))}
            </Select>
            <span className="mt-2 block text-caption">
              Wize uses the World English Bible, a faithful modern translation in the public domain. More translations may be added where licensing allows.
            </span>
          </label>
        </Section>

        <Section title="Your daily practice" icon={<Compass size={20} aria-hidden />}>
          <FocusTopicPicker id="focus-areas" value={prefs.focusTopics} onChange={(focusTopics) => updatePrefs({ focusTopics })} legend="Focus areas" />
          <p className="text-caption">
            Two days in three, your proverb comes from these areas; the third keeps the whole book in view. Changes apply straight away,
            including to today’s proverb, unless you’ve already reflected on it.
          </p>
          <DailyTimePicker value={prefs.dailyTime} onChange={(dailyTime) => updatePrefs({ dailyTime })} legend="Daily time" />
          <DailyGoalPicker id="daily-goal" value={prefs.dailyGoal} onChange={(dailyGoal) => updatePrefs({ dailyGoal })} legend="Daily goal" />
          <p className="text-caption">
            The ring around your profile, at the top of the page, fills as you practise. Any practice keeps your streak going, goal or not. Every {PRACTICE_DAYS_PER_FREEZE} days of
            practice earn a streak freeze, which covers a missed day for you automatically.
          </p>
          <p className="text-body-sm">
            <Link to="/progress" className="inline-flex min-h-11 items-center font-medium text-forest underline decoration-1 underline-offset-4">
              See your progress and achievements
            </Link>
          </p>
        </Section>

        <Section title="Reminders" icon={<Bell size={20} aria-hidden />} id="reminders">
          <ReminderSettings />
        </Section>

        <Section title="Your level" icon={<Gauge size={20} aria-hidden />} id="level">
          <p>
            Lessons are on <strong className="font-semibold text-ink">{DIFFICULTY_LABELS[level].label}</strong> now.{' '}
            {prefs.startingDifficulty !== null
              ? 'They started from your level check or choice, and adjust as you go.'
              : prefs.familiarity !== null
                ? `They started from “${FAMILIARITY_LABELS[prefs.familiarity].label}”, and adjust as you go.`
                : 'They adjust as you go.'}
          </p>
          <ChoiceCards
            legend="Adjust your level"
            value={level}
            columns={3}
            onChange={(d) => updatePrefs({ startingDifficulty: d, startingDifficultySetAt: new Date().toISOString(), levelCheckpoint: null })}
            options={DIFFICULTIES.map((d) => ({ value: d, ...DIFFICULTY_LABELS[d] }))}
          />
          <p className="text-caption">
            A run of strong answers moves lessons up a level; a run of tricky ones eases them back. Choosing a level starts again from there. A lesson
            you’ve already started keeps its level.
          </p>
          <Link to="/level" className="btn-quiet">
            Take the three-question check <ArrowRight size={16} aria-hidden />
          </Link>
        </Section>

        <Section title="Premium" icon={<Gem size={20} aria-hidden />} id="premium">
          <PremiumSettings />
        </Section>





        <Section title="Your data" icon={<HardDrive size={20} aria-hidden />}>
          <DataSettings />
        </Section>

        <Section title="Wisdom in Action" icon={<Signpost size={20} aria-hidden />}>
          <p>
            You’ve explored <strong className="font-semibold text-ink">{explored}</strong> {explored === 1 ? 'scenario' : 'scenarios'}. Your choices are{' '}
            {services.storageIsPersistent ? 'saved on this device alongside your journal, but separately from it' : 'kept separately from your journal while this tab is open'},
            so clearing them never touches your reflections.
          </p>
          {confirmReset ? (
            <div role="alertdialog" aria-labelledby="reset-wia" className="space-y-3">
              <p id="reset-wia" className="text-ink">
                Clear your choices for every scenario? Your journal entries will not be affected.
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-quiet" onClick={() => setConfirmReset(false)} autoFocus>
                  Cancel
                </button>
                <button type="button" className="btn-danger" onClick={resetScenarios}>
                  Clear progress
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-2 text-body-sm text-clay hover:underline disabled:opacity-50 disabled:no-underline"
              onClick={() => setConfirmReset(true)}
              disabled={explored === 0}
            >
              <Trash2 size={16} aria-hidden /> Clear Wisdom in Action progress
            </button>
          )}
        </Section>

        <Section title="Privacy" icon={<ShieldCheck size={20} aria-hidden />}>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Your reflections never leave this device. Wize has no server, no account and no analytics.</li>
            <li>Sharing a proverb only ever shares the Scripture (and, if you choose, the explanation) — never your journal.</li>
            <li>Anyone with access to this browser profile could open Wize and read your journal.</li>
          </ul>
        </Section>

        <Section title="About Wize" icon={<Info size={20} aria-hidden />}>
          <p>
            Wize currently includes {STUDY_COUNT} guided studies, chosen from across the Book of Proverbs, alongside the full text of all 31 chapters. More studies
            will be added over time.
          </p>
          <p>
            Scripture quotations are from the World English Bible (WEB), which is in the public domain. The “In Today’s Words” explanations, practices and questions
            are original Wize writing — interpretation offered to help you reflect, not Scripture itself.
          </p>
          <p>
            In the WEB, “Yahweh” is the personal name of God in the Hebrew Scriptures, which many translations render as “the LORD”.
          </p>
        </Section>
      </div>
    </FullPage>
  );
}
