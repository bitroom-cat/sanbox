'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Code2,
  Filter,
  GitBranch,
  Brain,
  Zap,
  Lock,
  FileCheck2,
  Terminal,
  FileText,
  Bot,
  Layers,
  ArrowRight,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { getClaim, Claim } from '@/lib/claims';
import { ClaimBadge } from '@/components/marketing/ClaimBadge';
import { cn } from '@/lib/utils';
import { useOffscreenPause } from './motion/useOffscreenPause';

interface BentoCardConfig {
  claimId: string;
  icon: React.ElementType;
  colSpan: string; // Tailwind grid span
  codeSnippet?: string;
  docLink?: string;
}

const BENTO_CONFIGS: BentoCardConfig[] = [
  {
    claimId: 'stack_parser',
    icon: Code2,
    colSpan: 'md:col-span-2 lg:col-span-2',
    codeSnippet: 'strip_container_prefix(frame.path) -> "src/payments/service.py"',
    docLink: '/docs/how-it-works',
  },
  {
    claimId: 'duplicate_filter',
    icon: Filter,
    colSpan: 'md:col-span-1 lg:col-span-1',
    codeSnippet: 'sha256(f"{type}:{path}:{line}").hexdigest()',
    docLink: '/solutions/regression-detection',
  },
  {
    claimId: 'blame_correlator',
    icon: GitBranch,
    colSpan: 'md:col-span-1 lg:col-span-1',
    codeSnippet: 'query BlameAtSHA($sha: GitObjectID!) { commit(oid: $sha) }',
    docLink: '/docs/github-token',
  },
  {
    claimId: 'bounded_explainer',
    icon: Brain,
    colSpan: 'md:col-span-2 lg:col-span-2',
    codeSnippet: 'class ExplanationOutput(BaseModel):\n  domain: str\n  hypothesis: str\n  checks: list[str]',
    docLink: '/solutions/incident-triage',
  },
  {
    claimId: 'secret_redactor',
    icon: Lock,
    colSpan: 'md:col-span-1 lg:col-span-1',
    codeSnippet: 're.sub(r"(sk_live_[a-zA-Z0-9]+)", "[REDACTED_STRIPE]", raw)',
    docLink: '/docs/how-it-works',
  },
  {
    claimId: 'severity_rules',
    icon: Zap,
    colSpan: 'md:col-span-1 lg:col-span-1',
    codeSnippet: 'if users >= 50 and events >= 100:\n    return "P1-Critical"',
    docLink: '/app/settings',
  },
  {
    claimId: 'issue_publisher',
    icon: FileCheck2,
    colSpan: 'md:col-span-1 lg:col-span-1',
    codeSnippet: 'gh.issues.create(title=f"[{sev}] {title}", body=markdown)',
    docLink: '/developers/integrations',
  },
  {
    claimId: 'offline_replay',
    icon: Terminal,
    colSpan: 'md:col-span-1 lg:col-span-1',
    codeSnippet: 'python -m meridian replay --fixture samples/zerodiv.json',
    docLink: '/docs/quickstart',
  },
  // Planned Roadmap items
  {
    claimId: 'post_mortem_draft',
    icon: FileText,
    colSpan: 'md:col-span-1 lg:col-span-1',
    docLink: '/developers/changelog',
  },
  {
    claimId: 'coding_agent_handoff',
    icon: Bot,
    colSpan: 'md:col-span-1 lg:col-span-1',
    docLink: '/developers/changelog',
  },
];

export function ModulesBentoSection() {
  const { ref, inView } = useOffscreenPause<HTMLDivElement>({ threshold: 0.1 });

  return (
    <section
      ref={ref}
      id="modules-bento"
      aria-label="Engine Modules Architecture"
      className="py-16 sm:py-24 border-b border-border-subtle bg-canvas relative"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-border-subtle/70">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-accent bg-accent-subtle border border-accent/20">
              <Layers className="w-3.5 h-3.5" />
              <span>Modular Architecture</span>
            </div>
            <h2 className="text-title-1 font-semibold text-primary tracking-tight">
              Discrete, verifiable engine modules
            </h2>
            <p className="text-body text-text-secondary">
              Every step of incident correlation is handled by a standalone, testable component backed by repo source code or explicitly marked as planned.
            </p>
          </div>

          <Link
            href="/docs/how-it-works"
            className="inline-flex items-center gap-1.5 text-dense font-medium text-accent hover:underline self-start md:self-auto shrink-0"
          >
            <span>Read Architecture Docs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {BENTO_CONFIGS.map((cfg) => {
            const claim = getClaim(cfg.claimId);
            if (!claim) return null;

            const isPlanned = claim.status === 'planned';
            const Icon = cfg.icon;

            return (
              <div
                key={cfg.claimId}
                className={cn(
                  'group p-5 rounded-xl border transition-all duration-200 flex flex-col justify-between gap-4 relative overflow-hidden',
                  cfg.colSpan,
                  isPlanned
                    ? 'border-dashed border-border-strong bg-surface/30 opacity-80 hover:opacity-100'
                    : 'border-border-subtle bg-surface/60 hover:bg-surface hover:border-border-strong hover:shadow-md'
                )}
              >
                {/* Header: Icon, Title, ClaimBadge */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={cn(
                        'p-2 rounded-lg border text-accent transition-colors',
                        isPlanned
                          ? 'bg-canvas border-dashed border-border-strong'
                          : 'bg-canvas border-border-subtle group-hover:border-accent/30'
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <ClaimBadge status={claim.status} showBuilt />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-subhead font-semibold text-primary">{claim.label}</h3>
                    <p className="text-dense text-text-secondary leading-relaxed">
                      {claim.description}
                    </p>
                  </div>
                </div>

                {/* Code snippet if built */}
                {cfg.codeSnippet && !isPlanned && (
                  <div className="rounded-md bg-canvas/90 border border-border-subtle/80 p-2.5 font-mono text-[11px] text-text-muted overflow-x-auto">
                    <code className="text-accent/90">{cfg.codeSnippet}</code>
                  </div>
                )}

                {/* Footer: Status & Link */}
                <div className="pt-2 border-t border-border-subtle/40 flex items-center justify-between text-[11px] font-mono">
                  <span className={cn(isPlanned ? 'text-warning/90' : 'text-success/90', 'flex items-center gap-1.5')}>
                    <span className={cn('w-1.5 h-1.5 rounded-full', isPlanned ? 'bg-warning' : 'bg-success')} />
                    <span>{isPlanned ? 'Planned' : 'Built & Ready'}</span>
                  </span>

                  {cfg.docLink && (
                    <Link
                      href={cfg.docLink}
                      className="inline-flex items-center gap-1 text-accent font-medium hover:underline shrink-0"
                    >
                      <span>Documentation</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
