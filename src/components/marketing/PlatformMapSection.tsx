'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  GitBranch,
  Brain,
  FileCheck2,
  Terminal,
  ArrowRight,
  ExternalLink,
  Code2,
  Lock,
  Zap,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Search,
  Sparkles,
  Layers,
  Filter,
} from 'lucide-react';
import { getClaim } from '@/lib/claims';
import { INVESTIGATION_STEPS } from '@/content/investigation-steps';
import { ClaimBadge } from '@/components/marketing/ClaimBadge';
import { cn } from '@/lib/utils';
import { useOffscreenPause } from './motion/useOffscreenPause';

interface MapNode {
  id: string;
  claimId: string;
  stage: 'ingest' | 'hygiene' | 'forensics' | 'reasoning' | 'dispatch';
  title: string;
  subtitle: string;
  icon: React.ElementType;
  route: string;
  routeLabel: string;
  connections: string[]; // target node ids
  col: number; // 0 to 4
  row: number; // 0 to 2
  telemetry: {
    label: string;
    value: string;
    type: 'metric' | 'code' | 'rule';
  }[];
}

const NODES: MapNode[] = [
  {
    id: 'node-webhook',
    claimId: 'safety_signed_webhooks',
    stage: 'ingest',
    title: 'Telemetry Ingress Webhook',
    subtitle: 'Project DSN & Native Webhook',
    icon: ShieldCheck,
    route: '/docs/connect-sentry',
    routeLabel: 'Ingress Webhook Docs',
    connections: ['node-dedupe', 'node-redact'],
    col: 0,
    row: 1,
    telemetry: [
      { label: 'Endpoints', value: '/api/v1/telemetry/ingest & DSN', type: 'code' },
      { label: 'Perimeter', value: '8-layer edge security guard', type: 'rule' },
    ],
  },
  {
    id: 'node-dedupe',
    claimId: 'duplicate_filter',
    stage: 'hygiene',
    title: 'Deterministic Deduplicator',
    subtitle: 'SHA-256 fingerprint collision filter',
    icon: Filter,
    route: '/solutions/regression-detection',
    routeLabel: 'Regression Docs',
    connections: ['node-parser'],
    col: 1,
    row: 0,
    telemetry: [
      { label: 'Fingerprint', value: 'sha256(exc_type + path + line)', type: 'code' },
      { label: 'Interval', value: '15-minute sliding window', type: 'metric' },
    ],
  },
  {
    id: 'node-redact',
    claimId: 'secret_redactor',
    stage: 'hygiene',
    title: 'Secret Redaction Engine',
    subtitle: 'Bearer tokens & keys scrubbed',
    icon: Lock,
    route: '/docs/how-it-works',
    routeLabel: 'Pipeline Security',
    connections: ['node-parser'],
    col: 1,
    row: 2,
    telemetry: [
      { label: 'Scanned patterns', value: 'JWT, Bearer, AWS, Stripe sk_', type: 'rule' },
      { label: 'Latency budget', value: '< 0.1ms synchronous scrubbing', type: 'metric' },
    ],
  },
  {
    id: 'node-parser',
    claimId: 'stack_parser',
    stage: 'forensics',
    title: 'In-App Frame Isolator',
    subtitle: 'Container strip + frame isolate',
    icon: Code2,
    route: '/docs/how-it-works',
    routeLabel: 'Parser Anatomy',
    connections: ['node-blame'],
    col: 2,
    row: 1,
    telemetry: [
      { label: 'Path prefix', value: 'Strip /app/ -> src/', type: 'rule' },
      { label: 'Frame filter', value: 'Bypass vendor site-packages', type: 'rule' },
    ],
  },
  {
    id: 'node-blame',
    claimId: 'blame_correlator',
    stage: 'forensics',
    title: 'Release SHA Blame Correlator',
    subtitle: 'GraphQL blame pinned at deployed SHA',
    icon: GitBranch,
    route: '/docs/github-token',
    routeLabel: 'GitHub Token Setup',
    connections: ['node-llm', 'node-gate1'],
    col: 3,
    row: 0,
    telemetry: [
      { label: 'Commit anchor', value: 'Target release SHA (f8c2b1a)', type: 'code' },
      { label: 'Diff budget', value: 'Capped to 6,000 characters', type: 'metric' },
    ],
  },
  {
    id: 'node-llm',
    claimId: 'bounded_explainer',
    stage: 'reasoning',
    title: 'Bounded AI Reasoning',
    subtitle: 'Strict read-only hypothesis & check',
    icon: Brain,
    route: '/solutions/incident-triage',
    routeLabel: 'Triage Solution',
    connections: ['node-gate2'],
    col: 3,
    row: 2,
    telemetry: [
      { label: 'Permissions', value: 'Zero write / Zero push access', type: 'rule' },
      { label: 'Output schema', value: 'Hypothesis + 3 verification steps', type: 'rule' },
    ],
  },
  {
    id: 'node-gate1',
    claimId: 'severity_rules',
    stage: 'hygiene',
    title: 'Gate 1 Arithmetic Severity',
    subtitle: 'Impact arithmetic without LLM drift',
    icon: Zap,
    route: '/app/settings',
    routeLabel: 'Threshold Settings',
    connections: ['node-gate2'],
    col: 4,
    row: 0,
    telemetry: [
      { label: 'Threshold', value: 'P1: >= 50 impacted users', type: 'rule' },
      { label: 'Evaluation', value: 'Deterministic integer arithmetic', type: 'metric' },
    ],
  },
  {
    id: 'node-gate2',
    claimId: 'safety_human_approval',
    stage: 'dispatch',
    title: 'Gate 2 Human Sign-off',
    subtitle: 'Engineer review prior to publication',
    icon: CheckCircle2,
    route: '/app/runs',
    routeLabel: 'Operations Runs',
    connections: ['node-dispatch'],
    col: 4,
    row: 1,
    telemetry: [
      { label: 'Governance', value: 'Draft state mandatory', type: 'rule' },
      { label: 'Override', value: 'Operator reject / manual publish', type: 'rule' },
    ],
  },
  {
    id: 'node-dispatch',
    claimId: 'issue_publisher',
    stage: 'dispatch',
    title: 'Issue & Alert Dispatch',
    subtitle: 'GitHub App / PAT draft & Slack card',
    icon: FileCheck2,
    route: '/developers/integrations',
    routeLabel: 'Integrations Hub',
    connections: [],
    col: 4,
    row: 2,
    telemetry: [
      { label: 'Issue Auth', value: 'GitHub App RS256 token / PAT', type: 'code' },
      { label: 'Webhook target', value: 'Slack channel notifications', type: 'metric' },
    ],
  },
];

