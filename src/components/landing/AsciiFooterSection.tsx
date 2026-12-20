'use client';

import * as React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

// Lazy-load the ASCII Wordmark so it never blocks initial paint
const AsciiWordmark = dynamic(
  () => import('./AsciiWordmark').then((mod) => mod.AsciiWordmark),
  { ssr: false }
);

export function AsciiFooterSection() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    product: [
      { label: 'Incident Runs', href: '/app/runs' },
      { label: 'Projects & Fleet', href: '/app/projects' },
      { label: 'Connections & DSN', href: '/app/connections' },
      { label: 'Settings & Policy', href: '/app/settings' },
    ],
    developers: [
      { label: 'Developer Hub', href: '/developers' },
      { label: 'Integrations & Webhooks', href: '/developers/integrations' },
      { label: 'Changelog', href: '/developers/changelog' },
      { label: 'System Status', href: '/developers/status' },
    ],
    resources: [
      { label: 'Documentation', href: '/docs' },
      { label: 'Quickstart Guide', href: '/docs/quickstart' },
      { label: 'System Architecture', href: '/docs/architecture' },
      { label: 'Security Guarantees', href: '/docs/architecture' },
    ],
  };

  return (
    <footer className="relative w-full bg-canvas border-t border-border-subtle pt-12 pb-16 overflow-hidden">
      {/* Top Edge Gradient Mask to smoothly transition from page content */}
      <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-canvas via-canvas/80 to-transparent pointer-events-none z-20" />

      {/* 1. SLIM CTA ROW ABOVE WORDMARK */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 mb-8 relative z-20">
        <div className="p-4 sm:p-5 rounded-2xl border border-white/10 dark:border-white/5 bg-surface/60 backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-2.5 text-center sm:text-left">
            <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
            <span className="text-dense font-medium text-text-primary">
              Every incident leaves footprints.
            </span>
            <span className="hidden md:inline text-text-muted text-caption">
              — Trace them back to the source commit in seconds.
            </span>
          </div>

          <Link
            href="/app/runs"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-semibold text-caption shadow-sm hover:shadow-pink-500/20 transition-all active:scale-95 shrink-0"
          >
            <span>Open dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 2. THE GIANT ASCII-FILL WORDMARK */}
      <div className="relative w-full overflow-hidden my-4">
        <AsciiWordmark />
      </div>

      {/* 3. MINIMAL FOOTER LINK COLUMNS & LEGAL ROW */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 border-t border-border-subtle/60 relative z-20 space-y-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand Col */}
          <div className="col-span-2 md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-title-3 font-bold text-text-primary tracking-wider">
                meridian
              </span>
            </div>
            <p className="text-caption text-text-secondary leading-relaxed max-w-xs">
              Autonomous incident triage correlating production crashes to release git history with mandatory human sign-off.
            </p>
          </div>

          {/* Product Col */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
              Product
            </h4>
            <ul className="space-y-2 text-caption">
              {footerLinks.product.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-text-secondary hover:text-pink-400 transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Developers Col */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
              Developers
            </h4>
            <ul className="space-y-2 text-caption">
              {footerLinks.developers.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-text-secondary hover:text-pink-400 transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Col */}
          <div className="space-y-3">
            <h4 className="text-[11px] font-mono uppercase tracking-wider text-text-muted font-semibold">
              Resources
            </h4>
            <ul className="space-y-2 text-caption">
              {footerLinks.resources.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-text-secondary hover:text-pink-400 transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Status Row */}
        <div className="pt-6 border-t border-border-subtle/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono text-text-muted">
          <div className="flex items-center gap-3">
            <Link
              href="/developers/status"
              className="inline-flex items-center gap-1.5 hover:text-text-primary transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>All Systems Operational</span>
            </Link>
            <span>•</span>
            <span>MIT License</span>
          </div>

          <div>
            &copy; {currentYear} Meridian Inc. Zero code write permissions by default.
          </div>
        </div>
      </div>
    </footer>
  );
}
