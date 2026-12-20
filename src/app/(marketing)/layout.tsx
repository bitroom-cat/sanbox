import * as React from 'react';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { AsciiFooterSection } from '@/components/landing/AsciiFooterSection';

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-primary overflow-x-clip selection:bg-accent-subtle selection:text-accent">
      {/* Accessible skip-to-content link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3.5 focus:py-1.5 focus:bg-surface focus:border focus:border-border-strong focus:rounded-sm focus:text-dense focus:font-medium focus:text-primary focus:shadow-popover focus:outline-none focus:ring-2 focus:ring-focus-ring"
      >
        Skip to main content
      </a>

      <MarketingHeader />

      <main id="main-content" className="flex-1 w-full max-w-full overflow-x-clip">
        {children}
      </main>

      <AsciiFooterSection />
    </div>
  );
}