const STAGE_LABELS: Record<MapNode['stage'], { name: string; desc: string }> = {
  ingest: { name: '1. Ingress & Auth', desc: 'Cryptographic signature validation' },
  hygiene: { name: '2. Deterministic Hygiene', desc: 'Deduplication, secrets & arithmetic' },
  forensics: { name: '3. Investigation & Blame', desc: 'Frame isolation & git blame at release SHA' },
  reasoning: { name: '4. Bounded Reasoning', desc: 'Hypothesis generation without code execution' },
  dispatch: { name: '5. Governance & Dispatch', desc: 'Dual human gate & issue authoring' },
};

export function PlatformMapSection() {
  const [selectedNodeId, setSelectedNodeId] = React.useState<string>('node-blame');
  const [hoveredNodeId, setHoveredNodeId] = React.useState<string | null>(null);
  const [expandedMobileNodes, setExpandedMobileNodes] = React.useState<Record<string, boolean>>({
    'node-webhook': true,
    'node-blame': true,
    'node-gate2': true,
  });

  const { ref, inView, prefersReducedMotion } = useOffscreenPause<HTMLDivElement>({
    threshold: 0.1,
  });

  const activeNode = NODES.find((n) => n.id === selectedNodeId) || NODES[4];
  const activeClaim = getClaim(activeNode.claimId);
  const nodeToStepKey: Record<string, string> = {
    'node-webhook': 'ingest',
    'node-dedupe': 'dedupe',
    'node-redact': 'redact',
    'node-parser': 'parser',
    'node-blame': 'blame',
    'node-llm': 'llm',
    'node-gate1': 'severity',
    'node-gate2': 'gate2',
    'node-dispatch': 'publisher',
  };
  const activeStep = INVESTIGATION_STEPS[nodeToStepKey[activeNode.id]] || null;

  // Keyboard navigation across nodes
  const handleKeyDown = (e: React.KeyboardEvent, currentNodeId: string) => {
    const currentIndex = NODES.findIndex((n) => n.id === currentNodeId);
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = (currentIndex + 1) % NODES.length;
      setSelectedNodeId(NODES[nextIndex].id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = (currentIndex - 1 + NODES.length) % NODES.length;
      setSelectedNodeId(NODES[prevIndex].id);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setSelectedNodeId(currentNodeId);
    }
  };

  const isConnected = (sourceId: string, targetId: string) => {
    const source = NODES.find((n) => n.id === sourceId);
    return source?.connections.includes(targetId);
  };

  const isHighlighted = (nodeId: string) => {
    if (!hoveredNodeId) return nodeId === selectedNodeId;
    if (hoveredNodeId === nodeId) return true;
    // Connected incoming or outgoing
    const hoveredNode = NODES.find((n) => n.id === hoveredNodeId);
    if (hoveredNode?.connections.includes(nodeId)) return true;
    if (isConnected(nodeId, hoveredNodeId)) return true;
    return false;
  };

  const toggleMobileNode = (id: string) => {
    setExpandedMobileNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      ref={ref}
      id="platform-map"
      aria-label="Interactive Platform Topology Map"
      className="py-16 sm:py-24 border-b border-border-subtle bg-canvas relative overflow-hidden"
    >
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-accent-subtle/20 rounded-full blur-2xl pointer-events-none" />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-border-subtle/60">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-accent bg-accent-subtle border border-accent/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Platform Investigation Graph</span>
            </div>
            <h2 className="text-title-1 font-semibold text-primary tracking-tight">
              Topology of an incident investigation
            </h2>
            <p className="text-body text-text-secondary">
              Trace how unhandled production crashes traverse deterministic filters, git blame pinning, and bounded reasoning before touching human review.
            </p>
          </div>

          <div className="flex items-center gap-3 text-caption text-text-muted font-mono shrink-0">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              <span>9 Graph Nodes Active</span>
            </span>
            <span className="text-border-strong">•</span>
            <span className="hidden sm:inline">Click or use keyboard to explore</span>
          </div>
        </div>

        {/* ── DESKTOP INTERACTIVE GRAPH (Hidden on small mobile) ── */}
        <div className="hidden lg:block space-y-6">
          {/* Top stage progression banner */}
          <div className="grid grid-cols-5 gap-2 pb-2">
            {(['ingest', 'hygiene', 'forensics', 'reasoning', 'dispatch'] as const).map((stage) => (
              <div
                key={stage}
                className="px-3 py-2 rounded-md bg-surface/50 border border-border-subtle/80 flex flex-col gap-0.5"
              >
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-text-muted">
                  {STAGE_LABELS[stage].name}
                </span>
                <span className="text-[11px] text-text-secondary truncate">
                  {STAGE_LABELS[stage].desc}
                </span>
              </div>
            ))}
          </div>

          {/* Interactive Topology Board */}
          <div className="relative p-6 rounded-xl border border-border-subtle bg-surface/30 backdrop-blur-xs min-h-[440px]">
            {/* SVG Evidence Flow Paths */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none z-0"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="edge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--accent, #a855f7)" stopOpacity="0.2" />
                  <stop offset="50%" stopColor="var(--accent, #a855f7)" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="var(--accent, #a855f7)" stopOpacity="0.2" />
                </linearGradient>
                <filter id="glow-edge" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="2" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Edge: Webhook (col 0, row 1) -> Dedupe (col 1, row 0) */}
              <path
                d="M 170 215 C 210 215, 220 90, 260 90"
                fill="none"
                stroke={hoveredNodeId === 'node-webhook' || hoveredNodeId === 'node-dedupe' ? 'var(--accent, #a855f7)' : 'currentColor'}
                className={cn(
                  'transition-all duration-300',
                  hoveredNodeId === 'node-webhook' || hoveredNodeId === 'node-dedupe'
                    ? 'text-accent opacity-90 stroke-[2]'
                    : 'text-border-subtle opacity-40 stroke-[1.5]'
                )}
                strokeDasharray={prefersReducedMotion ? 'none' : '4 4'}
              />

              {/* Edge: Webhook (col 0, row 1) -> Redact (col 1, row 2) */}
              <path
                d="M 170 215 C 210 215, 220 340, 260 340"
                fill="none"
                stroke={hoveredNodeId === 'node-webhook' || hoveredNodeId === 'node-redact' ? 'var(--accent, #a855f7)' : 'currentColor'}
                className={cn(
                  'transition-all duration-300',
                  hoveredNodeId === 'node-webhook' || hoveredNodeId === 'node-redact'
                    ? 'text-accent opacity-90 stroke-[2]'
                    : 'text-border-subtle opacity-40 stroke-[1.5]'
                )}
                strokeDasharray={prefersReducedMotion ? 'none' : '4 4'}
              />

              {/* Edge: Dedupe -> Parser (col 2, row 1) */}
              <path
                d="M 430 90 C 470 90, 480 215, 520 215"
                fill="none"
                stroke="currentColor"
                className="text-border-subtle opacity-40 stroke-[1.5]"
                strokeDasharray={prefersReducedMotion ? 'none' : '4 4'}
              />

              {/* Edge: Redact -> Parser (col 2, row 1) */}
              <path
                d="M 430 340 C 470 340, 480 215, 520 215"
                fill="none"
                stroke="currentColor"
                className="text-border-subtle opacity-40 stroke-[1.5]"
                strokeDasharray={prefersReducedMotion ? 'none' : '4 4'}
              />

              {/* Edge: Parser -> Blame (col 3, row 0) */}
              <path
                d="M 690 215 C 730 215, 740 90, 780 90"
                fill="none"
                stroke={hoveredNodeId === 'node-parser' || hoveredNodeId === 'node-blame' ? 'var(--accent, #a855f7)' : 'currentColor'}
                className={cn(
                  'transition-all duration-300',
                  hoveredNodeId === 'node-parser' || hoveredNodeId === 'node-blame'
                    ? 'text-accent opacity-90 stroke-[2]'
                    : 'text-border-subtle opacity-40 stroke-[1.5]'
                )}
                strokeDasharray={prefersReducedMotion ? 'none' : '4 4'}
              />

              {/* Edge: Blame -> LLM (col 3, row 2) */}
              <path
                d="M 870 140 L 870 290"
                fill="none"
                stroke="currentColor"
                className="text-border-subtle opacity-40 stroke-[1.5]"
                strokeDasharray={prefersReducedMotion ? 'none' : '4 4'}
              />

              {/* Edge: Blame -> Gate 1 (col 4, row 0) */}
              <path
                d="M 950 90 L 1010 90"
                fill="none"
                stroke="currentColor"
                className="text-border-subtle opacity-40 stroke-[1.5]"
                strokeDasharray={prefersReducedMotion ? 'none' : '4 4'}
              />

              {/* Edge: LLM & Gate 1 -> Gate 2 (col 4, row 1) */}
              <path
                d="M 950 340 C 980 340, 990 215, 1010 215"
                fill="none"
                stroke="currentColor"
                className="text-border-subtle opacity-40 stroke-[1.5]"
                strokeDasharray={prefersReducedMotion ? 'none' : '4 4'}
              />

              {/* Edge: Gate 2 -> Dispatch (col 4, row 2) */}
              <path
                d="M 1090 265 L 1090 290"
                fill="none"
                stroke="currentColor"
                className="text-border-subtle opacity-40 stroke-[1.5]"
                strokeDasharray={prefersReducedMotion ? 'none' : '4 4'}
              />
            </svg>

            {/* Grid of Nodes */}
            <div className="relative z-10 grid grid-cols-5 gap-4">
              {/* Column 0: Ingest */}
              <div className="flex flex-col justify-center gap-4 py-8">
                {NODES.filter((n) => n.col === 0).map((node) => renderNodeButton(node))}
              </div>

              {/* Column 1: Hygiene */}
              <div className="flex flex-col justify-between gap-6">
                {NODES.filter((n) => n.col === 1).map((node) => renderNodeButton(node))}
              </div>

              {/* Column 2: Forensics */}
              <div className="flex flex-col justify-center gap-4 py-8">
                {NODES.filter((n) => n.col === 2).map((node) => renderNodeButton(node))}
              </div>

              {/* Column 3: Blame & AI */}
              <div className="flex flex-col justify-between gap-6">
                {NODES.filter((n) => n.col === 3).map((node) => renderNodeButton(node))}
              </div>

              {/* Column 4: Governance & Dispatch */}
              <div className="flex flex-col justify-between gap-4">
                {NODES.filter((n) => n.col === 4).map((node) => renderNodeButton(node))}
              </div>
            </div>
          </div>

          {/* Active Node Deep Inspector Panel */}
          <div className="p-5 rounded-xl border border-border-strong bg-surface/90 shadow-lg space-y-4 transition-all duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-border-subtle">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent-subtle text-accent border border-accent/20">
                  <activeNode.icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-subhead font-semibold text-primary">{activeNode.title}</h3>
                    {activeClaim && <ClaimBadge status={activeClaim.status} showBuilt />}
                  </div>
                  <p className="text-caption text-text-muted">{activeNode.subtitle}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href={activeNode.route}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-dense font-medium text-accent hover:text-accent/90 bg-accent-subtle border border-accent/20 hover:border-accent/40 transition-colors"
                >
                  <span>{activeNode.routeLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-3 md:col-span-1">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted">
                    What it does
                  </span>
                  <p className="text-dense text-text-secondary leading-relaxed mt-0.5">
                    {activeStep?.summary || activeClaim?.description || 'Automated triage pipeline step.'}
                  </p>
                </div>
                {activeStep?.whyItMatters && (
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-accent font-semibold">
                      Why it matters to you
                    </span>
                    <p className="text-dense text-text-primary leading-relaxed mt-0.5">
                      {activeStep.whyItMatters}
                    </p>
                  </div>
                )}
                {(activeStep?.limits || activeClaim?.limits) && (
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-warning font-semibold">
                      Good to know
                    </span>
                    <p className="text-[11px] text-text-muted leading-relaxed mt-0.5">
                      {activeStep?.limits || activeClaim?.limits}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-2 md:col-span-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted">
                  How this step works
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeNode.telemetry.map((t, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-md bg-canvas/60 border border-border-subtle flex flex-col gap-1 font-mono text-xs"
                    >
                      <span className="text-[10px] uppercase text-text-muted">{t.label}</span>
                      <span className={cn('text-text-primary', t.type === 'code' && 'text-accent font-semibold')}>
                        {t.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── MOBILE COLLAPSIBLE TREE (Visible on < lg screens) ── */}
        <div className="lg:hidden space-y-3">
          <div className="p-3 rounded-lg bg-surface/50 border border-border-subtle text-caption text-text-muted flex items-center justify-between">
            <span>Select a step to see how it works.</span>
            <Search className="w-3.5 h-3.5 text-accent" />
          </div>

          <div className="space-y-2.5">
            {NODES.map((node) => {
              const claim = getClaim(node.claimId);
              const isExpanded = !!expandedMobileNodes[node.id];
              return (
                <div
                  key={node.id}
                  className="rounded-lg border border-border-subtle bg-surface/40 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleMobileNode(node.id)}
                    className="w-full p-3.5 flex items-center justify-between text-left hover:bg-surface/80 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-md bg-canvas border border-border-subtle text-accent shrink-0">
                        <node.icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-dense font-semibold text-primary truncate">
                            {node.title}
                          </span>
                          {claim && <ClaimBadge status={claim.status} />}
                        </div>
                        <span className="text-[11px] text-text-muted truncate block">
                          {node.subtitle}
                        </span>
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-text-muted shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-text-muted shrink-0" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-1 border-t border-border-subtle/50 space-y-3 bg-canvas/30 text-xs">
                      <p className="text-text-secondary leading-relaxed pt-1">
                        {claim?.description}
                      </p>

                      <div className="space-y-1.5 font-mono">
                        {node.telemetry.map((t, idx) => (
                          <div
                            key={idx}
                            className="p-2 rounded bg-surface border border-border-subtle flex items-center justify-between"
                          >
                            <span className="text-[10px] text-text-muted uppercase">{t.label}:</span>
                            <span className="text-text-primary text-[11px]">{t.value}</span>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-end pt-1">
                        <Link
                          href={node.route}
                          className="inline-flex items-center gap-1 text-accent font-medium hover:underline ml-auto"
                        >
                          <span>{node.routeLabel}</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );

  function renderNodeButton(node: MapNode) {
    const isSelected = selectedNodeId === node.id;
    const isHigh = isHighlighted(node.id);
    const claim = getClaim(node.claimId);

    return (
      <button
        key={node.id}
        type="button"
        tabIndex={0}
        onClick={() => setSelectedNodeId(node.id)}
        onFocus={() => setSelectedNodeId(node.id)}
        onMouseEnter={() => setHoveredNodeId(node.id)}
        onMouseLeave={() => setHoveredNodeId(null)}
        onKeyDown={(e) => handleKeyDown(e, node.id)}
        className={cn(
          'relative text-left p-3 rounded-lg border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent group w-full',
          isSelected
            ? 'bg-surface border-accent shadow-md ring-1 ring-accent/30'
            : isHigh
            ? 'bg-surface/80 border-border-strong'
            : 'bg-surface/40 border-border-subtle hover:border-border-strong hover:bg-surface/70'
        )}
      >
        <div className="flex items-center justify-between mb-1.5">
          <div
            className={cn(
              'p-1.5 rounded-md border text-accent transition-colors',
              isSelected
                ? 'bg-accent text-canvas border-accent'
                : 'bg-canvas border-border-subtle group-hover:border-accent/40'
            )}
          >
            <node.icon className="w-4 h-4" />
          </div>
          {claim && <ClaimBadge status={claim.status} />}
        </div>

        <div className="space-y-0.5">
          <div className="text-xs font-semibold text-primary truncate">{node.title}</div>
          <div className="text-[10px] text-text-muted font-mono truncate">{node.subtitle}</div>
        </div>
      </button>
    );
  }
}
