import { ArrowLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { GOING_BACK } from '../domain/navigation';

/**
 * Consistent "back" control. Returns to the previous in-app screen (restoring
 * its scroll position and filters) when there is one; if the page was opened
 * directly, it goes to `fallback` instead of leaving Wize. `onBack` replaces
 * both, for a screen whose Back must match its other ways out.
 */
export function BackLink({ fallback, label = 'Back', onBack }: { fallback: string; label?: string; onBack?: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const hasHistory = location.key !== 'default';
  return (
    <button
      type="button"
      onClick={onBack ?? (() => (hasHistory ? navigate(-1) : navigate(fallback, { state: GOING_BACK })))}
      className="-ml-2 mb-3 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-body-sm text-muted transition-colors hover:text-forest"
    >
      <ArrowLeft size={16} aria-hidden /> {label}
    </button>
  );
}
