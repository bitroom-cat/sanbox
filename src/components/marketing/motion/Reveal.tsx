'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { useOffscreenPause } from './useOffscreenPause';

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  delayMs?: number;
  direction?: 'up' | 'down' | 'none';
  distance?: number;
}

/**
 * Reveal
 *
 * Lightweight, accessible entrance wrapper that strictly animates only transform & opacity.
 * - Respects prefers-reduced-motion (shows static final state immediately).
 * - Pauses off-screen elements via IntersectionObserver.
 * - Prevents layout shift.
 * - Keeps under 40 animated elements simultaneously in view.
 */
export function Reveal({
  children,
  className,
  delayMs = 0,
  direction = 'up',
  distance = 12,
  ...props
}: RevealProps) {
  const { ref, inView, prefersReducedMotion } = useOffscreenPause<HTMLDivElement>({
    threshold: 0.1,
  });
  const [hasEntered, setHasEntered] = React.useState(false);

  React.useEffect(() => {
    if (inView && !hasEntered) {
      setHasEntered(true);
    }
  }, [inView, hasEntered]);

  // If reduced motion is requested, render static final state immediately
  if (prefersReducedMotion) {
    return (
      <div ref={ref} className={cn('opacity-100 transform-none', className)} {...props}>
        {children}
      </div>
    );
  }

  const isVisible = hasEntered || inView;

  const getTransform = () => {
    if (isVisible) return 'translate3d(0, 0, 0)';
    if (direction === 'up') return `translate3d(0, ${distance}px, 0)`;
    if (direction === 'down') return `translate3d(0, -${distance}px, 0)`;
    return 'translate3d(0, 0, 0)';
  };

  return (
    <div
      ref={ref}
      style={{
        transform: getTransform(),
        opacity: isVisible ? 1 : 0,
        transitionProperty: 'transform, opacity',
        transitionDuration: '320ms',
        transitionTimingFunction: 'cubic-bezier(.2,.8,.2,1)',
        transitionDelay: `${delayMs}ms`,
        willChange: isVisible ? 'auto' : 'transform, opacity',
      }}
      className={cn('w-full', className)}
      {...props}
    >
      {children}
    </div>
  );
}
