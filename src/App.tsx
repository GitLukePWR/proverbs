import { Navigate, RouterProvider, createHashRouter, useLocation } from 'react-router';
import { AppShell } from './components/AppShell';
import { Splash } from './components/Skeleton';
import { ToastProvider } from './components/Toast';
import { UpdateNotice } from './components/UpdateNotice';
import { warmUp, withRetry } from './platform/chunkLoad';
import { startAt, trackBrowserTransitions } from './platform/history';
import { NotFoundScreen } from './screens/NotFoundScreen';
import { RouteErrorScreen } from './screens/RouteErrorScreen';
import { TodayScreen } from './screens/TodayScreen';
import { isFirstRun } from './app/firstRun';
import { useState } from 'react';

/*
 * Today is in the main bundle so the daily proverb appears without waiting.
 * Every other screen is a separate file, fetched when first opened. The router
 * finishes loading a screen before it navigates, so the current screen stays
 * in place meanwhile (with a thin progress bar if it takes a moment).
 * `warmUpScreens` fetches them all in the background after the first load, so
 * they open instantly and the service worker caches them for offline use.
 */
const loaders = {
  journal: () => import('./screens/JournalScreen').then((m) => ({ Component: m.JournalScreen })),
  journalEntry: () => import('./screens/JournalEntryScreen').then((m) => ({ Component: m.JournalEntryScreen })),
  explore: () => import('./screens/ExploreScreen').then((m) => ({ Component: m.ExploreScreen })),
  chapter: () => import('./screens/ChapterScreen').then((m) => ({ Component: m.ChapterScreen })),
  proverb: () => import('./screens/ProverbScreen').then((m) => ({ Component: m.ProverbScreen })),
  wisdom: () => import('./screens/WisdomScreen').then((m) => ({ Component: m.WisdomScreen })),
  journey: () => import('./screens/JourneyScreen').then((m) => ({ Component: m.JourneyScreen })),
  learn: () => import('./screens/LearnScreen').then((m) => ({ Component: m.LearnScreen })),
  review: () => import('./screens/ReviewScreen').then((m) => ({ Component: m.ReviewScreen })),
  progress: () => import('./screens/ProgressScreen').then((m) => ({ Component: m.ProgressScreen })),
  profile: () => import('./screens/ProfileScreen').then((m) => ({ Component: m.ProfileScreen })),
  character: () => import('./screens/CharacterScreen').then((m) => ({ Component: m.CharacterScreen })),
  settings: () => import('./screens/SettingsScreen').then((m) => ({ Component: m.SettingsScreen })),
  settingsPage: () => import('./screens/SettingsScreen').then((m) => ({ Component: m.SettingsPageScreen })),
  premium: () => import('./screens/PremiumScreen').then((m) => ({ Component: m.PremiumScreen })),
  welcome: () => import('./screens/WelcomeScreen').then((m) => ({ Component: m.WelcomeScreen })),
  level: () => import('./screens/WelcomeScreen').then((m) => ({ Component: m.LevelCheckScreen })),
};

const screens = Object.fromEntries(
  Object.entries(loaders).map(([name, load]) => [name, withRetry(load)]),
) as typeof loaders;

/** Called once from `main.tsx`, next to the service worker registration. */
export function warmUpScreens(): void {
  warmUp(Object.values(loaders));
}

// Before the router, which starts listening for Back and Forward as it is created.
trackBrowserTransitions();

// A new visitor starts with setup. Decided before the router starts, so Today never shows first.
if (isFirstRun()) startAt('/welcome');

/**
 * Today, or setup for a new visitor who came in another way (a shared
 * proverb) and is only now opening it. An address with a step of the day in
 * it is a day already under way, so it always opens Today.
 */
function Home() {
  const { search } = useLocation();
  const [firstRun] = useState(() => search === '' && isFirstRun());
  return firstRun ? <Navigate to="/welcome" replace /> : <TodayScreen />;
}

/**
 * Hash-based routing (`/#/journal`) works on GitHub Pages without server
 * rewrites and inside a Capacitor WebView without configuration. A data
 * router is used so scroll position is restored on Back/Forward.
 * Journal text never appears in a URL.
 */
const router = createHashRouter([
  {
    element: <AppShell />,
    // Last resort for errors in the shell itself; screen errors are handled below.
    errorElement: <RouteErrorScreen standalone />,
    // The branded splash, shown only while a directly opened screen (e.g. a
    // bookmarked /#/settings) loads for the first time; normally a few
    // milliseconds, so it fades in only if it lasts (see Splash).
    hydrateFallbackElement: <Splash />,
    children: [
      {
        // Errors render inside the shell, so navigation stays usable.
        errorElement: <RouteErrorScreen />,
        children: [
          { index: true, element: <Home /> },
          { path: 'day/:date', element: <TodayScreen /> },
          { path: 'journal', lazy: screens.journal },
          { path: 'journal/:id', lazy: screens.journalEntry },
          { path: 'explore', lazy: screens.explore },
          { path: 'explore/chapter/:chapter', lazy: screens.chapter },
          { path: 'proverb/:id', lazy: screens.proverb },
          { path: 'wisdom/:id', lazy: screens.wisdom },
          { path: 'journey/:id', lazy: screens.journey },
          { path: 'learn', lazy: screens.learn },
          { path: 'review', lazy: screens.review },
          { path: 'progress', lazy: screens.progress },
          // Saved now lives inside Explore; keep the old address working.
          { path: 'saved', element: <Navigate to="/explore?tab=saved" replace /> },
          // Profile, Settings, Progress and Premium open as full pages (no header or tab bar; see FullPage).
          { path: 'profile', lazy: screens.profile },
          { path: 'profile/character', lazy: screens.character },
          { path: 'settings', lazy: screens.settings },
          { path: 'settings/:page', lazy: screens.settingsPage },
          { path: 'premium', lazy: screens.premium },
          { path: 'welcome', lazy: screens.welcome },
          { path: 'level', lazy: screens.level },
          { path: '*', element: <NotFoundScreen /> },
        ],
      },
    ],
  },
]);


export function App() {
  return (
    <ToastProvider>
      <UpdateNotice />
      <RouterProvider router={router} />
    </ToastProvider>
  );
}
