'use client';

import * as React from 'react';

interface UseOffscreenPauseOptions {
  threshold?: number;
  rootMargin?: string;
}

/**
 * useOffscreenPause
 *
 * Hook to pause animations when off-screen and respect prefers-reduced-motion.
 * Ensures that out-of-viewport elements do not execute unnecessary animation work,
 * and devices with reduced-motion preferences receive static final states.
 */
export function useOffscreenPause<T extends HTMLElement = HTMLDivElement>(
  options: UseOffscreenPauseOptions = {}
) {
  const { threshold = 0.1, rootMargin = '50px 0px' } = options;
  const ref = React.useRef<T>(null);
  const [inView, setInView] = React.useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);

  React.useEffect(() => {
    // Check user preference for reduced motion
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleMediaChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleMediaChange);
    } else {
      mediaQuery.addListener(handleMediaChange);
    }

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleMediaChange);
      } else {
        mediaQuery.removeListener(handleMediaChange);
      }
    };
  }, []);

  React.useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setInView(entry.isIntersecting);
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin]);

  return {
    ref,
    inView: prefersReducedMotion ? false : inView,
    shouldAnimate: !prefersReducedMotion && inView,
    prefersReducedMotion,
  };
}
