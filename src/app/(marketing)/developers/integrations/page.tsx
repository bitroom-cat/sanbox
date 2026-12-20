import * as React from 'react';
import Link from 'next/link';
import { Radio, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { getClaimsByCategory } from '@/lib/claims';
import { ClaimBadge } from '@/components/marketing/ClaimBadge';

export const metadata = {
  title: 'Integrations — Meridian Developer Platform',
  description: 'Connectors for monitoring tools, Git providers, and notification channels.',
};

export default function IntegrationsPage() {
  const integrations = getClaimsByCategory('integration');
  const builtIntegrations = integrations.filter((i) => i.status === 'built');
  const plannedIntegrations = integrations.filter((i) => i.status === 'planned');

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-12">
      {/* Header */}
      <div className="space-y-4 max-w-2xl">
        <Link
          href="/developers"
          className="inline-flex items-center gap-1.5 text-caption font-mono text-text-muted hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Developers Hub</span>
        </Link>
        <h1 className="text-title-1 font-semibold text-primary tracking-tight">
          Integrations & Connectors
        </h1>
        <p className="text-subhead text-text-secondary leading-relaxed">
          Verified connectors for error ingestion, version control blame, and team alerting. Every unverified tool is transparently marked as Planned.
        </p>
      </div>

      {/* Built Connectors */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-accent" />
          <h2 className="text-subhead font-semibold text-primary">Verified & Built Connectors</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {builtIntegrations.map((item) => (
            <div
              key={item.id}
              className="p-6 rounded-lg bg-surface border border-border-subtle space-y-3 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-subhead font-semibold text-primary">{item.label}</span>
                <ClaimBadge status={item.status} showBuilt />
              </div>
              <p className="text-dense text-text-secondary leading-relaxed">{item.description}</p>
              <div className="pt-2 border-t border-border-subtle flex items-center justify-between font-mono text-[11px] text-text-muted">
                <span className="text-emerald-400 font-medium">Production Ready</span>
                <Link href="/docs/slack-webhooks" className="text-accent hover:underline">
                  Docs →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Planned Connectors */}
      <div className="space-y-4 pt-6 border-t border-border-subtle">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full border border-dashed border-text-muted" />
          <h2 className="text-subhead font-semibold text-primary">Planned Connectors (Roadmap)</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {plannedIntegrations.map((item) => (
            <div
              key={item.id}
              className="p-6 rounded-lg bg-surface/40 border border-dashed border-border-strong space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-subhead font-medium text-text-secondary">{item.label}</span>
                <ClaimBadge status={item.status} />
              </div>
              <p className="text-dense text-text-muted leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
