'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Play, ShieldAlert, GitCommit, FileCode, Bot, UserCheck, CheckCircle2, Info, Eye } from 'lucide-react';
import { Button } from '@/components/primitives/Button';
import { useOffscreenPause } from './motion/useOffscreenPause';
import { ClaimBadge } from './ClaimBadge';

interface NodeData {
  id: string;
  label: string;
  sublabel: string;
  category: 'source' | 'evidence' | 'reasoning' | 'control' | 'planned';
  status: 'built' | 'planned';
  telemetry: string;
  x: number;
  y: number;
}

const NODES: NodeData[] = [
  {
    id: 'runtime',
    label: 'Production Service',
    sublabel: 'Payment Service',
    category: 'source',
    status: 'built',
    telemetry: 'Production exception captured at release commit a14b9f2',
    x: 80,
    y: 190,
  },
  {
    id: 'sentry',
    label: 'Telemetry Webhook',
    sublabel: 'DSN Ingress',
    category: 'source',
    status: 'built',
    telemetry: 'Authenticated error payload received via project DSN',
    x: 240,
    y: 110,
  },
  {
    id: 'datadog',
    label: 'Datadog Alert',
    sublabel: 'Connector',
    category: 'planned',
    status: 'planned',
    telemetry: 'Planned roadmap ingestion connector',
    x: 240,
    y: 270,
  },
  {
    id: 'correlator',
    label: 'Meridian Core',
    sublabel: 'Deduplication',
    category: 'evidence',
    status: 'built',
    telemetry: 'Crash signature fingerprint generated to filter duplicates',
    x: 430,
    y: 190,
  },
  {
    id: 'github_blame',
    label: 'GitHub GraphQL',
    sublabel: 'Blame @ Release',
    category: 'evidence',
    status: 'built',
    telemetry: 'GraphQL blame pinned to release commit a14b9f2 to locate author',
    x: 620,
    y: 100,
  },
  {
    id: 'diff_engine',
    label: 'Suspect Diff',
    sublabel: 'Commit Diff',
    category: 'evidence',
    status: 'built',
    telemetry: '- payload.get("token")\n+ payload["stripe_token"]',
    x: 620,
    y: 280,
  },
  {
    id: 'bounded_ai',
    label: 'Bounded AI',
    sublabel: 'Explanation only',
    category: 'reasoning',
    status: 'built',
    telemetry: 'Generates root-cause hypothesis and 3 verification checks without hallucinating facts',
    x: 810,
    y: 130,
  },
  {
    id: 'gitlab',
    label: 'GitLab / Bitbucket',
    sublabel: 'Git Hosts',
    category: 'planned',
    status: 'planned',
    telemetry: 'Planned roadmap blame connector',
    x: 810,
    y: 260,
  },
  {
    id: 'human_gate',
    label: 'Human Review Gate',
    sublabel: 'Approval required',
    category: 'control',
    status: 'built',
    telemetry: 'Review triage analysis and approve before issue creation',
    x: 990,
    y: 190,
  },
  {
    id: 'published',
    label: 'GitHub Issue',
    sublabel: 'Issue Created',
    category: 'control',
    status: 'built',
    telemetry: 'Actionable issue ready for engineer assignment with commit diff & checklist',
    x: 1140,
    y: 190,
  },
];

const EDGES = [
  { from: 'runtime', to: 'sentry', dashed: false },
  { from: 'runtime', to: 'datadog', dashed: true },
  { from: 'sentry', to: 'correlator', dashed: false },
  { from: 'datadog', to: 'correlator', dashed: true },
  { from: 'correlator', to: 'github_blame', dashed: false },
  { from: 'correlator', to: 'diff_engine', dashed: false },
  { from: 'github_blame', to: 'bounded_ai', dashed: false },
  { from: 'diff_engine', to: 'bounded_ai', dashed: false },
  { from: 'correlator', to: 'gitlab', dashed: true },
  { from: 'bounded_ai', to: 'human_gate', dashed: false },
  { from: 'human_gate', to: 'published', dashed: false },
];

