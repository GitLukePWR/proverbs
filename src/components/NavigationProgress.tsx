import { useEffect, useState } from 'react';
import { useNavigation } from 'react-router';

const SHOW_AFTER_MS = 300;

/**
 * The address of a screen that is taking a moment to load (only on a slow
 * network, before the screen has been cached), or null. Quick loads never
 * count, so nothing flickers.
 */
export function useSlowNavigation(): string | null {
  const navigation = useNavigation();
  const loading = navigation.state === 'loading';
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setSlow(true), SHOW_AFTER_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [loading]);

  return loading && slow ? (navigation.location?.pathname ?? null) : null;
}

/**
 * A thin bar under the header while a screen is still loading; the screen
 * itself shows a skeleton meanwhile (see AppShell). Screen readers get the
 * busy state from `<main aria-busy>`.
 */
export function NavigationProgress({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return <div aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-sage-deep" />;
}
