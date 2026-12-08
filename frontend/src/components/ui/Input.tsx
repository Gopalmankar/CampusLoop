import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

interface BaseFieldProps {
  label?: string;
  error?: string;
  hint?: string;
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & BaseFieldProps;
type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & BaseFieldProps;

const fieldBaseClass =
  'w-full rounded-xl border bg-surface px-3.5 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:outline-none focus:ring-2 focus:ring-accent/25 focus:border-accent-hover';

export function Input({
  label,
  error,
  hint,
  id,
  className,
  ...props
}: InputProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={fieldId} className="block text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <input
        id={fieldId}
        aria-invalid={Boolean(error)}
        className={cn(
          fieldBaseClass,
          'h-10.5',
          error ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-border',
          className
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs font-medium text-danger" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-ink-subtle">{hint}</p>
      )}
    </div>
  );
}

export function Textarea({
  label,
  error,
  hint,
  id,
  className,
  rows = 4,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={fieldId} className="block text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={cn(
          fieldBaseClass,
          'py-2.5 resize-y',
          error ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-border',
          className
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs font-medium text-danger" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-ink-subtle">{hint}</p>
      )}
    </div>
  );
}
