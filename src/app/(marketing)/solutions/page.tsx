import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Layers, ShieldCheck } from 'lucide-react';
import { ClaimBadge } from '@/components/marketing/ClaimBadge';

export const metadata = {
  title: 'Solutions — Meridian Developer Platform',
  description: 'Incident triage and regression detection workflows, by use case and runtime framework.',
};

export default function SolutionsIndexPage() {
  const useCases = [
    {
      slug: 'incident-triage',
      title: 'Incident Triage',
      desc: 'Connect production exception tracebacks directly to suspect commits at the deployed release SHA.',
      status: 'built' as const,
      tag: 'Core Pipeline',
    },
    {
      slug: 'regression-detection',
      title: 'Regression Detection',
      desc: 'Recognize previously resolved error fingerprints recurring in new releases and flag them as regressions.',
      status: 'built' as const,
      tag: 'Fingerprinting',
    },
    {
      slug: 'post-mortem-drafting',
      title: 'Post-Mortem Drafting',
      desc: 'Automated synthesis of incident timeline, suspect commits, and pull requests into markdown retrospectives.',
      status: 'planned' as const,
      tag: 'Roadmap',
    },
    {
      slug: 'itsm-automation',
      title: 'ITSM Automation',
      desc: 'Bi-directional sync and evidence forwarding into enterprise Jira and ServiceNow ticket queues.',
      status: 'planned' as const,
      tag: 'Roadmap',
    },
  ];

  const frameworks = [
    {
      slug: 'python-flask',
      name: 'Python (Flask / FastAPI / Django)',
      status: 'tested',
      desc: 'Fully verified with demo app fixtures. Multi-line traceback parsing, in-app frame detection, container path stripping.',
    },
    {
      slug: 'nodejs-typescript',
      name: 'Node.js & TypeScript',
      status: 'untested',
      desc: 'V8 stacktrace parsing and source-map alignment. Untested on live production fixtures.',
    },
    {
      slug: 'go-runtimes',
      name: 'Go',
      status: 'untested',
      desc: 'Goroutine panic stack parsing. Untested on live production fixtures.',
    },
    {
      slug: 'jvm-java',
      name: 'Java / JVM',
      status: 'untested',
      desc: 'Nested cause exception analysis. Untested on live production fixtures.',
    },
  ];

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-16">
      {/* Header */}
      <div className="space-y-4 max-w-2xl">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-accent-subtle text-accent font-mono text-caption font-medium border border-accent/20">
          <Layers className="w-3.5 h-3.5" />
          <span>Workflows & Runtimes</span>
        </div>
        <h1 className="text-title-1 font-semibold text-primary tracking-tight">
          Solutions by Use Case & Framework
        </h1>
        <p className="text-subhead text-text-secondary leading-relaxed">
          Meridian accelerates root-cause discovery across backend services. Read honest capabilities and boundaries before integrating into your on-call workflow.
        </p>
      </div>

      {/* Group 1: By Use Case */}
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-title-3 font-semibold text-primary">By Use Case</h2>
          <p className="text-dense text-text-secondary">Explore specific engineering workflows supported by deterministic triage.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {useCases.map((uc) => (
            <Link
              key={uc.slug}
              href={`/solutions/${uc.slug}`}
              className={`p-6 rounded-lg transition-all duration-fast space-y-4 shadow-xs group ${
                uc.status === 'built'
                  ? 'bg-surface border border-border-subtle hover:border-border-strong'
                  : 'bg-surface/40 border border-dashed border-border-strong hover:border-border-subtle'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-text-muted uppercase tracking-wider">
                  {uc.tag}
                </span>
                <ClaimBadge status={uc.status} showBuilt />
              </div>
              <div className="space-y-1">
                <h3 className="text-subhead font-semibold text-primary group-hover:text-accent transition-colors flex items-center gap-1.5">
                  <span>{uc.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-fast" />
                </h3>
                <p className="text-dense text-text-secondary leading-relaxed">{uc.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Group 2: By Framework */}
      <div className="space-y-6 pt-6 border-t border-border-subtle">
        <div className="space-y-1">
          <h2 className="text-title-3 font-semibold text-primary">By Runtime & Framework</h2>
          <p className="text-dense text-text-secondary">
            Only runtimes with verified end-to-end fixtures are marked Tested. All others are marked Untested.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {frameworks.map((fw) => (
            <Link
              key={fw.slug}
              href={`/solutions/${fw.slug}`}
              className={`p-6 rounded-lg transition-all duration-fast space-y-3 shadow-xs group ${
                fw.status === 'tested'
                  ? 'bg-surface border border-border-subtle hover:border-border-strong'
                  : 'bg-surface/40 border border-dashed border-border-strong hover:border-border-subtle'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-subhead font-semibold text-primary group-hover:text-accent transition-colors">
                  {fw.name}
                </span>
                <span
                  className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium uppercase tracking-wide border ${
                    fw.status === 'tested'
                      ? 'border-accent/30 text-accent bg-accent-subtle'
                      : 'border-dashed border-border-strong text-text-muted bg-surface/50'
                  }`}
                >
                  {fw.status === 'tested' ? 'Tested' : 'Untested'}
                </span>
              </div>
              <p className="text-dense text-text-secondary leading-relaxed">{fw.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
