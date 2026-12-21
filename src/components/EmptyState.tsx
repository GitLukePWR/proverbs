import type { ReactNode } from 'react';

export function EmptyState({
  icon,
  title,
  children,
  action,
  headingLevel = 2,
}: {
  icon: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  /** Use 1 when the empty state is the whole screen, so the screen still has one h1. */
  headingLevel?: 1 | 2;
}) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center rounded-2xl border border-dashed border-line-strong px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sage-wash text-forest">{icon}</div>
      <Heading className="mt-4 font-serif text-title text-forest">{title}</Heading>
      {children && <div className="mt-2 max-w-sm text-body-sm leading-relaxed text-muted">{children}</div>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
