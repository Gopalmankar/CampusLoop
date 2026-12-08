import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type BadgeVariant =
  | 'neutral'
  | 'indigo'
  | 'free'
  | 'amber'
  | 'danger'
  | 'dark';

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}

const badgeStyles: Record<BadgeVariant, string> = {
  neutral: 'bg-surface-warm text-ink-muted border-border',
  indigo: 'bg-accent-soft text-accent-hover border-accent-border font-semibold',
  // Reserved exclusively for FREE items
  free: 'bg-free-bg text-free border-free-border font-semibold',
  amber: 'bg-amber-bg text-amber border-amber-border',
  danger: 'bg-danger-bg text-danger border-danger-border',
  dark: 'bg-ink text-white border-ink',
};

export function Badge({
  variant = 'neutral',
  className,
  children,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 whitespace-nowrap',
        badgeStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
