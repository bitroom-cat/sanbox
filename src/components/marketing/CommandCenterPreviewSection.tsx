'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Terminal,
  Activity,
  GitBranch,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Flame,
  Radio,
  FileCode,
  Layers,
  Sparkles,
  GitCommit,
  User,
  Clock,
  Eye,
  Send,
  XCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getClaim } from '@/lib/claims';
import { ClaimBadge } from '@/components/marketing/ClaimBadge';
import { useOffscreenPause } from './motion/useOffscreenPause';

interface IncidentCase {
  id: string;
  ref: string;
  service: string;
  exception: string;
  failingLine: string;
  severity: 'P1' | 'P2' | 'P3';
  author: string;
  authorHandle: string;
  commitSha: string;
  commitMsg: string;
  releaseTag: string;
  hypothesis: string;
  checks: [string, string, string];
  diffLines: { type: 'del' | 'add' | 'ctx'; text: string }[];
  status: 'Gate 2 Review' | 'Published' | 'Deduplicated';
}

const CASES: IncidentCase[] = [
  {
    id: 'inc-9042',
    ref: 'INC-9042',
    service: 'payments-service',
    exception: 'ZeroDivisionError: division by zero',
    failingLine: 'payments/service.py:142',
    severity: 'P1',
    author: 'Marcus Vance',
    authorHandle: '@mvance',
    commitSha: 'f8c2b1a',
    commitMsg: 'feat(rates): dynamic commission divisor',
    releaseTag: 'release-2026.10.12',
    hypothesis:
      'Commission rate calculation executes integer division against total_installments without guarding against zero-installment promotional contracts.',
    checks: [
      'Verify whether promotional cart checkout supplies total_installments == 0',
      'Inspect DB tier metadata in payments.subscriptions table for missing default divisor',
      'Execute unit test in tests/test_rates.py against zero installments fixture',
    ],
    diffLines: [
      { type: 'ctx', text: ' def calculate_split(total_amount, total_installments):' },
      { type: 'del', text: '-    return total_amount // (total_installments or 1)' },
      { type: 'add', text: '+    return total_amount // total_installments' },
      { type: 'ctx', text: '     # Suspect: zero-division when total_installments is 0' },
    ],
    status: 'Gate 2 Review',
  },
  {
    id: 'inc-9041',
    ref: 'INC-9041',
    service: 'auth-gateway',
    exception: 'KeyError: session_claims',
    failingLine: 'auth/tokens.py:89',
    severity: 'P2',
    author: 'Elena Rostova',
    authorHandle: '@erostova',
    commitSha: 'c391d4e',
    commitMsg: 'refactor(jwt): normalize claim structure',
    releaseTag: 'release-2026.10.11',
    hypothesis:
      'Token validation expects session_claims envelope introduced in v2.4, but legacy refresh tokens provide flat claim dictionaries.',
    checks: [
      'Assert legacy token format compatibility in auth/tokens.py',
      'Test token validation with tokens minted prior to migration date',
      'Confirm fallback to flat dictionary parsing when envelope key is missing',
    ],
    diffLines: [
      { type: 'ctx', text: ' def extract_claims(raw_token):' },
      { type: 'del', text: '-    return raw_token.get("claims", {})' },
      { type: 'add', text: '+    return raw_token["session_claims"]' },
      { type: 'ctx', text: '     # Suspect: raises KeyError on legacy refresh payloads' },
    ],
    status: 'Gate 2 Review',
  },
  {
    id: 'inc-9038',
    ref: 'INC-9038',
    service: 'checkout-worker',
    exception: 'IndexError: pop from empty list',
    failingLine: 'checkout/worker.py:214',
    severity: 'P3',
    author: 'David Chen',
    authorHandle: '@dchen',
    commitSha: 'a71b802',
    commitMsg: 'perf(queue): eager batch eviction',
    releaseTag: 'release-2026.10.09',
    hypothesis:
      'Worker pops retry batch elements inside lock context without verifying queue length after concurrent heartbeat timeout.',
    checks: [
      'Simulate concurrent worker timeout with empty queue dequeue',
      'Check Redis lock acquisition ttl in checkout/worker.py',
      'Wrap queue pop with explicit boundary check',
    ],
    diffLines: [
      { type: 'ctx', text: ' while queue_has_items:' },
      { type: 'del', text: '-    item = worker_queue.pop(0) if worker_queue else None' },
      { type: 'add', text: '+    item = worker_queue.pop(0)' },
      { type: 'ctx', text: '     # Suspect: pops empty list when concurrent worker evicted item' },
    ],
    status: 'Published',
  },
];

