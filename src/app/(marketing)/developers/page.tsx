import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Terminal, Radio, GitPullRequest, Activity } from 'lucide-react';
import { Button } from '@/components/primitives/Button';
import { CodeBlock } from '@/components/primitives/CodeBlock';

export const metadata = {
  title: 'Developers — Meridian Developer Platform',
  description: 'API reference, monitoring webhook ingestion, integration guides, and system status.',
};

export default function DevelopersHubPage() {
  const curlExample = `curl -X POST https://api.meridian.example.com/webhook/sentry \\
  -H "Content-Type: application/json" \\
  -H "sentry-hook-signature: \${HMAC_SHA256}" \\
  -d '{"event_id":"ea6811b4ff","message":"KeyError: stripe_token"}'`;

  const resources = [
    {
      title: 'Documentation & API',
      desc: 'Webhook schemas, signature verification, REST endpoints, and local replay CLI.',
      href: '/docs',
      icon: <Terminal className="w-4 h-4 text-accent" />,
      tag: 'Reference',
    },
    {
      title: 'Integrations',
      desc: 'Verified connections for Sentry, GitHub, and Slack, plus roadmap tracker connectors.',
      href: '/developers/integrations',
      icon: <Radio className="w-4 h-4 text-accent" />,
      tag: 'Connectors',
    },
    {
      title: 'Changelog',
      desc: 'Transparent release history and milestone log direct from repository commits.',
      href: '/developers/changelog',
      icon: <GitPullRequest className="w-4 h-4 text-accent" />,
      tag: 'Timeline',
    },
    {
      title: 'System Status',
      desc: 'Live health board checking backend service availability and gateway status.',
      href: '/developers/status',
      icon: <Activity className="w-4 h-4 text-accent" />,
      tag: 'Live Health',
    },
  ];

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-16">
      {/* Header */}
      <div className="space-y-4 max-w-2xl">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-accent-subtle text-accent font-mono text-caption font-medium border border-accent/20">
          <Terminal className="w-3.5 h-3.5" />
          <span>Developer Platform</span>
        </div>
        <h1 className="text-title-1 font-semibold text-primary tracking-tight">
          Developer Resources & API
        </h1>
        <p className="text-subhead text-text-secondary leading-relaxed">
          Meridian operates as deterministic developer infrastructure: webhook ingestion, GraphQL blame analysis, bounded LLM synthesis, and fine-grained GitHub token authentication.
        </p>
      </div>

      {/* Resource Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {resources.map((res) => (
          <Link
            key={res.title}
            href={res.href}
            className="group p-6 rounded-lg bg-surface border border-border-subtle hover:border-border-strong transition-all duration-fast space-y-4 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-sm bg-hover border border-border-subtle flex items-center justify-center">
                {res.icon}
              </div>
              <span className="text-[11px] font-mono text-text-muted uppercase tracking-wider">
                {res.tag}
              </span>
            </div>
            <div className="space-y-1">
              <h2 className="text-subhead font-semibold text-primary group-hover:text-accent transition-colors flex items-center gap-1.5">
                <span>{res.title}</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-fast" />
              </h2>
              <p className="text-dense text-text-secondary leading-relaxed">{res.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Ingest Code Snippet */}
      <div className="p-8 rounded-lg bg-surface border border-border-subtle space-y-4">
        <div className="space-y-1">
          <h2 className="text-title-3 font-semibold text-primary">Inbound Webhook Verification</h2>
          <p className="text-dense text-text-secondary">
            Inbound alerts are cryptographically verified via HMAC-SHA256 signatures before background triage begins.
          </p>
        </div>
        <CodeBlock code={curlExample} language="bash" />
      </div>
    </div>
  );
}
