'use client';

import * as React from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MeridianLoaderProps {
  /** 'fullscreen' covers the viewport; 'contained' fills its parent container cleanly. */
  variant?: 'fullscreen' | 'contained';
  /** Optional subtle contextual status (never expose secrets or raw stack traces). */
  status?: string;
  /** Optional tagline override; defaults to the Meridian brand tagline. */
  tagline?: string;
  /** Optional real progress (0-100). Omit to use an honest indeterminate indicator. */
  progress?: number;
  /** Delay before showing the loader to prevent flicker on fast operations. */
  delayMs?: number;
  /** Optional error message to transition into a recoverable error state. */
  error?: string | null;
  /** Callback for the Retry action when `error` is present. */
  onRetry?: () => void;
  /** Optional custom className on the outer container. */
  className?: string;
}

function AnimatedMeridianMark() {
  return (
    <div className="relative flex items-center justify-center w-14 h-14">
      <div
        className="absolute inset-0 rounded-xl bg-accent/10 border border-accent/20"
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 100 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative w-8 h-9"
        aria-hidden="true"
      >
        {/* Top to Center Branch */}
        <path
          d="M 28 30 C 28 55, 52 70, 62 70"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
          className="text-slate-800 dark:text-slate-200 meridian-path-flow"
        />
        {/* Center to Bottom-Left Branch */}
        <path
          d="M 62 70 C 52 70, 28 85, 28 106"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinecap="round"
          className="text-slate-800 dark:text-slate-200 meridian-path-flow"
          style={{ animationDelay: '180ms' }}
        />
        {/* Center to Bottom-Right Branch (Emerald) */}
        <path
          d="M 62 70 C 72 70, 94 85, 94 106"
          stroke="#10B981"
          strokeWidth="7"
          strokeLinecap="round"
          className="meridian-path-flow"
          style={{ animationDelay: '360ms' }}
        />
        {/* Top Hollow Circle */}
        <circle
          cx="28"
          cy="20"
          r="8"
          stroke="currentColor"
          strokeWidth="4.5"
          fill="transparent"
          className="text-slate-800 dark:text-slate-200"
        />
        {/* Bottom-Left Hollow Circle */}
        <circle
          cx="28"
          cy="106"
          r="8"
          stroke="currentColor"
          strokeWidth="4.5"
          fill="transparent"
          className="text-slate-800 dark:text-slate-200"
        />
        {/* Bottom-Right Solid Emerald Node */}
        <circle
          cx="94"
          cy="106"
          r="9"
          fill="#10B981"
          className="meridian-node-pulse"
          style={{ animationDelay: '320ms' }}
        />
        {/* Center Solid Cobalt Node */}
        <circle
          cx="62"
          cy="70"
          r="9"
          fill="#2563EB"
          className="meridian-node-pulse"
        />
      </svg>
    </div>
  );
}

export function MeridianLoader({
  variant = 'fullscreen',
  status,
  tagline = 'Engineering intelligence. Building trust.',
  progress,
  delayMs = 150,
  error = null,
  onRetry,
  className,
}: MeridianLoaderProps) {
  const [visible, setVisible] = React.useState(delayMs <= 0 || Boolean(error));

  React.useEffect(() => {
    if (error || delayMs <= 0) {
      setVisible(true);
      return;
    }
    const timer = window.setTimeout(() => setVisible(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs, error]);

  const hasProgress =
    typeof progress === 'number' && Number.isFinite(progress) && progress >= 0 && progress <= 100;

  const containerClasses = cn(
    'relative flex items-center justify-center bg-canvas text-text-primary select-none overflow-hidden transition-opacity duration-normal ease-standard',
    variant === 'fullscreen'
      ? 'fixed inset-0 z-50 min-h-[100dvh] w-full px-6'
      : 'w-full min-h-[420px] rounded-lg border border-border-subtle px-6 py-12',
    visible ? 'opacity-100' : 'opacity-0 pointer-events-none',
    className
  );

  return (
    <div
      className={containerClasses}
      role={error ? 'alert' : 'status'}
      aria-live={error ? 'assertive' : 'polite'}
      aria-busy={!error}
      aria-label={error ? 'Loading failed' : status || 'Loading Meridian'}
    >
      {/* Subtle hairline engineering grid & calm radial depth */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        aria-hidden="true"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, var(--accent-subtle) 0%, transparent 55%), linear-gradient(to right, var(--border-subtle) 1px, transparent 1px), linear-gradient(to bottom, var(--border-subtle) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 48px 48px, 48px 48px',
          maskImage: 'radial-gradient(ellipse 68% 60% at 50% 46%, black 20%, transparent 80%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 68% 60% at 50% 46%, black 20%, transparent 80%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
        {error ? (
          <div className="w-full rounded-lg bg-surface border border-border-subtle p-6 shadow-popover space-y-4">
            <div className="mx-auto w-10 h-10 rounded-full bg-danger-subtle flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-danger" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-subhead font-semibold text-text-primary">
                Unable to initialize workspace
              </h2>
              <p className="text-dense text-text-secondary leading-relaxed">
                {error}
              </p>
            </div>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-md bg-accent text-on-accent text-dense font-medium hover:bg-accent-hover transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            )}
          </div>
        ) : (
          <>
            <AnimatedMeridianMark />

            <div className="mt-5 space-y-1.5">
              <h1 className="text-title-2 font-semibold tracking-tight text-text-primary">
                Meridian
              </h1>
              <p className="text-dense text-text-secondary">
                {tagline}
              </p>
            </div>

            {/* Progress or Indeterminate Track */}
            <div className="mt-6 w-52 sm:w-60">
              {hasProgress ? (
                <div
                  className="h-[2px] w-full rounded-full bg-border-subtle overflow-hidden"
                  role="progressbar"
                  aria-valuenow={Math.round(progress)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Initialization progress"
                >
                  <div
                    className="h-full bg-accent transition-[width] duration-normal ease-standard"
                    style={{ width: `${Math.round(progress)}%` }}
                  />
                </div>
              ) : (
                <div className="h-[2px] w-full rounded-full bg-border-subtle overflow-hidden relative">
                  <div className="meridian-indeterminate-bar absolute inset-y-0 left-0 w-1/2 rounded-full bg-accent" />
                </div>
              )}
            </div>

            {status && (
              <p className="mt-3 text-caption font-mono text-text-muted tracking-wide">
                {status}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function SectionSkeleton({
  rows = 3,
  className,
}: {
  rows?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border border-border-subtle bg-surface p-5 space-y-3 meridian-shimmer',
        className
      )}
      aria-busy="true"
      aria-label="Loading section"
    >
      <div className="h-4 w-40 rounded bg-elevated" />
      <div className="space-y-2 pt-1">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="h-3 rounded bg-elevated"
            style={{ width: `${Math.max(45, 92 - idx * 14)}%` }}
          />
        ))}
      </div>
    </div>
  );
}

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border border-border-subtle bg-surface p-4 space-y-2.5 meridian-shimmer',
        className
      )}
      aria-busy="true"
      aria-label="Loading card"
    >
      <div className="h-3 w-24 rounded bg-elevated" />
      <div className="h-6 w-16 rounded bg-elevated" />
      <div className="h-2.5 w-32 rounded bg-elevated" />
    </div>
  );
}
