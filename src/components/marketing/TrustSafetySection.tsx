'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Lock,
  Eye,
  CheckCircle2,
  XCircle,
  Key,
  Users,
  FileText,
  ArrowRight,
  AlertTriangle,
  Terminal,
} from 'lucide-react';
import { getClaim, getClaimsByCategory } from '@/lib/claims';
import { ClaimBadge } from '@/components/marketing/ClaimBadge';
import { cn } from '@/lib/utils';
import { useOffscreenPause } from './motion/useOffscreenPause';

export function TrustSafetySection() {
  const { ref, inView } = useOffscreenPause<HTMLDivElement>({ threshold: 0.1 });
  const securityClaims = getClaimsByCategory('security');

  return (
    <section
      ref={ref}
      id="trust-safety"
      aria-label="Trust and Safety Architecture"
      className="py-16 sm:py-24 border-b border-border-subtle bg-surface/20 relative"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-border-subtle/70">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-accent bg-accent-subtle border border-accent/20">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Governance & Security</span>
            </div>
            <h2 className="text-title-1 font-semibold text-primary tracking-tight">
              Safety by construction, not by prompt
            </h2>
            <p className="text-body text-text-secondary">
              Production environments cannot tolerate autonomous bots executing arbitrary commands. Meridian enforces strict architectural boundaries at every layer.
            </p>
          </div>

          <Link
            href="/docs/configuration"
            className="inline-flex items-center gap-1.5 text-dense font-medium text-accent hover:underline self-start md:self-auto shrink-0"
          >
            <span>Review Token Scopes</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Comparison: Black Box Bot vs Bounded Meridian */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Autonomous Bots (The Risk) */}
          <div className="p-6 rounded-xl border border-error/20 bg-error/5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-error/20">
              <div className="flex items-center gap-2 text-error">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-subhead font-semibold">Autonomous &quot;Auto-Fix&quot; Bots</h3>
              </div>
              <span className="text-[10px] font-mono uppercase font-bold text-error px-2 py-0.5 rounded bg-error/10 border border-error/20">
                High Operational Risk
              </span>
            </div>

            <ul className="space-y-3 text-dense text-text-secondary">
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                <span>Requires full repo write access, commit push rights, and CI trigger tokens.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                <span>Sends entire unredacted crash payloads and environment dumps directly to commercial LLM APIs.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                <span>Hallucinates false fix branches or opens unreviewed PRs directly touching production code.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <XCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                <span>Zero deterministic verification: relies purely on non-deterministic model confidence.</span>
              </li>
            </ul>
          </div>

          {/* Meridian Guarantee (The Standard) */}
          <div className="p-6 rounded-xl border border-success/30 bg-success/5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-success/20">
              <div className="flex items-center gap-2 text-success">
                <ShieldCheck className="w-5 h-5" />
                <h3 className="text-subhead font-semibold">Meridian Bounded Architecture</h3>
              </div>
              <span className="text-[10px] font-mono uppercase font-bold text-success px-2 py-0.5 rounded bg-success/10 border border-success/20">
                Zero Write Access
              </span>
            </div>

            <ul className="space-y-3 text-dense text-text-secondary">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span><strong>Zero file or code modification</strong>: Meridian never writes code, pushes commits, or touches branches.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span><strong>Regex credential redaction</strong>: Bearer tokens, Stripe keys, and secrets scrubbed in &lt; 0.1ms (measured: 0.011 - 0.022 ms in bench/results.md).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span><strong>Release SHA pinning</strong>: GraphQL blame query locked strictly to the deployed commit SHA.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                <span><strong>Mandatory human sign-off</strong>: Issues remain in draft state until reviewed and approved by an on-call engineer.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Trust & Safety Cards */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-caption font-mono uppercase tracking-wider text-text-muted">
              Security & Privacy Guarantees
            </h3>
            <span className="text-[11px] text-text-muted font-mono">
              Every capability is verified in production or clearly tagged as planned
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {securityClaims.map((claim) => {
              const isPlanned = claim.status === 'planned';
              return (
                <div
                  key={claim.id}
                  className={cn(
                    'p-4 rounded-lg border flex flex-col justify-between gap-3',
                    isPlanned
                      ? 'border-dashed border-border-strong bg-surface/30 opacity-80'
                      : 'border-border-subtle bg-surface/60'
                  )}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-text-primary">{claim.label}</span>
                      <ClaimBadge status={claim.status} showBuilt />
                    </div>
                    <p className="text-[12px] text-text-secondary leading-relaxed">
                      {claim.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-border-subtle/40 text-[11px] font-medium text-text-muted flex items-center justify-between">
                    <span className={isPlanned ? 'text-warning/80' : 'text-emerald-400/90'}>
                      {isPlanned ? 'Roadmap' : 'Verified'}
                    </span>
                    <Link href="/docs/security" className="text-accent hover:underline text-[11px]">
                      Learn more →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
