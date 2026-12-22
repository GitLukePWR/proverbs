import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';

export function IconBadge({ children }: { children: ReactNode }) {
  return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-wash text-forest">{children}</span>;
}

/** One way on from Profile: an icon, a title, a line about it and, if it has one, a badge or its progress (`children`). */
export function ProfileRow({
  id,
  to,
  icon,
  title,
  badge,
  detail,
  testId,
  children,
}: {
  id?: string;
  to: string;
  icon: ReactNode;
  title: string;
  badge?: ReactNode;
  detail: string;
  testId: string;
  children?: ReactNode;
}) {
  return (
    <Link id={id} to={to} className={`group flex min-h-16 gap-3 ${children ? 'items-start' : 'items-center'} px-card py-3.5 transition-colors duration-200 ease-calm hover:bg-sage-wash/60`} data-profile-row={testId}>
      <IconBadge>{icon}</IconBadge>
      <span className="block min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-ink">{title}</span>
          {badge && (
            <span className="rounded-full bg-sage-deep px-2 py-0.5 text-micro font-semibold text-cream" data-profile-badge>
              {badge}
            </span>
          )}
        </span>
        <span className="mt-0.5 block text-body-sm text-muted">{detail}</span>
        {children}
      </span>
      <ChevronRight size={20} className="shrink-0 self-center text-faint transition-transform duration-200 ease-calm group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