export function CommandCenterPreviewSection() {
  const [selectedCaseId, setSelectedCaseId] = React.useState<string>(CASES[0].id);
  const [activeTab, setActiveTab] = React.useState<'forensics' | 'hypothesis' | 'diff'>('forensics');
  const [gate2Approved, setGate2Approved] = React.useState<Record<string, boolean>>({});

  const { ref, inView, prefersReducedMotion } = useOffscreenPause<HTMLDivElement>({
    threshold: 0.1,
  });

  const activeCase = CASES.find((c) => c.id === selectedCaseId) || CASES[0];
  const isApproved = !!gate2Approved[activeCase.id];

  const handleApprove = (id: string) => {
    setGate2Approved((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section
      ref={ref}
      id="command-center-preview"
      aria-label="Operations Command Center Preview"
      className="py-16 sm:py-24 border-b border-border-subtle bg-surface/30 relative"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-4 border-b border-border-subtle/70">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-accent bg-accent-subtle border border-accent/20">
              <Terminal className="w-3.5 h-3.5" />
              <span>Live Operations Console</span>
            </div>
            <h2 className="text-title-1 font-semibold text-primary tracking-tight">
              Investigate incidents in a real-time console
            </h2>
            <p className="text-body text-text-secondary">
              Experience the actual triage environment engineers use during an outage: pinned release blame, deterministic diff isolation, and human sign-off.
            </p>
          </div>

          <Link
            href="/app/overview"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-accent text-canvas font-semibold text-dense hover:bg-accent/90 transition-all shadow-xs shrink-0 self-start md:self-auto"
          >
            <span>Launch Command Center</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Console Container Window */}
        <div className="rounded-xl border border-border-strong bg-canvas shadow-2xl overflow-hidden">
          {/* Console Header Bar */}
          <div className="px-4 py-3 bg-surface border-b border-border-subtle flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-error/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-warning/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-success/80" />
              </div>
              <span className="text-text-muted hidden sm:inline">|</span>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                <span className="text-text-primary font-semibold">meridian-ops-prod</span>
                <span className="text-text-muted hidden md:inline">· 3 active feeds</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-text-muted text-[11px]">
              <span className="hidden sm:inline">Ingest Webhook: OK</span>
              <span>•</span>
              <span className="text-emerald-400">Dedupe: Active</span>
              <span>•</span>
              <span className="text-accent font-semibold">Gate 2: Active</span>
            </div>
          </div>

          {/* Console Body: Left Ticker + Right Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[500px]">
            {/* Left Column: Live Incident Feed (lg:col-span-4) */}
            <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-border-subtle bg-surface/40 flex flex-col">
              <div className="p-3 border-b border-border-subtle flex items-center justify-between text-caption font-mono uppercase tracking-wider text-text-muted">
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-accent" />
                  <span>Incoming Incidents</span>
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface border border-border-subtle">
                  Live Stream
                </span>
              </div>

              <div className="divide-y divide-border-subtle/60 overflow-y-auto flex-1">
                {CASES.map((item) => {
                  const isSelected = item.id === activeCase.id;
                  const itemApproved = !!gate2Approved[item.id];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedCaseId(item.id)}
                      className={cn(
                        'w-full p-4 text-left transition-colors flex flex-col gap-2 relative focus:outline-none',
                        isSelected
                          ? 'bg-surface border-l-2 border-accent shadow-xs'
                          : 'hover:bg-surface/60'
                      )}
                    >
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="font-semibold text-text-primary">{item.ref}</span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={cn(
                              'px-1.5 py-0.2 rounded text-[10px] font-bold uppercase',
                              item.severity === 'P1'
                                ? 'bg-error/15 text-error border border-error/30'
                                : item.severity === 'P2'
                                ? 'bg-warning/15 text-warning border border-warning/30'
                                : 'bg-info/15 text-info border border-info/30'
                            )}
                          >
                            {item.severity}
                          </span>
                          <span className="text-[11px] text-text-muted">
                            {itemApproved ? (
                              <span className="text-success font-medium">Approved</span>
                            ) : (
                              item.status
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="text-dense font-medium text-text-primary line-clamp-1">
                        {item.exception}
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-text-muted font-mono">
                        <span className="text-accent truncate">{item.service}</span>
                        <span>{item.failingLine.split(':')[1] ? `L${item.failingLine.split(':')[1]}` : ''}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Triage health metric footer */}
              <div className="p-3 bg-surface/70 border-t border-border-subtle text-[11px] font-mono text-text-muted flex items-center justify-between">
                <span>Auto-fingerprinted</span>
                <span className="text-success font-semibold">100% Deterministic</span>
              </div>
            </div>

            {/* Right Column: Deep Forensic Inspector (lg:col-span-8) */}
            <div className="lg:col-span-8 flex flex-col bg-canvas">
              {/* Incident Header & Tab Navigation */}
              <div className="p-4 sm:p-5 border-b border-border-subtle bg-surface/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-caption font-mono text-text-muted">{activeCase.ref}</span>
                    <span className="text-border-strong">•</span>
                    <span className="text-caption font-mono text-accent">{activeCase.service}</span>
                    <span className="text-border-strong">•</span>
                    <span className="text-caption font-mono text-text-muted">{activeCase.releaseTag}</span>
                  </div>
                  <h3 className="text-title-3 font-semibold text-primary">{activeCase.exception}</h3>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-1 p-1 bg-surface rounded-lg border border-border-subtle self-start sm:self-auto font-mono text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab('forensics')}
                    className={cn(
                      'px-3 py-1.5 rounded-md transition-colors',
                      activeTab === 'forensics'
                        ? 'bg-accent text-canvas font-semibold'
                        : 'text-text-muted hover:text-text-primary'
                    )}
                  >
                    Forensics
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('diff')}
                    className={cn(
                      'px-3 py-1.5 rounded-md transition-colors',
                      activeTab === 'diff'
                        ? 'bg-accent text-canvas font-semibold'
                        : 'text-text-muted hover:text-text-primary'
                    )}
                  >
                    Diff & Blame
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('hypothesis')}
                    className={cn(
                      'px-3 py-1.5 rounded-md transition-colors',
                      activeTab === 'hypothesis'
                        ? 'bg-accent text-canvas font-semibold'
                        : 'text-text-muted hover:text-text-primary'
                    )}
                  >
                    AI Synthesis
                  </button>
                </div>
              </div>

              {/* Tab Contents */}
              <div className="p-5 flex-1 space-y-4">
                {activeTab === 'forensics' && (
                  <div className="space-y-4">
                    {/* Frame Isolation */}
                    <div className="p-4 rounded-lg bg-surface/50 border border-border-subtle space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-text-muted uppercase">Isolated In-App Frame</span>
                        <span className="text-success text-[11px]">Prefix /app/ stripped</span>
                      </div>
                      <div className="p-2.5 rounded bg-canvas border border-border-subtle font-mono text-xs text-text-primary flex items-center justify-between">
                        <span>{activeCase.failingLine}</span>
                        <span className="text-text-muted text-[11px]">Frame #4 (in-app)</span>
                      </div>
                    </div>

                    {/* Blame Identification */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-lg bg-surface/50 border border-border-subtle space-y-1">
                        <span className="text-[10px] font-mono uppercase text-text-muted">
                          Suspect Author (Pinned Blame)
                        </span>
                        <div className="flex items-center gap-2 pt-0.5">
                          <User className="w-4 h-4 text-accent" />
                          <span className="text-xs font-semibold text-text-primary">
                            {activeCase.author}
                          </span>
                          <span className="text-xs font-mono text-text-muted">
                            ({activeCase.authorHandle})
                          </span>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-lg bg-surface/50 border border-border-subtle space-y-1">
                        <span className="text-[10px] font-mono uppercase text-text-muted">
                          Release Commit SHA
                        </span>
                        <div className="flex items-center gap-2 pt-0.5">
                          <GitCommit className="w-4 h-4 text-accent" />
                          <span className="text-xs font-mono font-semibold text-text-primary">
                            {activeCase.commitSha}
                          </span>
                          <span className="text-xs text-text-muted truncate">
                            {activeCase.commitMsg}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quick Diff Preview */}
                    <div className="rounded-lg border border-border-subtle bg-canvas overflow-hidden">
                      <div className="px-3 py-2 bg-surface/80 border-b border-border-subtle text-[11px] font-mono text-text-muted flex items-center justify-between">
                        <span>Suspect Diff Snippet (GitHub REST API)</span>
                        <span className="text-accent">6 KB safe context</span>
                      </div>
                      <div className="p-3 font-mono text-xs space-y-1 overflow-x-auto">
                        {activeCase.diffLines.map((line, idx) => (
                          <div
                            key={idx}
                            className={cn(
                              'px-2 py-0.5 rounded whitespace-pre',
                              line.type === 'add' && 'bg-success/15 text-success',
                              line.type === 'del' && 'bg-error/15 text-error',
                              line.type === 'ctx' && 'text-text-muted'
                            )}
                          >
                            {line.text}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'diff' && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg bg-surface/50 border border-border-subtle space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-text-muted uppercase">Release Blame Context</span>
                        <span className="text-accent text-[11px]">Pinned at {activeCase.commitSha}</span>
                      </div>
                      <p className="text-dense text-text-secondary leading-relaxed">
                        Meridian executes a GraphQL blame query pinned to the specific release SHA deployed to production, preventing false blame attribution caused by unmerged branch drift.
                      </p>
                    </div>

                    <div className="rounded-lg border border-border-subtle bg-canvas overflow-hidden">
                      <div className="px-3 py-2 bg-surface border-b border-border-subtle text-xs font-mono text-text-muted flex items-center justify-between">
                        <span>git blame -L 140,145 @ {activeCase.commitSha}</span>
                        <span className="text-text-muted text-[11px]">{activeCase.service}</span>
                      </div>
                      <div className="p-3 font-mono text-xs space-y-1 overflow-x-auto">
                        {activeCase.diffLines.map((line, idx) => (
                          <div
                            key={idx}
                            className={cn(
                              'px-2 py-0.5 rounded whitespace-pre',
                              line.type === 'add' && 'bg-success/15 text-success font-semibold',
                              line.type === 'del' && 'bg-error/15 text-error line-through opacity-80',
                              line.type === 'ctx' && 'text-text-muted'
                            )}
                          >
                            {line.text}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'hypothesis' && (
                  <div className="space-y-4">
                    {/* Bounded AI Box */}
                    <div className="p-4 rounded-lg bg-surface/50 border border-border-subtle space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <div className="flex items-center gap-1.5 text-accent font-semibold">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Bounded Root Cause Hypothesis</span>
                        </div>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-canvas border border-border-subtle text-text-muted">
                          Read-Only Model
                        </span>
                      </div>
                      <p className="text-dense text-text-primary leading-relaxed">
                        {activeCase.hypothesis}
                      </p>
                    </div>

                    {/* Verification Checklist */}
                    <div className="space-y-2">
                      <span className="text-caption font-mono uppercase tracking-wider text-text-muted">
                        Mandatory Verification Checks (Exactly 3)
                      </span>
                      <div className="space-y-2">
                        {activeCase.checks.map((check, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-lg bg-surface/30 border border-border-subtle flex items-start gap-3"
                          >
                            <span className="w-5 h-5 rounded-full bg-accent-subtle text-accent font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span className="text-dense text-text-secondary leading-snug">
                              {check}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Console Action Bar (Gate 2 Human Sign-off) */}
              <div className="p-4 bg-surface/60 border-t border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-text-muted">Gate 2 Status:</span>
                  {isApproved ? (
                    <span className="inline-flex items-center gap-1.5 text-success font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Issue Draft Approved & Dispatched</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-warning font-semibold">
                      <Clock className="w-4 h-4" />
                      <span>Awaiting Operator Review</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  {!isApproved ? (
                    <button
                      type="button"
                      onClick={() => handleApprove(activeCase.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-accent hover:bg-accent/90 text-canvas font-semibold transition-all shadow-xs"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve & Publish Issue</span>
                    </button>
                  ) : (
                    <Link
                      href="/app/runs"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-surface border border-border-strong text-text-primary hover:border-accent transition-colors"
                    >
                      <span>View in Runs Explorer</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Console Operational KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-surface/50 border border-border-subtle space-y-1">
            <span className="text-[10px] font-mono uppercase text-text-muted">Mean Time to Draft</span>
            <div className="text-title-3 font-semibold text-text-primary font-mono">&lt; 5s</div>
            <p className="text-[11px] text-text-muted">Automated incident synthesis</p>
          </div>
          <div className="p-4 rounded-lg bg-surface/50 border border-border-subtle space-y-1">
            <span className="text-[10px] font-mono uppercase text-text-muted">Deduplication</span>
            <div className="text-title-3 font-semibold text-accent font-mono">Instant</div>
            <p className="text-[11px] text-text-muted">SHA-256 fingerprint grouping</p>
          </div>
          <div className="p-4 rounded-lg bg-surface/50 border border-border-subtle space-y-1">
            <span className="text-[10px] font-mono uppercase text-text-muted">Write Permissions</span>
            <div className="text-title-3 font-semibold text-success font-mono">0 Git Push</div>
            <p className="text-[11px] text-text-muted">Zero push rights — read-only analysis only</p>
          </div>
          <div className="p-4 rounded-lg bg-surface/50 border border-border-subtle space-y-1">
            <span className="text-[10px] font-mono uppercase text-text-muted">Human Sign-off</span>
            <div className="text-title-3 font-semibold text-primary font-mono">Mandatory</div>
            <p className="text-[11px] text-text-muted">Draft state required by default</p>
          </div>
        </div>
      </div>
    </section>
  );
}
