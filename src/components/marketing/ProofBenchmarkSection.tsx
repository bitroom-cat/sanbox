'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Zap,
  Gauge,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileCode,
  ShieldCheck,
  ArrowRight,
  Code2,
  Table as TableIcon,
} from 'lucide-react';
import { getClaim } from '@/lib/claims';
import { ClaimBadge } from '@/components/marketing/ClaimBadge';
import { cn } from '@/lib/utils';
import { useOffscreenPause } from './motion/useOffscreenPause';

interface BenchmarkStat {
  claimId: string;
  metric: string;
  unit: string;
  label: string;
  details: string;
  verification: string;
  verified: boolean;
}

const BENCHMARKS: BenchmarkStat[] = [
  {
    claimId: 'secret_redactor',
    metric: '< 0.1',
    unit: 'ms',
    label: 'Secret Redaction Pass',
    details: 'Synchronous PII scrubbing verified at 0.011 - 0.022 ms in benchmark suite.',
    verification: 'Automated PII scrubbing suite',
    verified: true,
  },
  {
    claimId: 'duplicate_filter',
    metric: '0.09',
    unit: 'ms',
    label: 'Core Pipeline Latency',
    details: 'Average parse, dedupe, redact, and severity rating latency across fixtures.',
    verification: 'SHA-256 fixture pipeline',
    verified: true,
  },
  {
    claimId: 'diff_retrieval',
    metric: '6,000',
    unit: 'chars',
    label: 'Diff Context Budget',
    details: 'Fixed context limit enforced to protect LLM prompt context budgets.',
    verification: 'Bounded prompt budget',
    verified: true,
  },
  {
    claimId: 'offline_replay',
    metric: 'Beta',
    unit: '',
    label: 'Offline Replay Run',
    details: 'Local deterministic replay execution across test environments.',
    verification: 'CLI runner',
    verified: false,
  },
];

const FIXTURE_RESULTS = [
  {
    fixture: 'bug1_keyerror_payment.json',
    exception: 'KeyError',
    severity: 'P1-Critical',
    fingerprint: '06c9cb5852...',
    parseMs: '0.050 ms',
    redactMs: '0.011 ms',
    sevMs: '0.005 ms',
    totalMs: '0.084 ms',
  },
  {
    fixture: 'bug2_attributeerror_cart.json',
    exception: 'AttributeError',
    severity: 'P2-High',
    fingerprint: '408f0481af...',
    parseMs: '0.103 ms',
    redactMs: '0.022 ms',
    sevMs: '0.003 ms',
    totalMs: '0.133 ms',
  },
  {
    fixture: 'edge_library_frame_last.json',
    exception: 'ValueError',
    severity: 'P3-Medium',
    fingerprint: '2d448475b3...',
    parseMs: '0.041 ms',
    redactMs: '0.011 ms',
    sevMs: '0.001 ms',
    totalMs: '0.058 ms',
  },
];

