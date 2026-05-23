import { cn } from '../../utils/cn';

interface AvatarProps {
  src?: string;
  fallback: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function Avatar({ src, fallback, className, size = 'md' }: AvatarProps) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  return (
    <div
      className={cn(
        'relative flex shrink-0 overflow-hidden rounded-full bg-primary-mid items-center justify-center font-bold text-primary-dark',
        sizes[size],
        className
      )}
    >
      {src ? (
        <img src={src} alt={fallback} className="aspect-square h-full w-full" />
      ) : (
        <span>{fallback.substring(0, 2).toUpperCase()}</span>
      )}
    </div>
  );
}
