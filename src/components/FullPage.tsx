import { ArrowLeft } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { GOING_BACK } from '../domain/navigation';
import { restoreReturnFocus, setReturnFocus } from '../platform/returnFocus';
import { focusMainHeading } from '../platform/scroll';

/**
 * A screen that takes the whole page: no app header and no tab bar (the
 * shell leaves them out for `FULL_PAGE_PATHS`), a bar with Back at the top
 * left and an optional action at the top right, and the content in a
 * comfortable centred column. The shell slides it in
 * (useScreenMotion) and focus moves to its heading, or back to the control that was
 * used last on it.
 *
 * Back returns to wherever the user came from; opened directly, it goes to
 * `fallback`. `returnFocus` is the id of the control focused on the screen
 * Back lands on (the profile button, Profile's Settings button).
 */
export function FullPage({
  fallback,
  returnFocus,
  backLabel = 'Back',
  action,
  wide = false,
  children,
}: {
  fallback: string;
  returnFocus?: string;
  backLabel?: string;
  action?: ReactNode;
  /** A wider column for dashboards (Progress). */
  wide?: boolean;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  // Opened directly (or reached by an earlier fallback, which took a direct link's
  // place): there is nothing in Wize to go back to, so Back follows `fallback`.
  const viaFallback = (location.state as { viaFallback?: boolean } | null)?.viaFallback === true;
  const hasHistory = location.key !== 'default' && !viaFallback;
  const column = wide ? 'max-w-[48rem] lg:max-w-6xl' : 'max-w-2xl';

  // Opening: focus the heading, unless coming back to a control on this page.
  // (Once per mount: StrictMode's second run must not move focus off a restored control.)
  const focused = useRef(false);
  useEffect(() => {
    if (focused.current) return;
    focused.current = true;
    if (!restoreReturnFocus()) focusMainHeading();
  }, []);

  const back = () => {
    setReturnFocus(returnFocus ?? null);
    if (hasHistory) navigate(-1);
    // In the direct link's place, so Back never cycles between two full pages.
    else navigate(fallback, { replace: true, state: { viaFallback: true, ...GOING_BACK } });
  };

  return (
    <div>
      <div className="sticky top-0 z-30 border-b border-line/70 bg-cream pt-[env(safe-area-inset-top)]" data-full-page-bar>
        <div className={`mx-auto flex min-h-16 flex-wrap items-center justify-between gap-x-3 px-3 md:px-6 ${column}`}>
          <button
            type="button"
            onClick={back}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full pl-2 pr-3.5 text-body-sm font-medium text-forest transition-colors duration-200 ease-calm hover:bg-sage-wash"
            data-full-page-back
          >
            <ArrowLeft size={20} strokeWidth={1.9} aria-hidden /> {backLabel}
          </button>
          {action}
        </div>
      </div>
      <div className={`mx-auto px-5 pb-20 pt-7 md:px-8 md:pt-10 ${column}`}>{children}</div>
    </div>
  );
}
