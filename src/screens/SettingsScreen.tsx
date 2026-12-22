import { ArrowRight, Bell, BookOpen, Compass, Gauge, Gem, HardDrive, Info, Monitor, Moon, ShieldCheck, Sun, Trash2, UserRound, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { services, storageRecoveredFromError } from '../app/services';
import { STUDY_COUNT } from '../content/library';
import { listTranslations } from '../content/translations';
import { FullPage } from '../components/FullPage';
import { MenuRow } from '../components/MenuRow';
import { NameField } from '../components/NameField';
import { PageHeader } from '../components/PageHeader';
import { Select } from '../components/Select';
import { NOT_STORED_MESSAGE, StorageWarning } from '../components/StorageWarning';
import { useToast } from '../components/Toast';
import type { ReadingSize, ThemePreference, Translation, TranslationId } from '../domain/types';
import { SetupLogCard } from '../components/SetupLogCard';
import { DataSettings } from '../components/DataSettings';
import { ReminderSettings } from '../components/ReminderSettings';
import { PremiumSettings } from '../components/premium/PremiumSettings';
import { ChoiceCards, DailyGoalPicker, DailyTimePicker, FocusTopicPicker } from '../components/PracticeChoices';
import { DIFFICULTY_LABELS, FAMILIARITY_LABELS } from '../domain/difficulty';
import { PLAN_LABELS } from '../domain/entitlement';
import { DIFFICULTIES } from '../domain/exercises';
import { DAILY_GOAL_LABELS, DAILY_GOAL_XP, PRACTICE_DAYS_PER_FREEZE } from '../domain/habit';
import { formatFullDate } from '../domain/dates';
import { GOING_BACK } from '../domain/navigation';
import { formatReminderTime } from '../domain/reminders';
import { DAILY_GOAL_ID, FOCUS_AREAS_ID, isSettingsPage, settingsPathFor, type SettingsPage } from '../domain/settings';
import { useAdaptiveLevel } from '../hooks/useDifficulty';
import { openedDirectly, VIA_FALLBACK } from '../hooks/useGoBack';
import { usePremium } from '../hooks/usePremium';
import { useReminderControls } from '../hooks/useReminders';
import { usePreferences, useScenarioProgress } from '../hooks/useStores';
import { scrollToElement } from '../platform/scroll';
import { PROFILE_SETTINGS_ID } from '../components/ProfileButton';
import { playSound, soundSupported } from '../platform/sound';

const PAGES: Record<SettingsPage, { title: string; icon: typeof Sun; content: ComponentType }> = {
  name: { title: 'Your name', icon: UserRound, content: NamePage },
  appearance: { title: 'Appearance & reading', icon: BookOpen, content: AppearancePage },
  practice: { title: 'Your daily practice', icon: Compass, content: PracticePage },
  reminders: { title: 'Reminders', icon: Bell, content: RemindersPage },
  level: { title: 'Your level', icon: Gauge, content: LevelPage },
  premium: { title: 'Premium', icon: Gem, content: PremiumPage },
  data: { title: 'Your data', icon: HardDrive, content: DataPage },
  privacy: { title: 'Privacy', icon: ShieldCheck, content: PrivacyPage },
  about: { title: 'About Wize', icon: Info, content: AboutPage },
};

/** The menu's cards: your name, how Wize looks and practises, then what you have here, then what to read. */
const GROUPS: readonly (readonly SettingsPage[])[] = [
  ['name', 'appearance', 'practice', 'reminders', 'level'],
  ['premium', 'data'],
  ['privacy', 'about'],
];

/** The row a page opened from, where focus lands on Back. */
const rowId = (page: SettingsPage) => `settings-${page}`;

const THEME_LABELS: Record<ThemePreference, string> = { system: 'Automatic', light: 'Light', dark: 'Dark' };
const SIZE_LABELS: Record<ReadingSize, string> = { standard: 'Standard', large: 'Large' };

/**
 * Settings, a menu of short pages, each row saying how things stand now.
 *
 * A link to one setting (`/settings#reminders`: Profile, the paywall, the
 * reminder offer, an old bookmark) opens its page with this menu behind it,
 * so Back leads to the menu and then to wherever the link was.
 */
export function SettingsScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const linked = settingsPathFor(location.hash);
  const [target, setTarget] = useState<string | null>(null);
  if (linked !== null && linked !== target) setTarget(linked);

  // Once only: the old address can still be on screen for a render after it has been left,
  // and opening the page again would put a second menu in history. Leaving unmounts this.
  const opening = useRef(false);
  useEffect(() => {
    if (target === null || opening.current) return;
    opening.current = true;
    const goingBack = (location.state as { goingBack?: boolean } | null)?.goingBack === true;
    void (async () => {
      // This entry becomes the plain menu first, so Back shows it rather than opening the page again.
      await navigate('/settings', { replace: true, state: openedDirectly(location) ? VIA_FALLBACK : null });
      await navigate(target, { state: goingBack ? GOING_BACK : null });
    })();
  }, [target, location, navigate]);

  // Nothing to see for the moment it takes: the page slides in over the plain background.
  return target === null ? <SettingsMenu /> : <div className="min-h-dvh" />;
}

