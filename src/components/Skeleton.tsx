import { useState, type ReactNode } from 'react';
import { msSincePageStart } from '../platform/timing';

/** Matches the delay in index.html's splash styles. */
const SPLASH_DELAY_MS = 250;

/**
 * Placeholders in the shape of the screen on its way, shown while a screen
 * loads on a slow connection (never for a quick load). They use the same
 * cards and spacing as the real screens so nothing jumps when they arrive.
 * Decorative: `<main aria-busy>` and a short status tell screen readers.
 */
export type SkeletonVariant = 'page' | 'list' | 'study' | 'path' | 'grid';

/** Which skeleton a screen's address gets. */
export function skeletonFor(pathname: string): SkeletonVariant {
  if (pathname.startsWith('/journal') || pathname.startsWith('/explore')) return 'list';
  if (pathname.startsWith('/proverb') || pathname.startsWith('/wisdom') || pathname.startsWith('/journey')) return 'study';
  if (pathname.startsWith('/learn')) return 'path';
  if (pathname.startsWith('/progress')) return 'grid';
  return 'page';
}

function Bone({ className = '' }: { className?: string }) {
  return <div className={`rounded-full bg-line/80 ${className}`} />;
}

function Card({ children, className = '' }: { children?: ReactNode; className?: string }) {
  return <div className={`card space-y-3 px-5 py-5 md:px-6 ${className}`}>{children}</div>;
}

function Header() {
  return (
    <div className="mb-8 space-y-3 md:mb-10">
      <Bone className="h-3 w-20" />
      <Bone className="h-9 w-3/5 max-w-sm" />
      <Bone className="h-4 w-4/5 max-w-md" />
    </div>
  );
}

export function ScreenSkeleton({ variant }: { variant: SkeletonVariant }) {
  return (
    <div data-skeleton={variant} className="animate-skeleton mx-auto max-w-3xl lg:max-w-6xl">
      {/* Every screen has one h1, a skeleton included, so heading navigation still lands somewhere. */}
      <h1 className="sr-only">Loading the next screen</h1>
      <p role="status" className="sr-only">
        Loading…
      </p>
      <div aria-hidden>
        <Header />
        {variant === 'list' && (
          <div className="space-y-3 lg:max-w-3xl">
            <Bone className="h-12 w-full rounded-xl" />
            {[0, 1, 2, 3].map((i) => (
              <Card key={i}>
                <Bone className="h-5 w-1/3" />
                <Bone className="h-3.5 w-11/12" />
                <Bone className="h-3.5 w-2/3" />
              </Card>
            ))}
          </div>
        )}
        {variant === 'study' && (
          <div className="max-w-[44rem] space-y-6">
            <Card className="py-7">
              <Bone className="h-3 w-16" />
              <Bone className="h-6 w-40" />
              <div className="space-y-3 pt-4">
                <Bone className="h-6 w-full" />
                <Bone className="h-6 w-4/5" />
              </div>
            </Card>
            <div className="space-y-3 px-1">
              <Bone className="h-3 w-28" />
              <Bone className="h-4 w-full" />
              <Bone className="h-4 w-full" />
              <Bone className="h-4 w-3/4" />
            </div>
          </div>
        )}
        {variant === 'path' && (
          <div className="space-y-4 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10 lg:space-y-0">
            <div className="hidden space-y-4 lg:block">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Bone key={i} className="h-4 w-4/5" />
              ))}
            </div>
            <div className="space-y-4">
              <Card className="py-6">
                <Bone className="h-3 w-20" />
                <Bone className="h-6 w-1/2" />
                <Bone className="h-4 w-1/3" />
              </Card>
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <Bone className="h-11 w-11 shrink-0" />
                  <Card className="flex-1">
                    <Bone className="h-5 w-1/3" />
                    <Bone className="h-3.5 w-1/2" />
                  </Card>
                </div>
              ))}
            </div>
          </div>
        )}
        {variant === 'grid' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="h-36" />
            <Card className="h-36" />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:col-span-2">
              {[0, 1, 2, 3].map((i) => (
                <Card key={i} className="h-24" />
              ))}
            </div>
          </div>
        )}
        {variant === 'page' && (
          <div className="max-w-2xl space-y-4">
            {[0, 1, 2].map((i) => (
              <Card key={i}>
                <Bone className="h-5 w-2/5" />
                <Bone className="h-3.5 w-full" />
                <Bone className="h-3.5 w-3/4" />
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * The branded splash, shown while Wize itself starts on a cold deep link.
 * index.html paints the same markup before any script runs (its styles live
 * there, so they work before the stylesheet arrives); React then shows this
 * until the screen is ready, so the hand-over is seamless. It fades in only
 * after a short pause, so a quick start never flashes it, and it never
 * holds content back: the screen replaces it the moment it is ready.
 */
export function Splash() {
  // Continue the static splash's fade from where it is, rather than restarting it (no flicker).
  const [delay] = useState(() => `${SPLASH_DELAY_MS - msSincePageStart()}ms`);
  return (
    <div className="wize-splash" aria-busy="true" style={{ animationDelay: delay }}>
      <p role="status" className="sr-only">
        Opening Wize…
      </p>
      <span aria-hidden className="wize-splash-mark">
        <i>W</i>ize<span className="wize-splash-seed" />
      </span>
      <span aria-hidden className="wize-splash-line">
        One proverb a day
      </span>
    </div>
  );
}
