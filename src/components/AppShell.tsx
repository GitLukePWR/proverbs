import { BookOpen, Compass, NotebookPen, Route } from 'lucide-react';
import { Link, Outlet, ScrollRestoration, useLocation, useNavigate, useNavigation, type Location } from 'react-router';
import { useCallback, useEffect, useLayoutEffect, useRef, type MouseEvent } from 'react';
import { useJournalEntries, usePreferences } from '../hooks/useStores';
import { useHabit, useHabitSync } from '../hooks/useHabit';
import { useOutfitUnlocks } from '../hooks/useCharacter';
import { useLevelCheckpointSync } from '../hooks/useDifficulty';
import { useReminderScheduler } from '../hooks/useReminders';
import { useAchievementCelebration } from '../hooks/useProgress';
import { useToast } from './Toast';
import { isEntryEmpty } from '../domain/journal';
import { ProfileButton } from './ProfileButton';
import { Wordmark } from './Wordmark';
import { NavigationProgress, useSlowNavigation } from './NavigationProgress';
import { ScreenSkeleton, skeletonFor } from './Skeleton';
import { applyTheme } from '../platform/theme';
import { getPersistenceState, requestPersistence } from '../platform/persistence';
import { isActiveTabTap, isFocusedPractice, isFullPage, litTab, tabCurrent } from '../domain/navigation';
import { useHideOnScroll } from '../hooks/useHideOnScroll';
import { useScreenMotion } from '../hooks/useScreenMotion';
import { useTrialEnd } from '../hooks/useTrialEnd';
import { TRIAL_ENDED_MESSAGE } from '../domain/entitlement';
import { useTypingFocus } from '../hooks/useTypingFocus';
import { historyIndex } from '../platform/history';
import { restoreReturnFocus } from '../platform/returnFocus';
import { scrollToTop } from '../platform/scroll';

let persistenceRequested = false;

/**
 * Once the user has written something worth keeping, ask the browser not to
 * clear Wize's data under storage pressure. Asked at most once per page load.
 */
function useRequestPersistence(hasWritten: boolean) {
  useEffect(() => {
    if (!hasWritten || persistenceRequested) return;
    persistenceRequested = true;
    void getPersistenceState().then((state) => {
      if (state === 'not-persisted') void requestPersistence();
    });
  }, [hasWritten]);
}

const NAV = [
  { to: '/', label: 'Today', icon: BookOpen },
  { to: '/learn', label: 'Learn', icon: Route },
  { to: '/journal', label: 'Journal', icon: NotebookPen },
  { to: '/explore', label: 'Explore', icon: Compass },
] as const;

/** A calm toast when an achievement is newly reached, with a way to see it. */
function useCelebrateAchievements() {
  const toast = useToast();
  const navigate = useNavigate();
  const show = useCallback((message: string, onSee: () => void) => toast(message, { label: 'See it', onClick: onSee }, { icon: 'award' }), [toast]);
  const see = useCallback(() => navigate('/progress?tab=achievements'), [navigate]);
  useAchievementCelebration(show, see);
}

/**
 * A calm toast when practice unlocks an outfit, with a way to see it. Held
 * while a lesson or writing has the screen, and shown when it ends.
 */
function useCelebrateOutfits(quiet: boolean) {
  const toast = useToast();
  const navigate = useNavigate();
  const { level } = useHabit();
  const show = useCallback(
    (message: string) => toast(message, { label: 'See it', onClick: () => navigate('/profile/character') }, { icon: 'award' }),
    [toast, navigate],
  );
  useOutfitUnlocks(level.level, quiet, show);
}

/** Say once that the free trial is over, with nothing lost. */
function useSayTrialEnded() {
  const toast = useToast();
  useTrialEnd(useCallback(() => toast(TRIAL_ENDED_MESSAGE), [toast]));
}

function useHasWritten() {
  return useJournalEntries().some((e) => !isEntryEmpty(e));
}

/**
 * A tap on the tab you are already on (Today on Today, Learn on Learn)
 * glides back to the top instead of reloading the screen, and keeps where
 * you are (a Today step, an Explore section). While another screen is still
 * loading, the same tap stays here instead: that screen is let go. Other
 * taps navigate as usual.
 *
 * With Back or Forward the browser has already moved to the entry that is
 * loading, so staying means returning to the one on screen. Replacing would
 * write this screen over that entry.
 */
function useTabTap(location: Location, loading: boolean) {
  const navigate = useNavigate();
  const shownIndex = useRef<number | null>(null);
  useLayoutEffect(() => {
    shownIndex.current = historyIndex();
  }, [location]);
  return useCallback(
    (to: string) => (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
      if (!isActiveTabTap(location.pathname, to)) return;
      event.preventDefault();
      if (!loading) return scrollToTop();
      const at = historyIndex();
      if (at === shownIndex.current) void navigate(location, { replace: true, state: location.state, preventScrollReset: true });
      else if (at !== null && shownIndex.current !== null) void navigate(shownIndex.current - at);
    },
    [location, loading, navigate],
  );
}

/**
 * The status-bar strip: fixed at the top, the height of the phone's status
 * bar (zero elsewhere), in the page colour, on every layout. Content never
 * shows under the status bar, and a browser that tints its bar from what is
 * pinned at the top always finds the current theme there.
 */
function StatusStrip() {
  return <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[env(safe-area-inset-top)] bg-cream" />;
}

