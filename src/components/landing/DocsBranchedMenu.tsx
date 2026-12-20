'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  GitBranch,
  BookOpen,
  ArrowRight,
  Terminal,
  Zap,
  ShieldAlert,
  Sliders,
  Sparkles,
  Layers,
  Key,
  Flame,
  Activity,
  CheckCircle2,
  Code2,
  Boxes,
  Lock,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { Magnet } from '@/components/ui/Magnet';

interface DocLeaf {
  id: string;
  title: string;
  slug: string;
  description: string;
  badge?: string;
  readTime: string;
  codeSnippet?: string;
  icon: React.ElementType;
}

interface DocBranch {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  leaves: DocLeaf[];
}

const DOC_BRANCHES: DocBranch[] = [
  {
    id: 'getting-started',
    label: 'Getting Started',
    description: 'Zero to automated triage in 5 minutes',
    icon: Zap,
    leaves: [
      {
        id: 'quickstart',
        title: 'Quickstart',
        slug: 'quickstart',
        description: 'Deploy Meridian edge gateway and replay sample crash events locally.',
        badge: 'Recommended',
        readTime: '3 min read',
        codeSnippet: 'git clone https://github.com/Meridian/Meridian\ncd Meridian/backend && uvicorn meridian.main:app',
        icon: Zap,
      },
      {
        id: 'how-it-works',
        title: 'How It Works',
        slug: 'how-it-works',
        description: 'Deep dive into deterministic frame stripping, git blame correlation, and bounded LLM reasoning.',
        badge: 'Core Architecture',
        readTime: '6 min read',
        codeSnippet: 'event -> frame_filter -> git_blame(sha, line) -> dual_gate_triage',
        icon: Layers,
      },
      {
        id: 'architecture',
        title: 'Architecture & Security Zones',
        slug: 'architecture',
        description: 'In-depth breakdown of Zero Data-Exfiltration, token scopes, and local privacy boundaries.',
        badge: 'Security',
        readTime: '5 min read',
        codeSnippet: 'Ingestion Zone (Unauthenticated) -> Blame Engine (GraphQL PAT) -> Sign-off',
        icon: Lock,
      },
    ],
  },
  {
    id: 'ingestion-connectors',
    label: 'Ingestion & Connectors',
    description: 'Telemetry capture & VCS hooks',
    icon: Activity,
    leaves: [
      {
        id: 'connect-sentry',
        title: 'Telemetry Webhooks & DSN',
        slug: 'connect-sentry',
        description: 'Route crash telemetry directly into Meridian via custom DSN or outbound webhook payloads.',
        badge: 'Zero-Code SDK',
        readTime: '4 min read',
        codeSnippet: 'sentry_sdk.init(dsn="https://{key}@meridian.example.com/{project_id}")',
        icon: ShieldAlert,
      },
      {
        id: 'github-token',
        title: 'GitHub App & PAT Integration',
        slug: 'github-token',
        description: 'Configure fine-grained personal access tokens or GitHub Apps for commit blame synthesis.',
        badge: 'GraphQL API',
        readTime: '4 min read',
        codeSnippet: 'export GITHUB_TOKEN="github_pat_11A..."\nexport GITHUB_REPO="owner/repo"',
        icon: Key,
      },
      {
        id: 'slack-webhooks',
        title: 'Slack & Outbound Webhooks',
        slug: 'slack-webhooks',
        description: 'Push interactive triage cards with "Sign-off" buttons into developer Slack channels.',
        badge: 'Notifications',
        readTime: '3 min read',
        codeSnippet: 'POST https://hooks.slack.com/services/...\n{ "text": "P1 Suspect Commit Found: abc1234" }',
        icon: Boxes,
      },
    ],
  },
  {
    id: 'platform-operations',
    label: 'Platform & Operations',
    description: 'Dual gates, policies & RBAC',
    icon: Sliders,
    leaves: [
      {
        id: 'triage-policies',
        title: 'Dual-Gate Triage & Policies',
        slug: 'triage-policies',
        description: 'Configure automated vs human-approved issue filing thresholds for P1, P2, and P3 events.',
        badge: 'Dual Gates',
        readTime: '5 min read',
        codeSnippet: 'policy:\n  auto_file_threshold: P1\n  require_human_signoff: true\n  cooldown_mins: 15',
        icon: Sliders,
      },
      {
        id: 'workspaces-fleet',
        title: 'Multi-Tenant Workspaces & Fleet',
        slug: 'workspaces-fleet',
        description: 'Manage staging, production, and microservice clusters under unified team workspaces.',
        badge: 'Enterprise',
        readTime: '4 min read',
        codeSnippet: 'GET /api/workspaces/ws_live/metrics\n{ "active_projects": 4, "fingerprints_24h": 142 }',
        icon: Flame,
      },
      {
        id: 'team-rbac',
        title: 'Team RBAC & Access Control',
        slug: 'team-rbac',
        description: 'Granular owner, triage engineer, and read-only roles with audit logging.',
        badge: 'Compliance',
        readTime: '4 min read',
        codeSnippet: 'roles: ["admin", "triage_lead", "observer"]',
        icon: CheckCircle2,
      },
    ],
  },
  {
    id: 'reference-testing',
    label: 'Reference & Testing',
    description: 'Benchmarks, configs & API specs',
    icon: Code2,
    leaves: [
      {
        id: 'configuration',
        title: 'Configuration & Environment',
        slug: 'configuration',
        description: 'Complete manifest of environment variables, database URLs, and Redis caching flags.',
        badge: 'Env Spec',
        readTime: '5 min read',
        codeSnippet: 'meridian_BACKEND_URL=https://api.meridian.example.com\nAI_REASONING_ENGINE=gemini-2.0-flash',
        icon: Sliders,
      },
      {
        id: 'offline-replay',
        title: 'Offline Replay & Benchmarks',
        slug: 'offline-replay',
        description: 'Benchmark suspect commit accuracy and latency against 1,000 synthetic historical incidents.',
        badge: '99.2% Accuracy',
        readTime: '6 min read',
        codeSnippet: 'python -m pytest tests/test_offline_replay.py --benchmark',
        icon: Terminal,
      },
      {
        id: 'api-reference',
        title: 'API Reference',
        slug: 'api-reference',
        description: 'OpenAPI REST & WebSocket endpoints for custom incident pipelines and automated remediation.',
        badge: 'OpenAPI v3',
        readTime: '7 min read',
        codeSnippet: 'POST /api/v1/incidents/analyze\nGET /api/v1/incidents/{incident_id}/blame',
        icon: BookOpen,
      },
    ],
  },
];

