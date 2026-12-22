import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

export function IconBadge({ children }: { children: ReactNode }) {
  return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-wash text-forest">{children}</span>;
}

/** One way on in a menu card (Profile, Settings): an icon, a title, a line about it and a chevron. */
export function MenuRow({ to, icon, title, detail, id, ...data }: { to: string; icon: ReactNode; title: string; detail: string; id?: string; 'data-profile-row'?: string }) {
  return (
    <Link id={id} to={to} className="group flex min-h-16 items-center gap-3 px-card py-3.5 transition-colors duration-200 ease-calm hover:bg-sage-wash/60 focus-visible:-outline-offset-2 first:focus-visible:rounded-t-2xl last:focus-visible:rounded-b-2xl" {...data}>
      <IconBadge>{icon}</IconBadge>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">{title}</span>
        <span className="block text-body-sm text-muted">{detail}</span>
      </span>
      <ChevronRight size={20} className="shrink-0 text-faint transition-transform duration-200 ease-calm group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
