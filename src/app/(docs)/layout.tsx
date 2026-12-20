import * as React from 'react';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { MarketingFooter } from '@/components/marketing/MarketingFooter';
import { DocsSidebar } from '@/components/docs/DocsSidebar';

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-primary selection:bg-accent-subtle selection:text-accent">
      {/* Skip to content */}
      <a
        href="#docs-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3.5 focus:py-1.5 focus:bg-surface focus:border focus:border-border-strong focus:rounded-sm focus:text-dense focus:font-medium focus:text-primary focus:outline-none focus:ring-2 focus:ring-focus-ring"
      >
        Skip to content
      </a>

      <MarketingHeader />

      {/* Docs two-column layout */}
      <div className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-0 min-h-[calc(100vh-3.5rem-4rem)]">
          {/* Sidebar */}
          <aside
            aria-label="Docs navigation"
            className="hidden md:flex flex-col w-56 shrink-0 border-r border-border-subtle py-8 pr-6"
          >
            <DocsSidebar />
          </aside>

          {/* Content */}
          <main
            id="docs-content"
            className="flex-1 min-w-0 py-10 md:pl-10 max-w-[760px]"
          >
            {children}
          </main>
        </div>
      </div>

      <MarketingFooter />
    </div>
  );
}
