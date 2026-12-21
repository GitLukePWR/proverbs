import { CloudOff, TriangleAlert } from 'lucide-react';
import { Link, useRouteError } from 'react-router';
import { services } from '../app/services';
import { EmptyState } from '../components/EmptyState';
import { isChunkLoadError, reloadPage } from '../platform/chunkLoad';

/**
 * Shown when a screen fails to load or render. Normally it appears inside the
 * app shell, so the header and navigation stay usable; with `standalone` it is
 * the last-resort page for errors in the shell itself. Journal data is
 * untouched: it lives in storage, not in the screen that failed. The error is
 * not logged.
 */
export function RouteErrorScreen({ standalone = false }: { standalone?: boolean }) {
  const error = useRouteError();
  const loadFailed = isChunkLoadError(error);

  const content = (
    <div role="alert">
      <EmptyState
        headingLevel={1}
        icon={loadFailed ? <CloudOff size={24} aria-hidden /> : <TriangleAlert size={24} aria-hidden />}
        title={loadFailed ? 'This page couldn’t load' : 'Something went wrong'}
        action={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button type="button" className="btn-primary" onClick={reloadPage}>
              Reload
            </button>
            {!standalone && (
              <Link to="/" className="btn-quiet">
                Go to today
              </Link>
            )}
          </div>
        }
      >
        {loadFailed ? 'Check your connection, then reload. Wize may also have just been updated.' : 'Reload to try again.'}{' '}
        {services.storageIsPersistent
          ? 'Saved reflections aren’t affected.'
          : 'This browser is blocking storage, so reloading loses anything you’ve written in this tab.'}
      </EmptyState>
    </div>
  );

  if (!standalone) return content;
  return (
    <main id="main" className="min-h-dvh bg-cream px-5 py-10">
      <div className="mx-auto max-w-xl">{content}</div>
    </main>
  );
}
