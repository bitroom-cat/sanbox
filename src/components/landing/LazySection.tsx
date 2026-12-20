'use client';

import * as React from 'react';

export interface LazySectionProps {
  children: React.ReactNode;
  minHeight?: string | number;
  rootMargin?: string;
  className?: string;
}

/**
 * LazySection
 * Reserves layout height to eliminate layout shift (CLS: 0),
 * and only mounts/hydrates its children when within viewport range.
 */
export function LazySection({
  children,
  minHeight = '560px',
  rootMargin = '200px',
  className = '',
}: LazySectionProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [shouldRender, setShouldRender] = React.useState(false);

  React.useEffect(() => {
    // If IntersectionObserver is not supported, render immediately
    if (typeof IntersectionObserver === 'undefined') {
      setShouldRender(true);
      return;
    }

    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && (entry.isIntersecting || entry.intersectionRatio > 0)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [rootMargin]);

  const styleMinHeight =
    typeof minHeight === 'number' ? `${minHeight}px` : minHeight;

  return (
    <div
      ref={containerRef}
      style={{ minHeight: styleMinHeight }}
      className={`w-full transition-opacity duration-500 ${className} ${
        shouldRender ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {shouldRender ? children : null}
    </div>
  );
}
