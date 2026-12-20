'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Calculator, Info } from 'lucide-react';
import { Button } from '@/components/primitives/Button';
import { ClaimBadge } from '@/components/marketing/ClaimBadge';

export default function PricingPage() {
  // Calculator inputs (User editable, no invented provider prices)
  const [errorsPerMonth, setErrorsPerMonth] = React.useState<number>(1000);
  const [approvalSharePercent, setApprovalSharePercent] = React.useState<number>(30); // 30% approved
  const [tokensPerExplanation, setTokensPerExplanation] = React.useState<number>(2000); // 2000 tokens
  const [pricePerMillionTokens, setPricePerMillionTokens] = React.useState<number>(0.15); // e.g. Gemini Flash default placeholder

  // Formula:
  // Approved Errors = errorsPerMonth * (approvalSharePercent / 100)
  // Total Tokens = Approved Errors * tokensPerExplanation
  // Monthly Cost = (Total Tokens / 1,000,000) * pricePerMillionTokens
  const approvedErrors = Math.round(errorsPerMonth * (approvalSharePercent / 100));
  const totalTokens = approvedErrors * tokensPerExplanation;
  const estimatedCost = (totalTokens / 1_000_000) * pricePerMillionTokens;

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-16">
      {/* Header */}
      <div className="space-y-4 max-w-2xl">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-accent-subtle text-accent font-mono text-caption font-medium border border-accent/20">
          <span>Open Source Developer Infrastructure</span>
        </div>
        <h1 className="text-title-1 font-semibold text-primary tracking-tight">
          Transparent, Self-Hosted Pricing
        </h1>
        <p className="text-subhead text-text-secondary leading-relaxed">
          Meridian is 100% open source under the MIT License. You pay only for your own infrastructure and LLM token consumption. No artificial tier gates, seat licenses, or enterprise sales calls.
        </p>
      </div>

      {/* 3-Plan Pricing Matrix ($0 / $29 / $99) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Free Developer ($0) */}
        <div className="p-7 rounded-xl bg-surface border border-border-subtle space-y-6 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-caption uppercase tracking-wider text-text-muted font-semibold">free</span>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono text-text-muted bg-canvas border border-border-subtle">7d Hot / 30d Backup</span>
            </div>
            <div>
              <h2 className="text-title-2 font-semibold text-primary">Developer Free</h2>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-semibold text-primary font-mono tracking-tight">$0</span>
                <span className="text-dense text-text-muted">/ month</span>
              </div>
              <p className="text-dense text-text-secondary pt-2">BYOK AI triage (10/day, 150/mo) with deterministic blame &amp; MCP access.</p>
            </div>
            <ul className="space-y-2.5 pt-4 border-t border-border-subtle text-dense text-text-secondary">
              {[
                '5,000 events / month (hard cap)',
                '0 platform credits • BYOK 10/d, 150/mo',
                '2 projects • 1 seat • 1 webhook endpoint',
                '7-day hot Postgres • 30-day OCI backup',
                'MCP Tools 2–4 unlocked for analyzed runs',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link href="/login">
            <Button variant="secondary" size="lg" className="w-full">
              <span>Start Free</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Team ($29) */}
        <div className="p-7 rounded-xl bg-surface border-2 border-accent/60 space-y-6 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-caption uppercase tracking-wider text-accent font-semibold">team_29</span>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono text-accent bg-accent-subtle border border-accent/30 font-medium">Most Popular</span>
            </div>
            <div>
              <h2 className="text-title-2 font-semibold text-primary">Team</h2>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-semibold text-primary font-mono tracking-tight">$29</span>
                <span className="text-dense text-text-muted">/ month ($23 annual)</span>
              </div>
              <p className="text-dense text-text-secondary pt-2">Managed Z.ai + OCI AI credits, PAYG top-ups, and automated GitHub PR drafts.</p>
            </div>
            <ul className="space-y-2.5 pt-4 border-t border-border-subtle text-dense text-text-secondary">
              {[
                '100,000 events / month (+10% grace buffer)',
                '1,500 managed credits/mo + PAYG ($10/$25/$50)',
                '10 projects • 5 seats • 10 webhook endpoints',
                '14-day hot Postgres • 90-day OCI backup',
                'Auto GitHub Issues, PR Drafts & Daily Digests',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link href="/app/plan">
            <Button variant="primary" size="lg" className="w-full">
              <span>Upgrade to Team ($29)</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Business ($99) */}
        <div className="p-7 rounded-xl bg-surface border border-border-strong space-y-6 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-caption uppercase tracking-wider text-text-muted font-semibold">business_99</span>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono text-emerald-500 bg-emerald-500/10 border border-emerald-500/30">Priority AI</span>
            </div>
            <div>
              <h2 className="text-title-2 font-semibold text-primary">Business</h2>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-4xl font-semibold text-primary font-mono tracking-tight">$99</span>
                <span className="text-dense text-text-muted">/ month ($79 annual)</span>
              </div>
              <p className="text-dense text-text-secondary pt-2">High-concurrency managed AI, multi-repo PR drafts, RBAC, and 180-day backups.</p>
            </div>
            <ul className="space-y-2.5 pt-4 border-t border-border-subtle text-dense text-text-secondary">
              {[
                '500,000 events / month (+10% grace buffer)',
                '6,000 managed credits/mo + Auto-Top-Up PAYG',
                'Unlimited projects & seats + RBAC • 25 webhooks',
                '14-day hot Postgres • 180-day OCI backup',
                '15x AI Concurrency & Multi-Repo PR Drafts',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link href="/app/plan">
            <Button variant="secondary" size="lg" className="w-full">
              <span>Choose Business ($99)</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* AI Usage Cost Estimator */}
      <div className="p-8 rounded-xl bg-surface border border-border-subtle space-y-8 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-sm bg-accent-subtle flex items-center justify-center text-accent">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-title-3 font-semibold text-primary">Estimate Your AI Usage</h2>
            <p className="text-dense text-text-secondary">
              Calculate expected monthly model consumption. Enter your own provider rates.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Inputs */}
          <div className="space-y-5">
            <div>
              <label className="block text-caption font-medium text-text-secondary mb-1">
                Errors Captured Per Month: <span className="font-mono text-primary font-semibold">{errorsPerMonth.toLocaleString()}</span>
              </label>
              <input
                type="range"
                min="100"
                max="50000"
                step="100"
                value={errorsPerMonth}
                onChange={(e) => setErrorsPerMonth(Number(e.target.value))}
                className="w-full accent-accent cursor-pointer"
              />
              <span className="text-[11px] text-text-muted">Total exception events received via telemetry webhooks or project DSNs.</span>
            </div>

            <div>
              <label className="block text-caption font-medium text-text-secondary mb-1">
                Share of Errors Approved for Analysis: <span className="font-mono text-primary font-semibold">{approvalSharePercent}%</span>
              </label>
              <input
                type="range"
                min="5"
                max="100"
                step="5"
                value={approvalSharePercent}
                onChange={(e) => setApprovalSharePercent(Number(e.target.value))}
                className="w-full accent-accent cursor-pointer"
              />
              <span className="text-[11px] text-text-muted">
                Deduplication and triage rules filter out repeated events; only unique approved crashes call the LLM.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-caption font-medium text-text-secondary mb-1">
                  Tokens per Explanation
                </label>
                <input
                  type="number"
                  min="500"
                  max="10000"
                  step="250"
                  value={tokensPerExplanation}
                  onChange={(e) => setTokensPerExplanation(Math.max(100, Number(e.target.value)))}
                  className="w-full px-3 py-1.5 rounded-sm bg-canvas border border-border-strong text-dense font-mono text-primary focus:outline-none focus:ring-2 focus:ring-focus-ring"
                />
                <span className="text-[11px] text-text-muted">Prompt diff + 3 checks output (~2k tokens).</span>
              </div>

              <div>
                <label className="block text-caption font-medium text-text-secondary mb-1">
                  Provider Price ($ / 1M Tokens)
                </label>
                <input
                  type="number"
                  min="0.01"
                  max="50"
                  step="0.05"
                  value={pricePerMillionTokens}
                  onChange={(e) => setPricePerMillionTokens(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-1.5 rounded-sm bg-canvas border border-border-strong text-dense font-mono text-primary focus:outline-none focus:ring-2 focus:ring-focus-ring"
                />
                <span className="text-[11px] text-text-muted">E.g., $0.15 for Gemini Flash or Groq.</span>
              </div>
            </div>
          </div>

          {/* Result Box */}
          <div className="p-6 rounded-lg bg-canvas border border-border-subtle flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-caption font-mono uppercase tracking-wider text-text-muted">Estimated Provider Cost</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium text-warning bg-warning-subtle border border-warning/30">
                  Estimate, not a quote
                </span>
              </div>

              <div className="flex items-baseline gap-2 pt-2">
                <span className="text-4xl font-semibold text-primary font-mono tracking-tight">
                  ${estimatedCost.toFixed(2)}
                </span>
                <span className="text-dense text-text-muted">/ month</span>
              </div>

              <div className="pt-3 space-y-1 font-mono text-caption text-text-muted border-t border-border-subtle">
                <div className="flex justify-between">
                  <span>Unique LLM Calls:</span>
                  <span className="text-primary font-semibold">{approvedErrors.toLocaleString()} runs</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Tokens:</span>
                  <span className="text-primary font-semibold">{totalTokens.toLocaleString()} tokens</span>
                </div>
              </div>
            </div>

            {/* Formula Transparency */}
            <div className="p-3 rounded bg-surface border border-border-subtle space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-accent">
                <Info className="w-3.5 h-3.5" />
                <span>Visible Calculation Formula:</span>
              </div>
              <div className="font-mono text-[11px] text-text-muted break-all">
                ({approvedErrors.toLocaleString()} calls × {tokensPerExplanation.toLocaleString()} tokens ÷ 1,000,000) × ${pricePerMillionTokens} = ${estimatedCost.toFixed(3)}
              </div>
            </div>

            <p className="text-[11px] text-text-muted leading-relaxed">
              Note: SHA-256 fingerprint deduplication and the pre-AI human approval gate substantially reduce actual API consumption compared to raw error monitoring counts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
