'use client';

import React, { useState, useEffect, Suspense } from 'react';
import {
  api,
  WorkspacePlanDetails,
  WorkspaceUsageSummary,
  WorkspaceObservabilityResponse,
} from '@/lib/api';
import { Button } from '@/components/primitives/Button';
import { WorkspaceObservabilityGraphs } from '@/components/WorkspaceObservabilityGraphs';
import {
  CreditCard,
  CheckCircle2,
  Key,
  RotateCw,
  Check,
  RefreshCw,
  ArrowUpRight,
} from 'lucide-react';

function PlanContent() {
  const [planDetails, setPlanDetails] = useState<WorkspacePlanDetails | null>(null);
  const [usageSummary, setUsageSummary] = useState<WorkspaceUsageSummary | null>(null);
  const [metricsData, setMetricsData] = useState<WorkspaceObservabilityResponse | null>(null);
  const [metricsDays, setMetricsDays] = useState<number>(14);
  const [loading, setLoading] = useState(true);
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [licenseKeyInput, setLicenseKeyInput] = useState('');
  const [redeemingLicense, setRedeemingLicense] = useState(false);
  const [licenseSuccessMsg, setLicenseSuccessMsg] = useState<string | null>(null);
  const [licenseErrorMsg, setLicenseErrorMsg] = useState<string | null>(null);

  const refreshPlanAndUsage = async (daysOverride?: number) => {
    setLoading(true);
    setLoadingMetrics(true);
    const targetDays = daysOverride !== undefined ? daysOverride : metricsDays;
    try {
      const [p, u, m] = await Promise.all([
        api.getWorkspacePlan().catch(() => null),
        api.getWorkspaceUsage().catch(() => null),
        api.getWorkspaceObservabilityMetrics(undefined, targetDays).catch(() => null),
      ]);
      if (p) setPlanDetails(p);
      if (u) setUsageSummary(u);
      if (m) setMetricsData(m);
    } catch {
      // ignore
    } finally {
      setLoading(false);
      setLoadingMetrics(false);
    }
  };

  useEffect(() => {
    refreshPlanAndUsage();
  }, [metricsDays]);

  const handleRedeemLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!licenseKeyInput.trim()) return;
    setRedeemingLicense(true);
    setLicenseSuccessMsg(null);
    setLicenseErrorMsg(null);
    try {
      const res = await api.redeemLicense(licenseKeyInput.trim());
      setLicenseSuccessMsg(`Activated ${res.plan_id.toUpperCase()} plan for ${res.days_granted} days.`);
      setLicenseKeyInput('');
      await refreshPlanAndUsage();
    } catch (err: any) {
      setLicenseErrorMsg(err.message || 'Invalid or expired license key.');
    } finally {
      setRedeemingLicense(false);
    }
  };

  const plans = [
    {
      id: 'free',
      name: 'Developer Free',
      price: '$0',
      period: 'forever',
      features: [
        '5,000 events / month (hard 429 cap)',
        '0 credits • BYOK 10/day, 150/month',
        '2 projects • 1 seat • 1 webhook',
        '7-day hot Postgres / 30-day backup',
        'MCP Server enabled',
      ],
      isCurrent: planDetails?.plan_id === 'free',
    },
    {
      id: 'team_29',
      name: 'Team',
      price: '$29',
      period: 'per month',
      popular: true,
      features: [
        '100,000 events / month (+10% grace)',
        '1,500 credits / mo + PAYG ($10/$25/$50)',
        '10 projects • 5 seats • 10 webhooks',
        '14-day hot Postgres / 90-day backup',
        'Auto GitHub Issues, PR Drafts & Digests',
      ],
      isCurrent: planDetails?.plan_id === 'team_29' || !planDetails?.plan_id,
    },
    {
      id: 'business_99',
      name: 'Business',
      price: '$99',
      period: 'per month',
      features: [
        '500,000 events / month (+10% grace)',
        '6,000 credits / mo + Auto-Top-Up PAYG',
        'Unlimited projects & seats + RBAC',
        '14-day hot Postgres / 180-day backup',
        'Priority 15x AI & Multi-Repo PR Drafts',
      ],
      isCurrent: planDetails?.plan_id === 'business_99',
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary">
            Plan &amp; Usage
          </h1>
          <p className="text-xs text-text-muted mt-1">
            Manage your subscription, monitor monthly limits, and view workspace entitlements.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refreshPlanAndUsage()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border-subtle bg-surface hover:bg-hover text-xs text-text-secondary hover:text-text-primary transition-colors shadow-2xs self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Current Plan Overview Card */}
      <div className="p-5 sm:p-6 rounded-xl border border-border-subtle bg-surface shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-subtle">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">Current Plan</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 uppercase">
                {planDetails?.days_remaining !== undefined && planDetails?.days_remaining !== null
                  ? `${planDetails.days_remaining} Days Left`
                  : 'Active'}
              </span>
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <h2 className="text-2xl font-bold text-text-primary">
                {planDetails?.plan_name || 'Team'}
              </h2>
              <span className="text-sm font-semibold text-text-muted">
                ${planDetails?.monthly_price_usd ?? 29} / month
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="primary" className="text-xs font-semibold gap-1.5 shadow-xs">
              <span>Change Plan</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* Plan Terms & Inclusions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
          <div>
            <span className="text-[11px] text-text-muted block">Monthly Events</span>
            <span className="text-sm font-semibold text-text-primary font-mono mt-0.5 block">
              {(planDetails?.max_monthly_events ?? 500000).toLocaleString()}
            </span>
          </div>

          <div>
            <span className="text-[11px] text-text-muted block">Microservices</span>
            <span className="text-sm font-semibold text-text-primary font-mono mt-0.5 block">
              Up to {planDetails?.max_projects ?? 10}
            </span>
          </div>

          <div>
            <span className="text-[11px] text-text-muted block">Team Seats</span>
            <span className="text-sm font-semibold text-text-primary font-mono mt-0.5 block">
              {planDetails?.max_seats ?? 5} members
            </span>
          </div>

          <div>
            <span className="text-[11px] text-text-muted block">Log Retention</span>
            <span className="text-sm font-semibold text-text-primary font-mono mt-0.5 block">
              30 Days
            </span>
          </div>
        </div>
      </div>

      {/* Usage & Metering Progress */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-text-primary">
          Current Period Usage
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Metric 1: Monthly Events */}
          <div className="p-4 rounded-xl border border-border-subtle bg-surface space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-text-secondary">Events Ingested</span>
              <span className="font-mono font-bold text-text-primary">
                {usageSummary?.events_usage_percent ?? 0}%
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-surface-raised overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  (usageSummary?.events_usage_percent ?? 0) > 90
                    ? 'bg-rose-500'
                    : (usageSummary?.events_usage_percent ?? 0) > 75
                    ? 'bg-amber-500'
                    : 'bg-purple-600'
                }`}
                style={{ width: `${Math.min(usageSummary?.events_usage_percent ?? 0, 100)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-text-muted font-mono">
              <span>{(usageSummary?.events_ingested ?? 0).toLocaleString()} used</span>
              <span>{(usageSummary?.events_limit ?? 500000).toLocaleString()} cap</span>
            </div>
          </div>

          {/* Metric 2: Microservices */}
          <div className="p-4 rounded-xl border border-border-subtle bg-surface space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-text-secondary">Connected Services</span>
              <span className="font-mono font-bold text-text-primary">
                {Math.round(((usageSummary?.gate1_promotions ?? 1) / (planDetails?.max_projects ?? 10)) * 100)}%
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-surface-raised overflow-hidden">
              <div
                className="h-full bg-purple-600 transition-all duration-500 rounded-full"
                style={{ width: `${Math.min(Math.round(((usageSummary?.gate1_promotions ?? 1) / (planDetails?.max_projects ?? 10)) * 100), 100)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-text-muted font-mono">
              <span>{usageSummary?.gate1_promotions ?? 1} active</span>
              <span>{planDetails?.max_projects ?? 10} allowed</span>
            </div>
          </div>

          {/* Metric 3: Team Seats */}
          <div className="p-4 rounded-xl border border-border-subtle bg-surface space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-text-secondary">Team Seats</span>
              <span className="font-mono font-bold text-text-primary">
                {Math.round((1 / (planDetails?.max_seats ?? 5)) * 100)}%
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-surface-raised overflow-hidden">
              <div
                className="h-full bg-purple-600 transition-all duration-500 rounded-full"
                style={{ width: `${Math.min(Math.round((1 / (planDetails?.max_seats ?? 5)) * 100), 100)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-text-muted font-mono">
              <span>1 member</span>
              <span>{planDetails?.max_seats ?? 5} seats</span>
            </div>
          </div>
        </div>
      </div>

      {/* Full 24-Parameter Workspace Observability & Graphs */}
      <WorkspaceObservabilityGraphs
        data={metricsData}
        loading={loadingMetrics}
        days={metricsDays}
        onDaysChange={(d) => {
          setMetricsDays(d);
          refreshPlanAndUsage(d);
        }}
      />

      {/* Available Plans Comparison */}
      <div className="space-y-3 pt-2">
        <h2 className="text-sm font-semibold text-text-primary">
          Available Plans
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                plan.isCurrent
                  ? 'border-purple-600 bg-surface shadow-xs ring-1 ring-purple-600'
                  : 'border-border-subtle bg-surface hover:border-border'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-text-primary">{plan.name}</span>
                  {plan.popular && !plan.isCurrent && (
                    <span className="text-[10px] font-bold text-purple-600 bg-purple-500/10 px-2 py-0.5 rounded-full uppercase">
                      Popular
                    </span>
                  )}
                  {plan.isCurrent && (
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full uppercase">
                      Current
                    </span>
                  )}
                </div>

                <div className="mt-2 mb-3">
                  <span className="text-xl font-bold font-mono text-text-primary">{plan.price}</span>
                  <span className="text-xs text-text-muted ml-1">/ {plan.period}</span>
                </div>

                <ul className="space-y-2 text-xs text-text-secondary">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 mt-4 border-t border-border-subtle/50">
                {plan.isCurrent ? (
                  <button
                    disabled
                    className="w-full py-1.5 text-xs font-semibold rounded-lg bg-surface-raised text-text-muted cursor-default text-center"
                  >
                    Active Plan
                  </button>
                ) : (
                  <Button
                    variant="secondary"
                    className="w-full text-xs font-semibold py-1.5 justify-center hover:border-purple-600 hover:text-purple-600"
                  >
                    Select {plan.name}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Redeem License / Voucher Key */}
      <div className="p-5 rounded-xl border border-border-subtle bg-surface space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-text-primary flex items-center gap-1.5">
            <Key className="w-4 h-4 text-purple-600" />
            <span>Redeem License Key or Promo Code</span>
          </h2>
          <p className="text-xs text-text-muted mt-0.5">
            Enter an evaluation license key or coupon to activate plan extensions.
          </p>
        </div>

        <form onSubmit={handleRedeemLicense} className="flex flex-col sm:flex-row gap-2 max-w-md">
          <input
            type="text"
            value={licenseKeyInput}
            onChange={(e) => setLicenseKeyInput(e.target.value)}
            placeholder="e.g. BETA-TEAM-2026"
            className="flex-1 px-3 py-1.5 bg-canvas border border-border-subtle rounded-md text-xs font-mono text-text-primary uppercase placeholder:normal-case placeholder:text-text-muted focus:outline-none focus:border-purple-600"
          />
          <Button
            type="submit"
            disabled={redeemingLicense || !licenseKeyInput.trim()}
            className="text-xs py-1.5 px-4 bg-purple-600 hover:bg-purple-700 text-white shrink-0"
          >
            {redeemingLicense ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
            <span>{redeemingLicense ? 'Applying...' : 'Apply Code'}</span>
          </Button>
        </form>

        {licenseSuccessMsg && (
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
            {licenseSuccessMsg}
          </p>
        )}
        {licenseErrorMsg && (
          <p className="text-xs text-rose-500 font-medium">
            {licenseErrorMsg}
          </p>
        )}
      </div>
    </div>
  );
}

export default function PlanPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-text-muted text-xs">Loading plan configuration...</div>}>
      <PlanContent />
    </Suspense>
  );
}
