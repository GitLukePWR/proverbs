import type { ReactNode } from 'react';
import { EmptyArt, type EmptyArtName } from './EmptyArt';

export function EmptyState({
  art,
  title,
  children,
  action,
  headingLevel = 2,
}: {
  /** Which picture stands above the words. */
  art: EmptyArtName;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  /** Use 1 when the empty state is the whole screen, so the screen still has one h1. */
  headingLevel?: 1 | 2;
}) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-card py-8 text-center md:py-12">
      <EmptyArt art={art} />
      <Heading className="mt-4 font-serif text-title text-forest">{title}</Heading>
      {children && <div className="mt-2 max-w-sm text-body-sm leading-relaxed text-muted text-balance">{children}</div>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
