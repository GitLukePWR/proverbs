import { useEffect, useState } from 'react';
import { useNavigation } from 'react-router';

const SHOW_AFTER_MS = 300;

/**
 * A thin bar under the header while a screen is still loading (only on a slow
 * network, before the screen has been cached). Hidden for quick loads so it
 * never flickers. Screen readers get the busy state from `<main aria-busy>`.
 */
export function NavigationProgress() {
  const loading = useNavigation().state === 'loading';
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setVisible(true), SHOW_AFTER_MS);
    return () => {
      clearTimeout(timer);
      setVisible(false);
    };
  }, [loading]);

  if (!loading || !visible) return null;
  return <div aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-sage-deep" />;
}
