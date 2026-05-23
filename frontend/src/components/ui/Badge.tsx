import { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'muted' | 'success' | 'error' | 'warning' | 'primary';
}

export function Badge({ className, variant = 'muted', ...props }: BadgeProps) {
  const variants = {
    muted: 'bg-primary-light text-text-secondary border-primary-mid',
    success: 'bg-green-100 text-success border-green-200',
    error: 'bg-red-100 text-error border-red-200',
    warning: 'bg-orange-100 text-warning border-orange-200',
    primary: 'bg-primary text-primary-dark border-primary-mid',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
