'use client';

import * as React from 'react';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { useTheme } from '@/components/ThemeProvider';
import { Sun, Moon, ArrowUpRight } from 'lucide-react';

export function MarketingFooter() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const columns: {
    title: string;
    links: { label: string; href: string; external?: boolean }[];
  }[] = [
    {
      title: 'Platform',
      links: [
        { label: 'Incident Triage', href: '/solutions/incident-triage' },
        { label: 'Regression Detection', href: '/solutions/regression-detection' },
        { label: 'All Solutions', href: '/solutions' },
        { label: 'Pricing & Estimator', href: '/pricing' },
      ],
    },
    {
      title: 'Developers',
      links: [
        { label: 'Developer Hub', href: '/developers' },
        { label: 'Integrations', href: '/developers/integrations' },
        { label: 'Changelog', href: '/developers/changelog' },
        { label: 'System Status', href: '/developers/status' },
      ],
    },
    {
      title: 'Resources',
      links: [
        { label: 'Documentation', href: '/docs' },
        { label: 'Quickstart Guide', href: '/docs/quickstart' },
        { label: 'System Architecture', href: '/docs/architecture' },
        { label: 'Security & Control', href: '/docs/architecture' },
      ],
    },
    {
      title: 'Product',
      links: [
        { label: 'Sign in', href: '/login' },
        { label: 'Incident Runs', href: '/app/runs' },
        { label: 'Connection Health', href: '/app/connections' },
        { label: 'Triage Settings', href: '/app/settings' },
      ],
    },
  ];

  return (
    <footer className="w-full bg-canvas border-t border-border-subtle pt-14 pb-12 transition-colors">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Top: Brand info + 4 Link Columns */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 space-y-4">
            <Logo href="/" />
            <p className="text-dense text-text-secondary max-w-sm leading-relaxed">
              Autonomous incident triage that traces production errors to suspect release commits, explains findings with bounded AI, and drafts GitHub issues for human sign-off.
            </p>
            <div className="pt-1 flex items-center gap-3">
              {mounted && (
                <button
                  type="button"
                  onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                  className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-surface border border-border-subtle text-caption text-text-secondary hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                  aria-label="Toggle visual theme"
                >
                  {resolvedTheme === 'dark' ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-warning" />
                      <span>Theme: Dark</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-info" />
                      <span>Theme: Light</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* 4 Navigation Columns */}
          {columns.map((col) => (
            <div key={col.title} className="space-y-3">
              <h3 className="text-caption font-mono uppercase tracking-[0.06em] text-text-muted font-medium">
                {col.title}
              </h3>
              <ul className="space-y-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-caption text-text-secondary hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="w-3 h-3 text-text-muted" />
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-caption text-text-secondary hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar: Name origin, license, disclaimer */}
        <div className="pt-8 border-t border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-caption text-text-muted">
          <p className="max-w-xl">
            <span className="font-semibold text-text-secondary">Footprint:</span> <em>meridians</em> is Greek for trace or footprint. Every bug leaves a trace in version history; Meridian follows it.
          </p>
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span>MIT License</span>
            <span>•</span>
            <span>WCC Launchpad 30</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
