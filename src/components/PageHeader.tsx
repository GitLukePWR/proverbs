import type { ReactNode } from 'react';

/** A screen's title block. `action` is the screen's one primary way in (e.g. Journal's "Today's reflection"). */
export function PageHeader({ eyebrow, title, children, action }: { eyebrow?: string; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-8 md:mb-10">
      {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <h1 className="font-serif text-display leading-tight tracking-[-0.015em] text-forest md:text-display-lg">{title}</h1>
      {children && <div className="mt-3 max-w-xl text-base leading-relaxed text-muted">{children}</div>}
      {action && <div className="mt-5 flex flex-wrap gap-2">{action}</div>}
    </header>
  );
}
