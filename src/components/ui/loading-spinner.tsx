import React from 'react';
import { cn } from '@/lib/utils/cn';

interface LoadingSpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: 'sm' | 'md' | 'lg';
}

export function LoadingSpinner({
  size = 'md',
  className,
  ...props
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-3',
    lg: 'h-12 w-12 border-4',
  };

  return (
    <span
      className={cn(
        'animate-spin inline-block rounded-full border-t-cyan-400 border-r-transparent border-b-indigo-500 border-l-transparent',
        sizeClasses[size],
        className
      )}
      {...props}
    />
  );
}