function SettingsMenu() {
  const now = useSettingsNow();
  return (
    <FullPage fallback="/profile" returnFocus={PROFILE_SETTINGS_ID}>
      <PageHeader title="Settings & privacy" />
      <SettingsStorageWarning />
      <nav aria-label="Settings" className="space-y-stack">
        {GROUPS.map((group) => (
          <div key={group[0]} className="card divide-y divide-line overflow-hidden">
            {group.map((page) => {
              const { title, icon: Icon } = PAGES[page];
              return <MenuRow key={page} id={rowId(page)} to={`/settings/${page}`} icon={<Icon size={20} aria-hidden />} title={title} detail={now[page]} />;
            })}
          </div>
        ))}
      </nav>
    </FullPage>
  );
}

/** One line on each menu row: how it is set now or, for a page to read, what it says. */
function useSettingsNow(): Record<SettingsPage, string> {
  const prefs = usePreferences();
  const level = useAdaptiveLevel();
  const reminder = useReminderControls();
  const { premium, demo, entitlement } = usePremium();
  const plan = entitlement.trial && entitlement.expiresAt ? `Free trial until ${formatFullDate(new Date(entitlement.expiresAt))}` : entitlement.plan ? `${PLAN_LABELS[entitlement.plan]} plan` : 'Premium is on';
  return {
    name: prefs.name ?? 'Not set',
    appearance: `${THEME_LABELS[prefs.theme]}, ${SIZE_LABELS[prefs.readingSize].toLowerCase()} text`,
    practice: `${DAILY_GOAL_LABELS[prefs.dailyGoal].label} goal, ${DAILY_GOAL_XP[prefs.dailyGoal]} XP a day`,
    reminders: reminder.active
      ? `Every day at ${formatReminderTime(reminder.reminders.time)}`
      : reminder.reminders.enabled
        ? 'On, but not allowed by this browser yet'
        : 'Daily notification off',
    level: `${DIFFICULTY_LABELS[level].label} lessons`,
    premium: premium ? `${plan}${demo && !entitlement.trial ? ', a demo on this device' : ''}` : 'Free plan',
    data: 'Backup, restore and delete',
    privacy: 'What stays on this device',
    about: 'The studies and the Bible text',
  };
}

/** One page of Settings, at `/settings/<page>`. An address that names no page opens the menu. */
export function SettingsPageScreen() {
  const { page } = useParams();
  const { hash } = useLocation();

  // "Change daily goal" and "Change focus areas" on Profile land on them. Here rather than in the page's
  // content, so it runs after FullPage has put focus on the heading.
  useEffect(() => {
    for (const id of [DAILY_GOAL_ID, FOCUS_AREAS_ID]) if (hash === `#${id}`) scrollToElement(id, { focus: true });
  }, [hash, page]);

  if (!isSettingsPage(page)) return <Navigate to="/settings" replace />;
  const { title, content: Content } = PAGES[page];
  return (
    <FullPage key={page} fallback="/settings" returnFocus={rowId(page)}>
      <PageHeader eyebrow="Settings" title={title} />
      {/* On every page that keeps something: a link can open one without passing the menu. */}
      {page !== 'privacy' && page !== 'about' && <SettingsStorageWarning />}
      <div className="space-y-stack" data-settings-page={page}>
        <Content />
      </div>
    </FullPage>
  );
}

function Card({ children }: { children: ReactNode }) {
  return <section className="card space-y-4 p-card text-body-sm leading-relaxed text-muted">{children}</section>;
}

function SettingsStorageWarning() {
  if (services.storageIsPersistent && !storageRecoveredFromError) return null;
  return (
    <StorageWarning alert className="mb-6">
      {!services.storageIsPersistent
        ? NOT_STORED_MESSAGE
        : 'Some saved data couldn’t be read and was set aside so the app could keep working. A copy was kept in browser storage.'}
    </StorageWarning>
  );
}

function useUpdatePreferences() {
  const toast = useToast();
  return (patch: Parameters<typeof services.preferences.update>[0]) => {
    try {
      services.preferences.update(patch);
    } catch {
      toast('Could not save preference');
    }
  };
}

