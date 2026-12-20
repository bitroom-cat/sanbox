import * as React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export interface LogoProps {
  className?: string;
  href?: string;
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function MeridianMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#6D28D9" />
      <path d="M18 46V18h6.5l7.5 13 7.5-13H46v28h-6V29l-8 13.5L24 29v17h-6z" fill="#FFFFFF" />
    </svg>
  );
}

export function Logo({ className, href = '/', showWordmark = true, size = 'md' }: LogoProps) {
  const iconSizeClass = size === 'lg' ? 'w-8 h-8' : size === 'sm' ? 'w-5 h-5' : 'w-6 h-6';
  const logoHeightPx = size === 'lg' ? 30 : size === 'sm' ? 20 : 25;
  const logoHeightClass =
    size === 'lg'
      ? 'h-[30px] max-h-[30px]'
      : size === 'sm'
      ? 'h-[20px] max-h-[20px]'
      : 'h-[25px] max-h-[25px]';

  const content = (
    <span className={cn('inline-flex items-center gap-2 select-none group', className)}>
      {showWordmark ? (
        <span className="relative flex items-center shrink-0">
          {/* Light Theme Logo */}
          <img
            src="/brand/meridian-logo.svg"
            alt="Meridian"
            width={Math.round(logoHeightPx * 3.935)}
            height={logoHeightPx}
            style={{ height: `${logoHeightPx}px`, width: 'auto' }}
            className={cn(
              'w-auto object-contain shrink-0 block dark:hidden transition-transform duration-150 group-hover:scale-[1.02]',
              logoHeightClass
            )}
          />
          {/* Dark Theme Logo */}
          <img
            src="/brand/meridian-logo-dark.svg"
            alt="Meridian"
            width={Math.round(logoHeightPx * 3.935)}
            height={logoHeightPx}
            style={{ height: `${logoHeightPx}px`, width: 'auto' }}
            className={cn(
              'w-auto object-contain shrink-0 hidden dark:block transition-transform duration-150 group-hover:scale-[1.02]',
              logoHeightClass
            )}
          />
        </span>
      ) : (
        <span
          className={cn(
            'relative flex items-center justify-center p-0.5 rounded transition-transform duration-150 group-hover:scale-105 shrink-0',
            iconSizeClass
          )}
        >
          <MeridianMark className="w-full h-full" />
        </span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:rounded-xs"
      >
        {content}
      </Link>
    );
  }

  return content;
}

