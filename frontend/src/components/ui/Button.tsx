import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../utils/cn';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'inverted' | 'outlined' | 'ghost';
  fullWidth?: boolean;
  isLoading?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', fullWidth, isLoading = false, size = 'md', disabled, ...props }, ref) => {
    const variants = {
      primary: 'bg-primary-dark text-white hover:opacity-90',
      secondary: 'bg-transparent text-primary-dark border border-primary-dark hover:bg-primary-light',
      inverted: 'bg-primary-dark text-white hover:opacity-90',
      outlined: 'bg-transparent text-primary-dark border border-primary-dark hover:bg-primary-light',
      ghost: 'bg-transparent text-text-secondary hover:text-text-primary',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-6 py-2.5',
      lg: 'px-8 py-3 text-lg',
    };

    return (
      <button
        ref={ref}
        disabled={isLoading || disabled}
        className={cn(
          'rounded-full font-inter font-medium transition-all focus:outline-none focus:ring-2 focus:ring-primary-dark focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
          variants[variant],
          sizes[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {isLoading ? 'Carregando...' : props.children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };
