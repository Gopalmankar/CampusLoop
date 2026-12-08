import { GraduationCap, HandHeart, Inbox, Repeat } from 'lucide-react';
import {
  BookStack3D,
  Calculator3D,
  Notebook3D,
  ResourceBox3D,
  SoftOrb3D,
} from '../ui/CampusObjects3D';

type DecorVariant =
  | 'marketplace'
  | 'add'
  | 'profile'
  | 'listings'
  | 'requests';

export function PageHeroDecor({ variant }: { variant: DecorVariant }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative hidden md:flex items-center justify-end select-none"
    >
      <div className="animate-drift-soft absolute -right-4 -top-6 h-28 w-28 rounded-full bg-surface-subtle opacity-90 blur-xl" />

      {variant === 'marketplace' && (
        <div className="relative flex items-center gap-2 pr-1">
          <SoftOrb3D tone="mint" className="animate-float-reverse h-7 w-7 opacity-90" />
          <div className="animate-float-medium surface-3d rounded-2xl border border-border bg-surface p-1.5">
            <Calculator3D className="h-9 w-9" />
          </div>
          <div className="animate-float-slow surface-3d rounded-2xl border border-accent-border bg-surface-subtle p-1.5">
            <ResourceBox3D className="h-10 w-10" />
          </div>
        </div>
      )}

      {variant === 'add' && (
        <div className="relative flex items-center gap-2 pr-1">
          <SoftOrb3D tone="lavender" className="animate-float-reverse h-6 w-6 opacity-80" />
          <div className="animate-float-slow surface-3d rounded-2xl border border-accent-border bg-surface-subtle p-1.5">
            <Notebook3D className="h-10 w-10" />
          </div>
          <div className="animate-float-medium surface-3d rounded-2xl border border-border bg-surface p-1.5">
            <ResourceBox3D className="h-9 w-9" />
          </div>
        </div>
      )}

      {variant === 'profile' && (
        <div className="relative flex items-center gap-2 pr-1">
          <div className="animate-float-medium surface-3d rounded-2xl border border-border bg-surface p-1.5">
            <BookStack3D className="h-9 w-9" />
          </div>
          <span className="animate-float-slow surface-3d flex h-11 w-11 items-center justify-center rounded-2xl border border-accent-border bg-surface-subtle text-accent-hover">
            <GraduationCap className="h-5 w-5" strokeWidth={1.8} />
          </span>
        </div>
      )}

      {variant === 'listings' && (
        <div className="relative flex items-center gap-2 pr-1">
          <div className="animate-float-slow surface-3d rounded-2xl border border-border bg-surface p-1.5">
            <ResourceBox3D className="h-9 w-9" />
          </div>
          <span className="animate-float-reverse surface-3d flex h-10 w-10 items-center justify-center rounded-xl border border-accent-border bg-surface-subtle text-accent-hover">
            <Repeat className="h-4.5 w-4.5" strokeWidth={1.8} />
          </span>
        </div>
      )}

      {variant === 'requests' && (
        <div className="relative flex items-center gap-2 pr-1">
          <span className="animate-float-medium surface-3d flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-surface text-ink">
            <Inbox className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <span className="animate-float-slow surface-3d flex h-11 w-11 items-center justify-center rounded-2xl border border-accent-border bg-surface-subtle text-accent-hover">
            <HandHeart className="h-5 w-5" strokeWidth={1.75} />
          </span>
        </div>
      )}
    </div>
  );
}
