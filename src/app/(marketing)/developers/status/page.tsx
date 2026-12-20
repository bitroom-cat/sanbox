'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, RefreshCw, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { Button } from '@/components/primitives/Button';
import { api } from '@/lib/api';

type SystemState = 'Healthy' | 'Degraded' | 'Unreachable';

export default function SystemStatusPage() {
  const [status, setStatus] = React.useState<SystemState | 'Checking'>('Checking');
  const [serviceInfo, setServiceInfo] = React.useState<{
    service?: string;
    version?: string;
    database?: string;
    redis?: string;
    cached?: boolean;
  } | null>(null);
  const [lastChecked, setLastChecked] = React.useState<string>('');
  const [checking, setChecking] = React.useState(false);

  const checkHealth = React.useCallback(async () => {
    setChecking(true);
    try {
      const data = await api.getPublicStatus();
      setServiceInfo({
        service: data.service,
        version: data.version,
        database: data.components?.database,
        redis: data.components?.redis,
        cached: data.cached,
      });
      if (data.status === 'ok') {
        setStatus('Healthy');
      } else {
        setStatus('Degraded');
      }
    } catch {
      try {
        const res = await fetch('/api/health', { cache: 'no-store', headers: { Accept: 'application/json' } });
        if (!res.ok) {
          setStatus('Degraded');
          return;
        }
        const fallback = await res.json();
        setStatus(fallback.status === 'ok' ? 'Healthy' : 'Degraded');
        setServiceInfo({ service: fallback.service, version: fallback.version });
      } catch {
        setStatus('Unreachable');
      }
    } finally {
      setChecking(false);
      setLastChecked(new Date().toLocaleTimeString());
    }
  }, []);

  React.useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  const dbStatus: SystemState | 'Checking' =
    serviceInfo?.database === 'ok' ? 'Healthy' : serviceInfo?.database ? 'Degraded' : status;
  const redisStatus: SystemState | 'Checking' =
    serviceInfo?.redis === 'ok' || serviceInfo?.redis === 'not_configured'
      ? 'Healthy'
      : serviceInfo?.redis
      ? 'Degraded'
      : status;

  const components = [
    { name: 'Edge Gateway Multi-Ingest (:8004 — Sentry, OTLP, SDK, Custom JSON)', status },
    { name: 'Pipeline Engine (:8001 — AI Waterfall Gate & Direct GitHub Dispatch)', status },
    { name: 'Control Server (:8000 / :8080 WG — Billing, MCP Proxy & Status Cache)', status },
    { name: 'PostgreSQL 16 (Date + Tier Partitions, Incidents, Wallets)', status: dbStatus },
    { name: 'Redis 7 (Profile Cache, Stream Wake-Up, Rate & OOC Throttles)', status: redisStatus },
    { name: 'Stateless MCP Server (:8003 — Streamable HTTP & Paywall Gate)', status },
    { name: 'Outbox Fan-Out & Email Router (Slack/Jira/Discord + P1/P2/P3 Lanes)', status },
  ];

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
          System Status
        </h1>
        <p className="text-subhead text-text-secondary leading-relaxed">
          Real-time health board reporting live reachability from the active backend gateway. No fabricated uptime percentages or simulated latencies.
        </p>
      </div>

      {/* Main Status Banner */}
      <div className="p-6 sm:p-8 rounded-lg bg-surface border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-xs">
        <div className="flex items-center gap-4">
          {status === 'Healthy' && (
            <div className="w-10 h-10 rounded-full bg-success-subtle flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-success" />
            </div>
          )}
          {status === 'Degraded' && (
            <div className="w-10 h-10 rounded-full bg-warning-subtle flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-warning" />
            </div>
          )}
          {(status === 'Unreachable' || status === 'Checking') && (
            <div className="w-10 h-10 rounded-full bg-danger-subtle flex items-center justify-center">
              <XCircle className="w-5 h-5 text-danger" />
            </div>
          )}

          <div>
            <div className="flex items-center gap-2">
              <span className="text-subhead font-semibold text-primary">All Systems: {status}</span>
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  status === 'Healthy'
                    ? 'bg-success'
                    : status === 'Degraded'
                    ? 'bg-warning'
                    : 'bg-danger'
                }`}
              />
            </div>
            <p className="text-caption text-text-muted pt-0.5">
              {lastChecked ? `Last verified at ${lastChecked}` : 'Checking live API gateway...'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={checkHealth}
            disabled={checking}
            className="gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
            <span>Check Now</span>
          </Button>
        </div>
      </div>

      {/* Subsystem Health Table */}
      <div className="space-y-4">
        <h2 className="text-subhead font-semibold text-primary">Subsystem Availability</h2>
        <div className="rounded-lg bg-surface border border-border-subtle divide-y divide-border-subtle overflow-hidden">
          {components.map((c) => (
            <div key={c.name} className="p-4 flex items-center justify-between gap-4">
              <span className="text-dense font-mono text-primary">{c.name}</span>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`w-2 h-2 rounded-full ${
                    c.status === 'Healthy'
                      ? 'bg-success'
                      : c.status === 'Degraded'
                      ? 'bg-warning'
                      : 'bg-danger'
                  }`}
                />
                <span className="text-caption font-medium text-text-secondary">{c.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {serviceInfo && (
        <div className="p-4 rounded-md bg-surface/50 border border-border-subtle font-mono text-caption text-text-muted space-y-1">
          <div>Control Service: {serviceInfo.service}</div>
          <div>Contract Version: {serviceInfo.version}</div>
          {serviceInfo.database && <div>Database: {serviceInfo.database}</div>}
          {serviceInfo.redis && <div>Redis: {serviceInfo.redis}</div>}
          {serviceInfo.cached !== undefined && <div>Status Cache (30s): {serviceInfo.cached ? 'HIT' : 'FRESH'}</div>}
        </div>
      )}
    </div>
  );
}
