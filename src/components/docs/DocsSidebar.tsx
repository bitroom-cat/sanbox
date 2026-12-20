'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DOC_NAV } from '@/lib/docs';
import { cn } from '@/lib/utils';
import { BookOpen } from 'lucide-react';

export function DocsSidebar() {
  const pathname = usePathname();

  return (
    <nav aria-label="Documentation sections" className="space-y-6">
      {/* Brand link */}
      <Link
        href="/docs"
        className="flex items-center gap-2 text-caption font-mono font-semibold text-text-muted uppercase tracking-[0.05em] hover:text-primary transition-colors"
      >
        <BookOpen className="w-3.5 h-3.5 text-accent" aria-hidden />
        Documentation
      </Link>

      {DOC_NAV.map((group) => (
        <div key={group.label} className="space-y-0.5">
          <p className="px-2 py-1 text-[10px] font-mono uppercase tracking-[0.08em] text-text-muted font-semibold">
            {group.label}
          </p>
          {group.items.map((item) => {
            const href = `/docs/${item.slug}`;
            const isActive = pathname === href;
            return (
              <Link
                key={item.slug}
                href={href}
                className={cn(
                  'block px-2 py-1.5 rounded-sm text-dense transition-colors duration-fast',
                  isActive
                    ? 'bg-accent-subtle text-accent font-semibold'
                    : 'text-text-secondary hover:text-primary hover:bg-hover'
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.title}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
