import * as React from 'react';
import { ClaimStatus } from '@/lib/claims';
import { cn } from '@/lib/utils';

interface ClaimBadgeProps {
  status: ClaimStatus;
  className?: string;
  showBuilt?: boolean;
}

/**
 * ClaimBadge
 *
 * Implements the visual Honesty Rule:
 * Planned items always render with a dashed outline and a 'Planned' tag.
 * Built items render cleanly without exaggerated badges.
 */
export function ClaimBadge({ status, className, showBuilt = false }: ClaimBadgeProps) {
  if (status === 'planned') {
    return (
      <span
        className={cn(
          'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium tracking-wide uppercase border border-dashed border-border-strong text-text-muted bg-surface/50 select-none',
          className
        )}
      >
        Planned
      </span>
    );
  }

  if (showBuilt) {
    return (
      <span
        className={cn(
          'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium tracking-wide uppercase border border-border-subtle text-accent bg-accent-subtle select-none',
          className
        )}
      >
        Built
      </span>
    );
  }

  return null;
}