export function AppShell() {
  const location = useLocation();
  const { pathname } = location;
  const fullPage = isFullPage(pathname);
  // A lesson or review under way owns the screen: the phone's tab bar steps aside.
  const focused = isFocusedPractice(pathname, location.search);
  // Writing on a phone (a text field focused, so the keyboard is up): the tab bar steps aside too.
  const typing = useTypingFocus();
  const headerRef = useRef<HTMLElement>(null);
  // Hidden on scroll down; never while keyboard focus is inside it (see the hook).
  const scrolledAway = useHideOnScroll(location.key, headerRef);
  const prefs = usePreferences();
  const hasWritten = useHasWritten();
  const navigation = useNavigation();
  const navigating = navigation.state === 'loading';
  // The tapped tab lights at once, while its screen is still on its way.
  const lit = litTab(pathname, navigation.location?.pathname);
  const onTabClick = useTabTap(location, navigating);
  // A screen still on its way after a moment (slow network, not yet cached): its skeleton stands in.
  const slowTarget = useSlowNavigation();
  const screen = useScreenMotion(location, slowTarget !== null);

  useEffect(() => applyTheme(prefs.theme), [prefs.theme]);
  useRequestPersistence(hasWritten);
  useHabitSync();
  useLevelCheckpointSync();
  useReminderScheduler();
  useCelebrateAchievements();
  useCelebrateOutfits(focused || typing);
  useSayTrialEnded();

  // Back from a full page lands on the control that opened it (the profile button).
  useEffect(() => {
    restoreReturnFocus();
  }, [location.key]);

  // Never hidden while a slow screen loads under it: its progress bar is there.
  const headerHidden = scrolledAway && slowTarget === null;

  if (fullPage) {
    // Profile, Settings, Progress and Premium take the whole page: no header, no tab bar.
    return (
      <div data-reading={prefs.readingSize} className="app-frame min-h-dvh bg-cream">
        <StatusStrip />
        <ScrollRestoration />
        <main id="main" aria-busy={navigating || undefined} className="pb-[env(safe-area-inset-bottom)]">
          <div {...screen}>
            {slowTarget !== null ? (
              <div className="mx-auto max-w-2xl px-5 pt-10">
                <ScreenSkeleton variant={skeletonFor(slowTarget)} />
              </div>
            ) : (
              <Outlet />
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div data-reading={prefs.readingSize} className="app-frame min-h-dvh bg-cream">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-cream"
      >
        Skip to content
      </a>

      {/*
        From md up the header holds the only navigation, so it is sticky. Below
        md the tab bar navigates, so on a short window (the query is in rem:
        very large text, or a phone on its side) the header scrolls away
        instead of covering a third of the screen.

        Where it is sticky it slides out of view while you scroll down and
        back on any scroll up (useHideOnScroll), by transform only, so the
        page never shifts. It stays while keyboard focus is inside it. On a
        phone with a notch (the home-screen app) a strip the height of the
        status bar stays in the page colour, so content never shows under it.
      */}
      <StatusStrip />
      {/*
        The header's rule: it is there wherever you browse (it carries the
        brand, the profile ring and, from md up, the only navigation). During
        focused practice (a lesson or a review under way) it steps aside with
        the tab bar, so the exercise has the whole screen; the activity's own
        close control leads back out.
      */}
      {!focused && (
        <header
          ref={headerRef}
          data-app-header
          data-hidden={headerHidden}
          className="app-header relative top-0 z-30 border-b md:sticky [@media(min-height:30rem)]:sticky border-line/70 bg-cream pt-[env(safe-area-inset-top)]"
        >
          <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-4 px-5 md:px-8">
            <Wordmark />

            <nav aria-label="Primary" className="hidden md:block">
              <ul className="flex items-center gap-1">
                {NAV.map(({ to, label }) => (
                  <li key={to}>
                    <Link
                      to={to}
                      aria-current={tabCurrent(pathname, to)}
                      onClick={onTabClick(to)}
                      className={`inline-flex min-h-11 items-center rounded-full px-4 py-2 text-body-sm font-medium transition-colors ${
                        lit === to ? 'bg-sage-wash text-forest' : 'text-muted hover:text-forest'
                      }`}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="ml-auto flex items-center gap-1 md:ml-0">
              <ProfileButton />
            </div>
          </div>
          <NavigationProgress visible={slowTarget !== null} />
        </header>
      )}

      {/* New screens open at the top; Back/Forward restores where you were. */}
      <ScrollRestoration />

      <main id="main" aria-busy={navigating || undefined} className={`mx-auto max-w-6xl px-5 md:px-8 md:pb-20 ${focused ? 'pb-[calc(3rem+var(--action-bar-height,0px))] pt-[calc(1.25rem+env(safe-area-inset-top))] md:pt-10' : 'pb-32 pt-6 md:pt-10'}`}>
        <div {...screen}>{slowTarget !== null ? <ScreenSkeleton variant={skeletonFor(slowTarget)} /> : <Outlet />}</div>
      </main>

      {/*
        During focused practice it slides away (and leaves the tab order); the
        lesson's own close control leads out. While you type it slides away
        too, so it never rides on top of the keyboard or covers your words;
        it returns when the keyboard closes (the field loses focus).
      */}
      <nav
        aria-label="Primary"
        data-hidden={focused || typing}
        inert={focused || typing}
        className="tab-bar fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="mx-auto grid max-w-md grid-cols-4">
          {NAV.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                aria-current={tabCurrent(pathname, to)}
                onClick={onTabClick(to)}
                className={`flex flex-col items-center gap-1 px-0.5 py-2.5 text-center text-micro font-medium leading-tight tracking-wide transition-colors ${
                  lit === to ? 'text-forest' : 'text-faint hover:text-muted'
                }`}
              >
                <span
                  className={`flex h-7 w-full max-w-12 items-center justify-center rounded-full transition-colors ${lit === to ? 'bg-sage-wash' : ''}`}
                >
                  <Icon size={20} strokeWidth={lit === to ? 2 : 1.6} aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
