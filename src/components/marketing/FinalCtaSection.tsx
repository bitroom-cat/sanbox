'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Terminal,
  ArrowRight,
  Copy,
  Check,
  BookOpen,
  Server,
  Activity,
  Layers,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOffscreenPause } from './motion/useOffscreenPause';

export function FinalCtaSection() {
  const [copied, setCopied] = React.useState(false);
  const { ref, inView } = useOffscreenPause<HTMLDivElement>({ threshold: 0.1 });

  const terminalCmd = 'pip install sentry-sdk';

  const handleCopy = () => {
    navigator.clipboard.writeText(terminalCmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      ref={ref}
      id="final-cta"
      aria-label="Get Started with Meridian"
      className="py-20 sm:py-28 bg-canvas border-b border-border-subtle relative overflow-hidden"
    >
      {/* Subtle background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-accent/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-accent bg-accent-subtle border border-accent/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Developer-First Deployment</span>
          </div>

          <h2 className="text-title-1 sm:text-4xl font-semibold text-primary tracking-tight">
            Stop guessing root causes in production
          </h2>

          <p className="text-body sm:text-subhead text-text-secondary leading-relaxed">
            Correlate crashes to suspect commits at release SHA. Route your microservice telemetry webhook or run offline replay locally.
          </p>
        </div>

        {/* Terminal Quickstart Card */}
        <div className="max-w-2xl mx-auto rounded-xl border border-border-strong bg-surface/90 shadow-2xl overflow-hidden">
          <div className="px-4 py-2.5 bg-surface border-b border-border-subtle flex items-center justify-between text-caption font-mono text-text-muted">
            <div className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-accent" />
              <span>terminal — local replay cli</span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors focus:outline-none"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-success" />
                  <span className="text-success font-semibold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy command</span>
                </>
              )}
            </button>
          </div>

          <div className="p-4 bg-canvas/80 font-mono text-xs sm:text-dense overflow-x-auto text-text-primary flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-accent select-none">$</span>
              <span className="truncate">{terminalCmd}</span>
            </div>
            <span className="text-text-muted text-[11px] shrink-0 select-none"># 0 API calls</span>
          </div>
        </div>

        {/* Action Button Row */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            href="/app/overview"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-canvas font-semibold text-dense hover:bg-accent/90 transition-all shadow-md"
          >
            <span>Launch Operations Console</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/docs/quickstart"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-surface border border-border-subtle text-text-primary font-medium text-dense hover:bg-surface-raised hover:border-border-strong transition-all"
          >
            <BookOpen className="w-4 h-4 text-text-muted" />
            <span>Read Quickstart Guide</span>
          </Link>

          <Link
            href="/developers/integrations"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-surface border border-border-subtle text-text-primary font-medium text-dense hover:bg-surface-raised hover:border-border-strong transition-all"
          >
            <Layers className="w-4 h-4 text-text-muted" />
            <span>View Integrations</span>
          </Link>
        </div>

        {/* Operational Status Pill */}
        <div className="flex items-center justify-center pt-2">
          <Link
            href="/developers/status"
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-caption font-mono text-text-muted hover:text-text-primary bg-surface/60 border border-border-subtle transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span>All Core Services Operational</span>
            <span className="text-border-strong">•</span>
            <span className="text-accent hover:underline">System Status</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