export function DocsBranchedMenu() {
  const shouldReduceMotion = useReducedMotion();
  const [selectedBranchId, setSelectedBranchId] = React.useState<string>(DOC_BRANCHES[0].id);
  const [selectedLeafId, setSelectedLeafId] = React.useState<string>(DOC_BRANCHES[0].leaves[0].id);

  const activeBranch = DOC_BRANCHES.find((b) => b.id === selectedBranchId) || DOC_BRANCHES[0];
  const activeLeaf =
    activeBranch.leaves.find((l) => l.id === selectedLeafId) || activeBranch.leaves[0];

  // Whenever user selects another branch, default to its first leaf
  const handleSelectBranch = (branchId: string) => {
    setSelectedBranchId(branchId);
    const branch = DOC_BRANCHES.find((b) => b.id === branchId);
    if (branch && branch.leaves.length > 0) {
      setSelectedLeafId(branch.leaves[0].id);
    }
  };

  return (
    <section
      id="docs-tree"
      className="py-20 sm:py-28 bg-canvas relative overflow-hidden border-b border-border-subtle"
    >
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[650px] h-[400px] bg-pink-500/10 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[500px] h-[300px] bg-accent/10 blur-[130px] rounded-full pointer-events-none" />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-pink-400 bg-pink-500/10 border border-pink-500/20">
            <GitBranch className="w-3.5 h-3.5" />
            <span>Interactive Docs Explorer</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-primary">
            Branched Documentation Tree
          </h2>
          <p className="text-subhead text-text-secondary leading-relaxed">
            Navigate through Meridian architectural chapters, ingestion connectors, and dual-gate policies.
            Select any branch to inspect execution details and jump directly to documentation.
          </p>
        </div>

        {/* Main Branched Interactive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT 7 COLS: The Visual Branched Tree Structure */}
          <div className="lg:col-span-7 bg-surface/70 backdrop-blur-xl border border-border-subtle/80 rounded-2xl p-5 sm:p-7 shadow-xl shadow-black/20 relative">
            {/* Trunk Root Node Header */}
            <div className="flex items-center justify-between pb-6 border-b border-border-subtle/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-pink-500/15 border border-pink-500/30 flex items-center justify-center text-pink-400 shadow-[0_0_16px_rgba(236,72,153,0.25)]">
                  <GitBranch className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-text-primary text-body">
                      meridian/docs/v1
                    </span>
                    <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      main trunk
                    </span>
                  </div>
                  <p className="text-caption text-text-muted">
                    4 primary branches • 12 active chapters
                  </p>
                </div>
              </div>

              <Link
                href="/docs"
                className="inline-flex items-center gap-1.5 text-caption font-medium text-pink-400 hover:text-pink-300 transition-colors"
              >
                <span>Full Index</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Tree Branches & Sub-leaves */}
            <div className="pt-6 relative">
              {/* Vertical Trunk Line Guide (SVG) */}
              <div className="absolute left-6 top-8 bottom-12 w-0.5 bg-gradient-to-b from-pink-500 via-pink-500/30 to-border-subtle hidden sm:block pointer-events-none" />

              <div className="space-y-6">
                {DOC_BRANCHES.map((branch, branchIdx) => {
                  const isBranchActive = branch.id === selectedBranchId;
                  const BranchIcon = branch.icon;

                  return (
                    <div
                      key={branch.id}
                      className="relative pl-0 sm:pl-12 transition-all duration-300"
                    >
                      {/* Horizontal Branch Node SVG Connector on Desktop */}
                      <div className="hidden sm:block absolute left-6 top-5 -translate-y-1/2 w-6 h-0.5">
                        <div
                          className={`w-full h-full transition-colors duration-300 ${
                            isBranchActive
                              ? 'bg-pink-500 shadow-[0_0_8px_rgba(236,72,153,0.8)]'
                              : 'bg-border-strong'
                          }`}
                        />
                        {/* Node circle on trunk */}
                        <div
                          className={`absolute -left-1.5 -top-1 w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                            isBranchActive
                              ? 'bg-pink-400 ring-4 ring-pink-500/30 scale-125'
                              : 'bg-border-strong'
                          }`}
                        />
                      </div>

                      {/* Branch Category Button */}
                      <button
                        type="button"
                        onClick={() => handleSelectBranch(branch.id)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-all duration-200 flex items-center justify-between group ${
                          isBranchActive
                            ? 'bg-pink-500/10 border-pink-500/50 shadow-[0_0_20px_rgba(236,72,153,0.15)] ring-1 ring-pink-500/20'
                            : 'bg-surface/50 border-border-subtle hover:border-border-strong hover:bg-surface/80'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                              isBranchActive
                                ? 'bg-pink-500 text-white shadow-xs'
                                : 'bg-surface-elevated text-text-secondary group-hover:text-text-primary'
                            }`}
                          >
                            <BranchIcon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-semibold text-dense text-text-primary flex items-center gap-2">
                              <span>{branch.label}</span>
                              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-surface border border-border-subtle text-text-muted">
                                branch/{branchIdx + 1}
                              </span>
                            </div>
                            <p className="text-caption text-text-muted line-clamp-1">
                              {branch.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono text-text-muted hidden sm:inline-block">
                            {branch.leaves.length} docs
                          </span>
                          <ChevronRight
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isBranchActive ? 'rotate-90 text-pink-400' : 'text-text-muted'
                            }`}
                          />
                        </div>
                      </button>

                      {/* Collapsible Leaf Nodes */}
                      <AnimatePresence initial={false}>
                        {isBranchActive && (
                          <motion.div
                            initial={
                              shouldReduceMotion
                                ? { opacity: 1, height: 'auto' }
                                : { opacity: 0, height: 0 }
                            }
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={
                              shouldReduceMotion
                                ? { opacity: 0, height: 0 }
                                : { opacity: 0, height: 0 }
                            }
                            transition={{ duration: 0.25, ease: 'easeInOut' }}
                            className="overflow-hidden pt-2 pl-4 sm:pl-6 space-y-1.5 relative"
                          >
                            {/* Branch fork vertical line */}
                            <div className="absolute left-1 sm:left-2 top-2 bottom-3 w-px bg-pink-500/30" />

                            {branch.leaves.map((leaf) => {
                              const isLeafActive = leaf.id === selectedLeafId;
                              const LeafIcon = leaf.icon;

                              return (
                                <div key={leaf.id} className="relative pl-3">
                                  {/* Branch leaf horizontal connector */}
                                  <div
                                    className={`absolute left-0 top-1/2 -translate-y-1/2 w-3 h-px ${
                                      isLeafActive ? 'bg-pink-400' : 'bg-border-subtle'
                                    }`}
                                  />

                                  <button
                                    type="button"
                                    onClick={() => setSelectedLeafId(leaf.id)}
                                    className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-caption font-medium transition-all flex items-center justify-between group ${
                                      isLeafActive
                                        ? 'bg-pink-500/15 border-pink-500/60 text-white shadow-xs'
                                        : 'bg-surface/30 border-border-subtle/60 text-text-secondary hover:text-text-primary hover:bg-surface/60 hover:border-border-subtle'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <LeafIcon
                                        className={`w-3.5 h-3.5 shrink-0 ${
                                          isLeafActive
                                            ? 'text-pink-400'
                                            : 'text-text-muted group-hover:text-text-primary'
                                        }`}
                                      />
                                      <span className="font-semibold text-dense">{leaf.title}</span>
                                      {leaf.badge && (
                                        <span className="hidden md:inline-block px-1.5 py-0.5 rounded text-[10px] font-mono bg-pink-500/20 text-pink-300 border border-pink-500/30">
                                          {leaf.badge}
                                        </span>
                                      )}
                                    </div>

                                    <div className="flex items-center gap-2">
                                      <span className="text-[11px] font-mono text-text-muted">
                                        {leaf.readTime}
                                      </span>
                                      <span
                                        className={`w-1.5 h-1.5 rounded-full ${
                                          isLeafActive
                                            ? 'bg-pink-400 shadow-[0_0_6px_#ec4899]'
                                            : 'bg-border-strong'
                                        }`}
                                      />
                                    </div>
                                  </button>
                                </div>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT 5 COLS: Dynamic Chapter Preview Card with React Bits Magnet Button */}
          <div className="lg:col-span-5 sticky top-24 space-y-4">
            <div className="bg-surface/80 backdrop-blur-xl border border-pink-500/30 rounded-2xl p-6 sm:p-7 shadow-2xl shadow-pink-500/5 relative overflow-hidden">
              {/* Glowing header border line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 via-fuchsia-400 to-accent" />

              <div className="space-y-5">
                {/* Status Badges */}
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-pink-400 bg-pink-500/10 border border-pink-500/20">
                    <Sparkles className="w-3 h-3" />
                    <span>{activeBranch.label}</span>
                  </div>
                  <span className="text-caption font-mono text-text-muted">
                    {activeLeaf.readTime}
                  </span>
                </div>

                {/* Leaf Title & Summary */}
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold tracking-tight text-text-primary">
                    {activeLeaf.title}
                  </h3>
                  <p className="text-dense text-text-secondary leading-relaxed">
                    {activeLeaf.description}
                  </p>
                </div>

                {/* Live Code/Command Preview */}
                {activeLeaf.codeSnippet && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-caption font-mono text-text-muted">
                      <span className="flex items-center gap-1">
                        <Terminal className="w-3.5 h-3.5 text-pink-400" />
                        Execution Snippet
                      </span>
                      <span className="text-emerald-400 text-[10px]">Verified v1.4</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-canvas border border-border-subtle/80 font-mono text-caption text-text-secondary overflow-x-auto shadow-inner select-all">
                      <pre className="text-xs leading-relaxed whitespace-pre-wrap">
                        {activeLeaf.codeSnippet}
                      </pre>
                    </div>
                  </div>
                )}

                {/* Magnetized Action Button to Visit the Doc */}
                <div className="pt-2">
                  <Magnet magnetStrength={0.4} padding={35} className="w-full">
                    <Link
                      href={`/docs/${activeLeaf.slug}`}
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-semibold text-dense shadow-[0_0_24px_rgba(236,72,153,0.35)] hover:shadow-[0_0_32px_rgba(236,72,153,0.5)] transition-all active:scale-[0.98]"
                    >
                      <span>Read Chapter: {activeLeaf.title}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Magnet>
                </div>

                {/* Subtext info */}
                <div className="pt-1 flex items-center justify-between text-caption text-text-muted font-mono border-t border-border-subtle/60">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Human-in-the-Loop Guaranteed
                  </span>
                  <Link
                    href={`/docs/${activeLeaf.slug}`}
                    className="hover:text-pink-400 transition-colors inline-flex items-center gap-1"
                  >
                    <span>slug: /{activeLeaf.slug}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Quick Helper Pill */}
            <div className="p-3.5 rounded-xl bg-surface/50 border border-border-subtle text-caption text-text-secondary flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-pink-400 animate-pulse" />
              <span>
                Want to replay synthetic incidents offline? Try{' '}
                <Link
                  href="/docs/offline-replay"
                  className="text-pink-400 hover:underline font-medium"
                >
                  Offline Replay & Benchmarks
                </Link>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