function AppearancePage() {
  const prefs = usePreferences();
  const updatePrefs = useUpdatePreferences();
  return (
    <Card>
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
              {/* The three fit on one line on a phone without their icons. */}
              <Icon size={16} className="hidden sm:block" aria-hidden /> {label}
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
              {SIZE_LABELS[size]}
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
      <TranslationSetting translations={listTranslations()} value={prefs.translationId} onChange={(translationId) => updatePrefs({ translationId })} />
    </Card>
  );
}

/** The Bible translation: a plain line while there is only one, a menu once there is a choice. */
export function TranslationSetting({ translations, value, onChange }: { translations: readonly Translation[]; value: TranslationId; onChange: (next: TranslationId) => void }) {
  const names = translations.map((t) => ({ id: t.id, name: `${t.name} (${t.abbreviation})` }));
  if (names.length < 2) {
    return (
      <div data-translation>
        <p className="mb-1 font-medium text-ink">Bible translation</p>
        <p className="text-ui text-ink">{names[0]?.name}</p>
        <p className="mt-2 text-caption">A faithful modern translation in the public domain. More translations may be added where licensing allows.</p>
      </div>
    );
  }
  return (
    <label className="block" data-translation>
      <span className="mb-2 block font-medium text-ink">Bible translation</span>
      <Select value={value} onChange={(e) => onChange(e.target.value as TranslationId)}>
        {names.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </Select>
    </label>
  );
}

function NamePage() {
  const { name } = usePreferences();
  const updatePrefs = useUpdatePreferences();
  return (
    <Card>
      <NameField value={name} onChange={(next) => updatePrefs({ name: next })} />
      <p className="text-caption">Wize uses it to greet you on Today and as the title of your profile. A backup you download includes it.</p>
    </Card>
  );
}

function PracticePage() {
  const prefs = usePreferences();
  const updatePrefs = useUpdatePreferences();
  return (
    <>
      <Card>
        <FocusTopicPicker id={FOCUS_AREAS_ID} value={prefs.focusTopics} onChange={(focusTopics) => updatePrefs({ focusTopics })} legend="Focus areas" />
        <p className="text-caption">
          Two days in three, your proverb comes from these areas; the third keeps the whole book in view. Changes apply straight away,
          including to today’s proverb, unless you’ve already reflected on it.
        </p>
      </Card>
      <Card>
        <DailyTimePicker value={prefs.dailyTime} onChange={(dailyTime) => updatePrefs({ dailyTime })} legend="Daily time" />
      </Card>
      <Card>
        <DailyGoalPicker id={DAILY_GOAL_ID} value={prefs.dailyGoal} onChange={(dailyGoal) => updatePrefs({ dailyGoal })} legend="Daily goal" />
        <p className="text-caption">
          The ring around your profile picture fills as you practise. Any practice keeps your streak going, goal or not. Every {PRACTICE_DAYS_PER_FREEZE} days of
          practice earn a streak freeze, which covers a missed day for you automatically.
        </p>
        <p>
          <Link to="/progress" className="inline-flex min-h-11 items-center font-medium text-forest underline decoration-1 underline-offset-4">
            See your progress and achievements
          </Link>
        </p>
      </Card>
      <Card>
        <p>Rather be asked? Go through the setup questions again, with what you have now already filled in. Nothing you’ve written or practised changes.</p>
        <Link to="/welcome" className="btn-quiet">
          Run setup again <ArrowRight size={16} aria-hidden />
        </Link>
      </Card>
    </>
  );
}

function RemindersPage() {
  return (
    <Card>
      <ReminderSettings />
    </Card>
  );
}

function LevelPage() {
  const prefs = usePreferences();
  const updatePrefs = useUpdatePreferences();
  const level = useAdaptiveLevel();
  return (
    <Card>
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
    </Card>
  );
}

function PremiumPage() {
  return (
    <Card>
      <PremiumSettings />
    </Card>
  );
}

function DataPage() {
  return (
    <>
      <Card>
        <DataSettings />
      </Card>
      <WisdomProgress />
    </>
  );
}

function WisdomProgress() {
  const toast = useToast();
  const [confirmReset, setConfirmReset] = useState(false);
  const explored = Object.keys(useScenarioProgress()).length;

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
    <Card>
      <h2 className="font-serif text-title text-forest">Wisdom in Action</h2>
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
    </Card>
  );
}

function PrivacyPage() {
  return (
    <>
      <Card>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Your reflections never leave this device. Wize has no server, no account and no analytics.</li>
          <li>Sharing a proverb only ever shares the Scripture (and, if you choose, the explanation) — never your journal.</li>
          <li>Anyone with access to this browser profile could open Wize and read your journal.</li>
        </ul>
      </Card>
      <SetupLogCard />
    </>
  );
}

function AboutPage() {
  return (
    <Card>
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
    </Card>
  );
}
