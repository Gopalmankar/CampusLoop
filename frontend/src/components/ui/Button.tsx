import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'danger'
  | 'inverse';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface SharedStyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    SharedStyleProps {
  isLoading?: boolean;
}

interface ButtonLinkProps extends LinkProps, SharedStyleProps {}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-midnight font-semibold hover:bg-lavender-soft border border-transparent shadow-[0_4px_16px_-5px_rgba(104,88,216,0.52)] disabled:opacity-55',
  secondary:
    'bg-surface text-ink border border-border hover:bg-surface-subtle hover:border-border-strong disabled:opacity-55',
  ghost:
    'bg-transparent text-ink-muted border border-transparent hover:bg-surface-subtle hover:text-ink disabled:opacity-50',
  danger:
    'bg-danger text-white border border-transparent hover:opacity-90 disabled:opacity-55',
  inverse:
    'border border-white/20 bg-white/8 text-white hover:border-white/35 hover:bg-white/14 disabled:opacity-55',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-xs font-medium rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm font-medium rounded-xl gap-2',
  lg: 'h-11 px-5 text-sm font-semibold rounded-xl gap-2',
};

function getButtonClassName(
  variant: ButtonVariant,
  size: ButtonSize,
  className?: string
): string {
  return cn(
    'button-motion inline-flex items-center justify-center whitespace-nowrap',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
    'disabled:cursor-not-allowed',
    variantClasses[variant],
    sizeClasses[size],
    className
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={getButtonClassName(variant, size, className)}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon
      )}
      {children}
      {!isLoading && rightIcon}
    </button>
  );
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={getButtonClassName(variant, size, className)} {...props}>
      {leftIcon}
      {children}
      {rightIcon}
    </Link>
  );
}
