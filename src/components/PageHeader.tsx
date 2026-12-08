import type { ReactNode } from 'react';

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-8 md:mb-10">
      {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <h1 className="font-serif text-display leading-tight tracking-[-0.015em] text-forest md:text-display-lg">{title}</h1>
      {children && <div className="mt-3 max-w-xl text-base leading-relaxed text-muted">{children}</div>}
    </header>
  );
}
