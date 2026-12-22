import { Award, Check, RefreshCw, X } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastOptions {
  /** Stays until acted on or dismissed (with a Dismiss button), e.g. an update notice. */
  persistent?: boolean;
  /** `update` shows a refresh icon instead of the usual tick; `award` an achievement. */
  icon?: 'check' | 'update' | 'award';
}

interface ToastState extends ToastOptions {
  id: number;
  message: string;
  action?: ToastAction;
}

/** How long a message takes to fade out: `--motion-quick` (index.css). It is part of the time a message is up, not added to it. */
const EXIT_MS = 160;

type ShowToast = (message: string, action?: ToastAction, options?: ToastOptions) => void;

const ToastContext = createContext<ShowToast>(() => {});

/**
 * One calm notification at a time, announced politely to screen readers.
 * An optional action (e.g. Undo) keeps the toast up a little longer. A
 * persistent one (the update notice) has its own slot: it stays until acted
 * on or dismissed, and comes back after any brief toast shown over it. Each
 * fades out before it goes; the announcement was made when it appeared.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [brief, setBrief] = useState<ToastState | null>(null);
  const [pinned, setPinned] = useState<ToastState | null>(null);
  /** The message fading out now, by id. */
  const [leaving, setLeaving] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const pinnedTimer = useRef<number | undefined>(undefined);
  const nextId = useRef(0);
  const showing = useRef<ToastState | null>(null);
  const queued = useRef<ToastState[]>([]);

  // What follows a brief toast: the next queued one, or nothing.
  const advance = useRef<() => void>(() => {});

  // Fade it out, then move on.
  const leave = useCallback((id: number) => {
    window.clearTimeout(timer.current);
    setLeaving(id);
    timer.current = window.setTimeout(() => advance.current(), EXIT_MS);
  }, []);

  const present = useCallback((next: ToastState) => {
    window.clearTimeout(timer.current);
    showing.current = next;
    setBrief(next);
    timer.current = window.setTimeout(() => leave(next.id), (next.action ? 6000 : 2800) - EXIT_MS);
  }, [leave]);

  useEffect(() => {
    advance.current = () => {
      const after = queued.current.shift();
      if (after) present(after);
      else {
        showing.current = null;
        setBrief(null);
      }
    };
  }, [present]);

  const show = useCallback<ShowToast>((message, action, options = {}) => {
    nextId.current += 1;
    const next = { id: nextId.current, message, action, ...options };
    if (options.persistent) {
      setPinned(next);
      return;
    }
    // Two celebrations at once (an achievement and an outfit): the second
    // waits its turn instead of replacing the first.
    if (options.icon === 'award' && showing.current?.icon === 'award') {
      queued.current.push(next);
      return;
    }
    present(next);
  }, [present]);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(pinnedTimer.current);
    },
    [],
  );

  const toast = brief ?? pinned;
  const close = (shown: ToastState) => {
    if (!shown.persistent) return leave(shown.id);
    setLeaving(shown.id);
    // On its own timer: a brief message arriving meanwhile must not keep it.
    pinnedTimer.current = window.setTimeout(() => setPinned((now) => (now?.id === shown.id ? null : now)), EXIT_MS);
  };
  const Icon = toast?.icon === 'update' ? RefreshCw : toast?.icon === 'award' ? Award : Check;

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        aria-live="polite"
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 md:bottom-8"
      >
        {toast && (
          <div
            key={toast.id}
            className={`${toast.id === leaving ? 'animate-fade-out' : 'animate-rise pointer-events-auto'} flex min-h-11 max-w-full items-center gap-2 rounded-full bg-forest pl-4 pr-1 text-body-sm text-cream shadow-[0_8px_24px_-12px_rgba(0,0,0,0.5)]`}
          >
            <Icon size={16} aria-hidden className="shrink-0 text-cream/70" />
            <span className={`py-2.5 ${toast.action || toast.persistent ? '' : 'pr-3'}`}>{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  if (toast.id === leaving) return;
                  toast.action?.onClick();
                  close(toast);
                }}
                className="min-h-11 shrink-0 rounded-full px-3 font-semibold text-sage-wash underline decoration-1 underline-offset-4 hover:bg-cream/10"
              >
                {toast.action.label}
              </button>
            )}
            {toast.persistent && (
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => toast.id !== leaving && close(toast)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-cream/80 hover:bg-cream/10 hover:text-cream"
              >
                <X size={16} aria-hidden />
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
