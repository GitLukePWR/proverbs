import { Check, RefreshCw, X } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastOptions {
  /** Stays until acted on or dismissed (with a Dismiss button), e.g. an update notice. */
  persistent?: boolean;
  /** `update` shows a refresh icon instead of the usual tick. */
  icon?: 'check' | 'update';
}

interface ToastState extends ToastOptions {
  id: number;
  message: string;
  action?: ToastAction;
}

type ShowToast = (message: string, action?: ToastAction, options?: ToastOptions) => void;

const ToastContext = createContext<ShowToast>(() => {});

/**
 * One calm notification at a time, announced politely to screen readers.
 * An optional action (e.g. Undo) keeps the toast up a little longer; a
 * persistent one stays until acted on or dismissed.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const nextId = useRef(0);

  const show = useCallback<ShowToast>((message, action, options = {}) => {
    window.clearTimeout(timer.current);
    nextId.current += 1;
    setToast({ id: nextId.current, message, action, ...options });
    if (!options.persistent) timer.current = window.setTimeout(() => setToast(null), action ? 6000 : 2800);
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const Icon = toast?.icon === 'update' ? RefreshCw : Check;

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
            className="animate-rise pointer-events-auto flex min-h-11 max-w-full items-center gap-2 rounded-full bg-forest pl-4 pr-1 text-sm text-cream shadow-[0_8px_24px_-12px_rgba(0,0,0,0.5)]"
          >
            <Icon size={16} aria-hidden className="shrink-0 text-cream/70" />
            <span className={`py-2.5 ${toast.action || toast.persistent ? '' : 'pr-3'}`}>{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onClick();
                  setToast(null);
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
                onClick={() => setToast(null)}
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
