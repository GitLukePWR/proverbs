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
  /** How long a brief toast stays, when its action is worth more time (Undo after a delete). */
  duration?: number;
  /** Move focus to the action, when it came by keyboard and would be many Tabs away. */
  focusAction?: boolean;
}

interface ToastState extends ToastOptions {
  id: number;
  message: string;
  action?: ToastAction;
}

type ShowToast = (message: string, action?: ToastAction, options?: ToastOptions) => void;

const stayFor = (toast: ToastState) => toast.duration ?? (toast.action ? 6000 : 2800);

const ToastContext = createContext<ShowToast>(() => {});

/**
 * One calm notification at a time, announced politely to screen readers.
 * An optional action (e.g. Undo) keeps the toast up a little longer. A
 * persistent one (the update notice) has its own slot: it stays until acted
 * on or dismissed, and comes back after any brief toast shown over it.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [brief, setBrief] = useState<ToastState | null>(null);
  const [pinned, setPinned] = useState<ToastState | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const nextId = useRef(0);
  const showing = useRef<ToastState | null>(null);
  const queued = useRef<ToastState[]>([]);

  // What follows a brief toast: the next queued one, or nothing.
  const advance = useRef<() => void>(() => {});

  // Pointing at a toast and focusing its action each hold it, so it never
  // goes as someone reaches for it. It goes only once neither does.
  const held = useRef({ pointer: false, focus: false });

  const present = useCallback((next: ToastState) => {
    window.clearTimeout(timer.current);
    held.current = { pointer: false, focus: false };
    showing.current = next;
    setBrief(next);
    timer.current = window.setTimeout(() => advance.current(), stayFor(next));
  }, []);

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
    // waits its turn instead of replacing the first. Nor does one ever take
    // away an action the user may be reaching for, such as Undo.
    if (options.icon === 'award' && showing.current?.action) {
      queued.current.push(next);
      return;
    }
    present(next);
  }, [present]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const toast = brief ?? pinned;
  const close = (shown: ToastState) => {
    if (shown.persistent) return setPinned(null);
    window.clearTimeout(timer.current);
    advance.current();
  };
  const hold = (by: 'pointer' | 'focus') => {
    held.current[by] = true;
    window.clearTimeout(timer.current);
  };
  const release = (by: 'pointer' | 'focus') => {
    held.current[by] = false;
    window.clearTimeout(timer.current);
    if (held.current.pointer || held.current.focus) return;
    if (showing.current) timer.current = window.setTimeout(() => advance.current(), stayFor(showing.current));
  };
  const actionRef = useRef<HTMLButtonElement>(null);
  const focusId = brief?.focusAction ? brief.id : undefined;
  useEffect(() => {
    if (focusId !== undefined) actionRef.current?.focus({ preventScroll: true });
  }, [focusId]);
  const Icon = toast?.icon === 'update' ? RefreshCw : toast?.icon === 'award' ? Award : Check;

  return (
    <ToastContext.Provider value={show}>
      {/* Before the page, so Tab from an action goes on to the page, not out of it. */}
      <div
        aria-live="polite"
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center px-4 md:bottom-8"
      >
        {toast && (
          <div
            key={toast.id}
            onPointerEnter={() => hold('pointer')}
            onPointerLeave={() => release('pointer')}
            onFocus={() => hold('focus')}
            onBlur={() => release('focus')}
            className="animate-rise pointer-events-auto flex min-h-11 max-w-full items-center gap-2 rounded-full bg-forest pl-4 pr-1 text-body-sm text-cream shadow-[0_8px_24px_-12px_rgba(0,0,0,0.5)]"
          >
            <Icon size={16} aria-hidden className="shrink-0 text-cream/70" />
            <span className={`py-2.5 ${toast.action || toast.persistent ? '' : 'pr-3'}`}>{toast.message}</span>
            {toast.action && (
              <button
                ref={actionRef}
                type="button"
                onClick={() => {
                  toast.action?.onClick();
                  // The action may have said something itself (Entry restored): leave that up.
                  if (toast.persistent || showing.current?.id === toast.id) close(toast);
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
                onClick={() => close(toast)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-cream/80 hover:bg-cream/10 hover:text-cream"
              >
                <X size={16} aria-hidden />
              </button>
            )}
          </div>
        )}
      </div>
      {children}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