export function HeroSection() {
  const { ref, inView, prefersReducedMotion } = useOffscreenPause<HTMLDivElement>();
  const [selectedNode, setSelectedNode] = React.useState<NodeData>(NODES[3]); // Default to Meridian Core
  const [hoveredNode, setHoveredNode] = React.useState<string | null>(null);

  const activeNode = hoveredNode ? NODES.find((n) => n.id === hoveredNode) || selectedNode : selectedNode;

  return (
    <section ref={ref} className="relative pt-12 sm:pt-16 pb-16 sm:pb-24 overflow-hidden border-b border-border-subtle">
      {/* Background radial accent glow */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 -z-10 w-[min(720px,90vw)] h-[400px] rounded-full bg-accent-subtle blur-[120px] opacity-70"
        aria-hidden="true"
      />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Headline & Subtitle */}
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-subtle border border-accent/25 text-accent text-caption font-mono font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            <span>It never changes your code • Nothing is published without approval</span>
          </div>

          <h1 className="text-title-1 sm:text-5xl sm:leading-[1.15] font-semibold text-primary tracking-tight">
            Every incident leaves footprints. Meridian follows them.
          </h1>

          <p className="text-subhead sm:text-title-3 text-text-secondary leading-relaxed max-w-2xl font-normal">
            Meridian turns millions of production error into an evidence-backed GitHub issue: the commit behind the failing line, a bounded AI explanation, and your approval. The AI explains. It never decides.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link href="/app/runs">
              <Button variant="primary" size="lg" className="shadow-xs">
                <span>Open dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <a href="#incident-replay">
              <Button variant="secondary" size="lg" className="shadow-xs">
                <Play className="w-4 h-4 fill-current" />
                <span>See an incident replay</span>
              </Button>
            </a>
          </div>
        </div>

        {/* Centrepiece: Investigation Graph SVG */}
        <div className="relative rounded-xl border border-border-subtle bg-surface/75 backdrop-blur-sm p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border-subtle">
            <div className="flex items-center gap-2.5">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-accent" />
              <h2 className="text-dense font-mono font-semibold text-primary uppercase tracking-wider">
                Autonomous Investigation Graph
              </h2>
            </div>
            <div className="flex items-center gap-3 text-caption font-mono text-text-muted">
              <span className="hidden sm:inline">Hover or tap any step to see what it does.</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface border border-border-subtle text-[11px]">
                <Eye className="w-3 h-3 text-accent" />
                <span>Interactive pipeline</span>
              </span>
            </div>
          </div>

          {/* SVG Canvas */}
          <div className="relative w-full overflow-x-auto pb-2 no-scrollbar">
            <svg
              viewBox="0 0 1240 380"
              className="w-full min-w-[960px] h-auto select-none font-sans"
              role="img"
              aria-label="Investigation Graph showing error flow from production service through Sentry, Meridian Core, GitHub Blame, Bounded AI to Human Approval"
            >
              <defs>
                {/* Glow Filter */}
                <filter id="hero-glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                {/* Animated traveling pulse gradients */}
                <linearGradient id="pulse-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.1" />
                  <stop offset="50%" stopColor="var(--accent)" stopOpacity="1" />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.1" />
                </linearGradient>
              </defs>

              {/* Edge Connectors */}
              {EDGES.map((edge, idx) => {
                const source = NODES.find((n) => n.id === edge.from)!;
                const target = NODES.find((n) => n.id === edge.to)!;
                const isHighlighted = hoveredNode === edge.from || hoveredNode === edge.to;

                // Curved Bezier calculation
                const dx = target.x - source.x;
                const pathD = `M ${source.x} ${source.y} C ${source.x + dx * 0.5} ${source.y}, ${source.x + dx * 0.5} ${target.y}, ${target.x} ${target.y}`;

                return (
                  <g key={`${edge.from}-${edge.to}`}>
                    {/* Background Connector */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke={isHighlighted ? 'var(--accent)' : 'var(--border-strong)'}
                      strokeWidth={isHighlighted ? 2 : 1.25}
                      strokeDasharray={edge.dashed ? '4 4' : undefined}
                      opacity={isHighlighted ? 1 : edge.dashed ? 0.45 : 0.65}
                      className="transition-colors duration-fast"
                    />

                    {/* Travelling Light Pulse (paused on reduced motion or off-screen) */}
                    {!prefersReducedMotion && inView && !edge.dashed && (
                      <circle r={isHighlighted ? 3 : 2} fill="var(--accent)" filter="url(#hero-glow)">
                        <animateMotion
                          path={pathD}
                          dur={`${2.4 + (idx % 3) * 0.4}s`}
                          repeatCount="indefinite"
                        />
                      </circle>
                    )}
                  </g>
                );
              })}

              {/* Nodes */}
              {NODES.map((node) => {
                const isSelected = activeNode.id === node.id;
                const isPlanned = node.status === 'planned';
                const isDraft = node.id === 'human_gate';

                const ringColor = isPlanned
                  ? 'var(--border-strong)'
                  : isDraft
                    ? 'var(--draft)'
                    : isSelected
                      ? 'var(--accent)'
                      : 'var(--border-strong)';

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    className="cursor-pointer group"
                    onClick={() => setSelectedNode(node)}
                    onMouseEnter={() => setHoveredNode(node.id)}
                    onMouseLeave={() => setHoveredNode(null)}
                    tabIndex={0}
                    role="button"
                    aria-label={`${node.label}: ${node.telemetry}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedNode(node);
                      }
                    }}
                  >
                    {/* Outer hover ring */}
                    <circle
                      r={isSelected ? 26 : 22}
                      fill="var(--bg-surface)"
                      stroke={ringColor}
                      strokeWidth={isSelected ? 2 : 1.25}
                      strokeDasharray={isPlanned ? '3 3' : undefined}
                      filter={isSelected && !isPlanned ? 'url(#hero-glow)' : undefined}
                      className="transition-all duration-fast"
                    />

                    {/* Inner core node */}
                    <circle
                      r={isSelected ? 8 : 6}
                      fill={
                        isPlanned
                          ? 'var(--border-strong)'
                          : isDraft
                            ? 'var(--draft)'
                            : isSelected
                              ? 'var(--accent)'
                              : 'var(--text-muted)'
                      }
                      className="transition-colors duration-fast"
                    />

                    {/* Node Label */}
                    <text
                      y={34}
                      textAnchor="middle"
                      className={`text-[12px] font-sans font-medium transition-colors ${isSelected ? 'fill-primary font-semibold' : 'fill-text-primary'
                        }`}
                    >
                      {node.label}
                    </text>

                    {/* Node Sublabel */}
                    <text
                      y={47}
                      textAnchor="middle"
                      className="text-[10px] font-mono fill-text-muted"
                    >
                      {isPlanned ? '[Planned]' : node.sublabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Step Detail Drawer */}
          <div className="p-4 rounded-md bg-canvas border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-caption uppercase tracking-wider text-text-muted">
                  Selected step:
                </span>
                <span className="font-mono text-dense font-semibold text-primary">{activeNode.label}</span>
                <ClaimBadge status={activeNode.status} />
              </div>
              <p className="text-caption text-text-secondary whitespace-pre-line">
                {activeNode.telemetry}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/docs/how-it-works"
                className="inline-flex items-center gap-1 text-caption font-medium text-accent hover:underline"
              >
                <span>Learn more</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