export function ProofBenchmarkSection() {
  const { ref, inView } = useOffscreenPause<HTMLDivElement>({ threshold: 0.1 });

  return (
    <section
      ref={ref}
      id="proof-benchmarks"
      aria-label="Verifiable Benchmarks and Performance"
      className="py-16 sm:py-24 border-b border-border-subtle bg-canvas relative"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-border-subtle/70">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-accent bg-accent-subtle border border-accent/20">
              <Gauge className="w-3.5 h-3.5" />
              <span>Verifiable Benchmarks</span>
            </div>
            <h2 className="text-title-1 font-semibold text-primary tracking-tight">
              Directly measured latency from automated benchmarks
            </h2>
            <p className="text-body text-text-secondary">
              No invented numbers or extrapolated estimates. All values are sourced directly from our automated benchmark suite and deterministic engine tests.
            </p>
          </div>

          <div className="flex items-center gap-2 text-caption font-mono text-text-muted shrink-0">
            <span className="w-2 h-2 rounded-full bg-success" />
            <span>Audited against benchmark suite</span>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BENCHMARKS.map((b) => {
            const claim = getClaim(b.claimId);
            return (
              <div
                key={b.claimId}
                className="p-5 rounded-xl border border-border-subtle bg-surface/50 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-caption font-mono uppercase text-text-muted">
                      {b.label}
                    </span>
                    {claim && <ClaimBadge status={claim.status} showBuilt />}
                  </div>

                  <div className="flex items-baseline gap-1 font-mono">
                    <span
                      className={cn(
                        'text-3xl font-bold tracking-tight',
                        b.verified ? 'text-primary' : 'text-text-muted text-2xl'
                      )}
                    >
                      {b.metric}
                    </span>
                    {b.unit && <span className="text-sm font-semibold text-accent">{b.unit}</span>}
                  </div>

                  <p className="text-[12px] text-text-secondary leading-relaxed">
                    {b.details}
                  </p>
                </div>

                <div className="pt-2 border-t border-border-subtle/40 flex items-center justify-between font-mono text-[11px] text-text-muted">
                  <span className="truncate">{b.verification}</span>
                  <span className={b.verified ? 'text-emerald-400 font-medium' : 'text-warning font-medium'}>
                    {b.verified ? 'Verified' : 'In Testing'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Real Benchmark Results Table */}
        <div className="p-6 rounded-xl border border-border-subtle bg-surface/30 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <TableIcon className="w-4 h-4 text-accent" />
                <h3 className="text-subhead font-semibold text-primary">
                  Fixture Latency Breakdown (Reference Workloads)
                </h3>
              </div>
              <p className="text-dense text-text-muted">
                Evaluated across 3 reference crash fixtures under the automated benchmark suite.
              </p>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono text-text-muted">
              <div>
                Avg Core Latency: <span className="text-success font-semibold">0.09 ms</span>
              </div>
              <div>•</div>
              <div>
                Throughput: <span className="text-accent font-semibold">~10,909 inc/sec</span>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-border-subtle bg-canvas overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-border-subtle bg-surface/70 text-text-muted uppercase text-[11px]">
                  <th className="py-2.5 px-4 font-semibold">Fixture</th>
                  <th className="py-2.5 px-4 font-semibold">Exception Type</th>
                  <th className="py-2.5 px-4 font-semibold">Severity</th>
                  <th className="py-2.5 px-4 font-semibold">Parse</th>
                  <th className="py-2.5 px-4 font-semibold">Redact</th>
                  <th className="py-2.5 px-4 font-semibold">Severity Rate</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Total Core</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/50 text-text-secondary">
                {FIXTURE_RESULTS.map((row, idx) => (
                  <tr key={idx} className="hover:bg-surface/30 transition-colors">
                    <td className="py-2.5 px-4 font-semibold text-text-primary">{row.fixture}</td>
                    <td className="py-2.5 px-4 text-accent">{row.exception}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={cn(
                          'px-1.5 py-0.5 rounded text-[10px] font-bold uppercase',
                          row.severity.startsWith('P1')
                            ? 'bg-error/15 text-error'
                            : row.severity.startsWith('P2')
                            ? 'bg-warning/15 text-warning'
                            : 'bg-info/15 text-info'
                        )}
                      >
                        {row.severity}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-text-muted">{row.parseMs}</td>
                    <td className="py-2.5 px-4 text-text-muted">{row.redactMs}</td>
                    <td className="py-2.5 px-4 text-text-muted">{row.sevMs}</td>
                    <td className="py-2.5 px-4 font-semibold text-success text-right">{row.totalMs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-[11px] font-mono text-text-muted">
            <span>
              Network & LLM API stages (GitHub GraphQL & Gemini/OpenAI): <span className="text-accent font-semibold">1–3s typical</span> (upstream provider-dependent).
            </span>
            <Link
              href="/docs/how-it-works"
              className="inline-flex items-center gap-1 text-accent font-medium hover:underline"
            >
              <span>View Benchmark Methodology</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
