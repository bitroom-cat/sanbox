'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import {
  api,
  OutboxStatusSummary,
  OutboxRecord,
  OutboxAttemptRecord,
} from '@/lib/api';
import {
  Send,
  CheckCircle2,
  Clock,
  RefreshCw,
  AlertTriangle,
  ShieldCheck,
  RotateCw,
  Trash2,
  Ticket,
  MessageSquare,
  Github,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Hash,
  Activity,
  Layers,
  RotateCcw,
  Plug,
} from 'lucide-react';

function OutboxContent() {
  const [outboxStatus, setOutboxStatus] = useState<OutboxStatusSummary | null>(null);
  const [outboxItems, setOutboxItems] = useState<OutboxRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'dead_letter' | 'failed' | 'delivered' | 'pending'>('all');
  const [connectorFilter, setConnectorFilter] = useState<'all' | 'jira' | 'slack'>('all');
  const [loadingOutbox, setLoadingOutbox] = useState(false);
  const [retryingOutboxId, setRetryingOutboxId] = useState<number | null>(null);
  const [retryingAllDlq, setRetryingAllDlq] = useState(false);
  const [expandedOutboxId, setExpandedOutboxId] = useState<number | null>(null);
  const [attemptsMap, setAttemptsMap] = useState<Record<number, OutboxAttemptRecord[]>>({});
  const [loadingAttemptsId, setLoadingAttemptsId] = useState<number | null>(null);

  const refreshOutbox = async () => {
    setLoadingOutbox(true);
    try {
      const [status, items] = await Promise.all([
        api.getOutboxStatus().catch(() => ({ pending: 0, processing: 0, delivered: 0, failed: 0, dead_letter: 0 })),
        api.getOutboxItems(
          statusFilter === 'all' ? undefined : statusFilter,
          undefined,
          100,
          connectorFilter === 'all' ? undefined : connectorFilter
        ).catch(() => []),
      ]);
      setOutboxStatus(status);
      setOutboxItems(items);
    } catch {
      // ignore
    } finally {
      setLoadingOutbox(false);
    }
  };

  useEffect(() => {
    refreshOutbox();
  }, [statusFilter, connectorFilter]);

  const handleRetryOutboxItem = async (id: number) => {
    setRetryingOutboxId(id);
    try {
      await api.retryOutboxItem(id);
      await refreshOutbox();
    } catch (err: any) {
      alert(err.message || 'Failed to retry outbox item');
    } finally {
      setRetryingOutboxId(null);
    }
  };

  const handleRetryAllDlq = async () => {
    const dlqItems = outboxItems.filter((i) => i.status === 'dead_letter' || i.raw_status === 'failed_dlq');
    if (dlqItems.length === 0) return;
    setRetryingAllDlq(true);
    try {
      for (const item of dlqItems) {
        await api.retryOutboxItem(item.id).catch(() => null);
      }
      await refreshOutbox();
    } finally {
      setRetryingAllDlq(false);
    }
  };

  const handleDeleteOutboxItem = async (id: number) => {
    if (!confirm('Are you sure you want to delete this outbox record?')) return;
    try {
      await api.deleteOutboxItem(id);
      await refreshOutbox();
    } catch (err: any) {
      alert(err.message || 'Failed to delete outbox item');
    }
  };

  const handleToggleAudit = async (id: number) => {
    if (expandedOutboxId === id) {
      setExpandedOutboxId(null);
      return;
    }
    setExpandedOutboxId(id);
    if (!attemptsMap[id]) {
      setLoadingAttemptsId(id);
      try {
        const attempts = await api.getOutboxAttempts(id);
        setAttemptsMap((prev) => ({ ...prev, [id]: attempts }));
      } catch (err) {
        console.error('Failed to fetch attempts:', err);
      } finally {
        setLoadingAttemptsId(null);
      }
    }
  };

  const renderConnectorBadge = (connectorType?: string | null) => {
    const type = (connectorType || 'jira').toLowerCase();
    if (type === 'jira') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
          <Ticket className="w-3 h-3" />
          JIRA
        </span>
      );
    }
    if (type === 'slack') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          <MessageSquare className="w-3 h-3" />
          SLACK
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
        {type.toUpperCase()}
      </span>
    );
  };

  const renderExternalReference = (item: OutboxRecord) => {
    if (item.external_url) {
      return (
        <a
          href={item.external_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-mono text-purple-600 dark:text-purple-400 hover:underline"
        >
          <span>{item.external_id || (item.target_issue_number ? `#${item.target_issue_number}` : 'External View')}</span>
          <ExternalLink className="w-3 h-3 shrink-0" />
        </a>
      );
    }
    if (item.external_id) {
      return (
        <span className="text-[11px] font-mono text-text-primary px-1.5 py-0.5 rounded bg-surface-raised border border-border-subtle">
          {item.external_id}
        </span>
      );
    }
    if (item.target_channel) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-text-secondary">
          <Hash className="w-3 h-3 text-text-muted" />
          {item.target_channel}
        </span>
      );
    }
    return <span className="text-text-muted text-[11px]">&mdash;</span>;
  };

  const dlqCount = outboxStatus?.dead_letter ?? 0;

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-5">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-text-primary flex items-center gap-2">
            <Send className="w-5 h-5 text-purple-600" />
            <span>Transactional Outbox &amp; Delivery Cockpit</span>
          </h1>
          <p className="text-xs text-text-muted mt-1">
            Reliable event delivery across Jira Cloud and Slack Bot with atomic outbox guarantees.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            href="/app/settings?tab=connectors"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Plug className="w-3.5 h-3.5" />
            <span>Connect Slack &amp; Jira</span>
          </Link>

          {dlqCount > 0 && (
            <button
              type="button"
              onClick={handleRetryAllDlq}
              disabled={retryingAllDlq}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-semibold text-rose-600 dark:text-rose-400 transition-colors shadow-2xs"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${retryingAllDlq ? 'animate-spin' : ''}`} />
              <span>{retryingAllDlq ? 'Requeuing DLQ...' : `Retry DLQ (${dlqCount})`}</span>
            </button>
          )}

          <button
            type="button"
            onClick={refreshOutbox}
            disabled={loadingOutbox}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border-subtle bg-surface hover:bg-hover text-xs font-medium text-text-secondary hover:text-text-primary transition-colors shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingOutbox ? 'animate-spin' : ''}`} />
            <span>Refresh Queue</span>
          </button>
        </div>
      </div>

      {/* Header & Status Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Delivered */}
        <div className="p-4 rounded-xl border border-border-subtle bg-surface shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-secondary">Delivered</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
            {outboxStatus?.delivered ?? 0}
          </div>
          <div className="text-[10px] text-text-muted">Jira tickets &amp; Slack dispatches</div>
        </div>

        {/* Pending In-Flight */}
        <div className="p-4 rounded-xl border border-border-subtle bg-surface shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-secondary">Pending Queue</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">
            {outboxStatus?.pending ?? 0}
          </div>
          <div className="text-[10px] text-text-muted">Awaiting worker dispatch thread</div>
        </div>

        {/* Processing */}
        <div className="p-4 rounded-xl border border-border-subtle bg-surface shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-secondary">Processing</span>
            <RefreshCw className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
            {outboxStatus?.processing ?? 0}
          </div>
          <div className="text-[10px] text-text-muted">Lease locked with idempotency guard</div>
        </div>

        {/* Dead Letter Queue */}
        <div
          className={`p-4 rounded-xl border shadow-xs space-y-1 ${
            dlqCount > 0
              ? 'border-rose-500/30 bg-rose-500/10'
              : 'border-border-subtle bg-surface'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-text-secondary">Dead Letter (DLQ)</span>
            <AlertTriangle
              className={`w-4 h-4 ${
                dlqCount > 0 ? 'text-rose-500 animate-pulse' : 'text-text-muted'
              }`}
            />
          </div>
          <div
            className={`text-2xl font-bold font-mono ${
              dlqCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-text-primary'
            }`}
          >
            {dlqCount}
          </div>
          <div className="text-[10px] text-text-muted">Max retries exceeded (manual review)</div>
        </div>
      </div>

      {/* Reliability Contract Banner */}
      <div className="p-4 rounded-xl border border-border-subtle bg-canvas flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
        <div className="text-xs space-y-1">
          <div className="font-semibold text-text-primary">
            Transactional Outbox &amp; Zero-Webhook Protocol
          </div>
          <p className="text-text-secondary leading-relaxed">
            All incident alerts to <strong>Jira Cloud</strong> and <strong>Slack Bot</strong> are committed to the outbox inside the Gate 2 human approval transaction.
            Workers execute with full exponential backoff and JQL / Block Kit deduplication keys (<code>X-Idempotency-Key</code>).
            Zero duplicate issues or alerts are created even during network partitions.
          </p>
        </div>
      </div>

      {/* Dispatch Records & Filter Bar */}
      <div className="p-5 sm:p-6 rounded-xl border border-border-subtle bg-surface shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border-subtle pb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-600" />
              <span>Outbox Dispatch Ledger</span>
            </h3>
            <span className="text-xs text-text-muted font-mono">
              ({outboxItems.length} records)
            </span>
          </div>

          {/* Dual Filter Controls: Connector & Status */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Connector Type Filter */}
            <div className="flex items-center bg-canvas border border-border-subtle rounded-md p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setConnectorFilter('all')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                  connectorFilter === 'all'
                    ? 'bg-surface text-text-primary font-semibold shadow-2xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                All Dest
              </button>
              <button
                type="button"
                onClick={() => setConnectorFilter('jira')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                  connectorFilter === 'jira'
                    ? 'bg-surface text-blue-600 dark:text-blue-400 font-semibold shadow-2xs'
                    : 'text-text-secondary hover:text-blue-500'
                }`}
              >
                <Ticket className="w-3 h-3" />
                Jira
              </button>
              <button
                type="button"
                onClick={() => setConnectorFilter('slack')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                  connectorFilter === 'slack'
                    ? 'bg-surface text-emerald-600 dark:text-emerald-400 font-semibold shadow-2xs'
                    : 'text-text-secondary hover:text-emerald-500'
                }`}
              >
                <MessageSquare className="w-3 h-3" />
                Slack
              </button>
            </div>

            {/* Status Filter */}
            <div className="flex items-center bg-canvas border border-border-subtle rounded-md p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                  statusFilter === 'all'
                    ? 'bg-surface text-text-primary font-semibold shadow-2xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                All Status
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('dead_letter')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                  statusFilter === 'dead_letter'
                    ? 'bg-surface text-rose-500 font-semibold shadow-2xs'
                    : 'text-text-secondary hover:text-rose-500'
                }`}
              >
                DLQ
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('failed')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                  statusFilter === 'failed'
                    ? 'bg-surface text-amber-500 font-semibold shadow-2xs'
                    : 'text-text-secondary hover:text-amber-500'
                }`}
              >
                Failed
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('delivered')}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                  statusFilter === 'delivered'
                    ? 'bg-surface text-emerald-500 font-semibold shadow-2xs'
                    : 'text-text-secondary hover:text-emerald-500'
                }`}
              >
                Delivered
              </button>
            </div>
          </div>
        </div>

        {/* Records Table */}
        {outboxItems.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto opacity-75" />
            <p className="text-xs font-medium text-text-primary">No outbox items matching selected filters</p>
            <p className="text-[11px] text-text-muted max-w-sm mx-auto">
              All downstream Jira issues and Slack alerts are processed and clean. If you haven&apos;t connected your team&apos;s Slack or Jira yet, set up your credentials below.
            </p>
            <div className="pt-2">
              <Link
                href="/app/settings?tab=connectors"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface border border-purple-500/30 text-purple-600 dark:text-purple-400 hover:bg-purple-500/10 text-xs font-medium transition-colors"
              >
                <Plug className="w-3.5 h-3.5" />
                <span>Configure Slack &amp; Jira Connectors</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border-subtle text-text-muted font-medium text-[11px]">
                  <th className="pb-2 w-8"></th>
                  <th className="pb-2">Destination</th>
                  <th className="pb-2">Incident / Aggregate</th>
                  <th className="pb-2">Service</th>
                  <th className="pb-2">External Ref</th>
                  <th className="pb-2">Status &amp; Retries</th>
                  <th className="pb-2">Updated / Error</th>
                  <th className="pb-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {outboxItems.map((item) => {
                  const isDlq = item.status === 'dead_letter' || item.raw_status === 'failed_dlq';
                  const isFailed = item.status === 'failed';
                  const isDelivered = item.status === 'delivered';
                  const isRetrying = retryingOutboxId === item.id;
                  const isExpanded = expandedOutboxId === item.id;

                  return (
                    <React.Fragment key={item.id}>
                      <tr
                        className={`hover:bg-canvas/50 transition-colors ${
                          isExpanded ? 'bg-canvas/30' : ''
                        }`}
                      >
                        {/* Expand Toggle */}
                        <td className="py-2.5 pl-1 pr-2">
                          <button
                            type="button"
                            onClick={() => handleToggleAudit(item.id)}
                            className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-surface-raised transition-colors"
                            title="Toggle delivery attempt history"
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5 text-purple-600" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </td>

                        {/* Destination Connector */}
                        <td className="py-2.5 pr-3">
                          <div className="flex items-center gap-1.5">
                            {renderConnectorBadge(item.connector_type)}
                            <span className="text-[11px] font-mono text-text-muted truncate max-w-[120px]">
                              {item.action_type || item.event_type}
                            </span>
                          </div>
                        </td>

                        {/* Incident Aggregate ID */}
                        <td className="py-2.5 pr-3">
                          <div className="space-y-0.5">
                            <Link
                              href={`/app/runs/${item.aggregate_id}`}
                              className="font-mono text-xs text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 font-medium"
                            >
                              <span>{item.aggregate_id.slice(0, 18)}</span>
                            </Link>
                            {item.title && (
                              <p className="text-[10px] text-text-muted truncate max-w-xs" title={item.title}>
                                {item.title}
                              </p>
                            )}
                          </div>
                        </td>

                        {/* Project / Microservice */}
                        <td className="py-2.5 pr-3 text-text-secondary text-[11px] font-mono">
                          {item.project_id || 'default'}
                        </td>

                        {/* External Reference Link */}
                        <td className="py-2.5 pr-3 whitespace-nowrap">
                          {renderExternalReference(item)}
                        </td>

                        {/* Status & Retries */}
                        <td className="py-2.5 pr-3">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                                isDelivered
                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                                  : isDlq
                                  ? 'bg-rose-500/15 text-rose-500 border border-rose-500/30'
                                  : isFailed
                                  ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30'
                                  : 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                              }`}
                            >
                              {item.status}
                            </span>
                            <span className="text-[10px] font-mono text-text-muted">
                              ({item.retry_count}/{item.max_retries})
                            </span>
                          </div>
                        </td>

                        {/* Updated / Error Details */}
                        <td className="py-2.5 pr-3 max-w-xs truncate">
                          {item.last_error ? (
                            <span
                              className="text-rose-500 font-mono text-[11px] truncate block"
                              title={item.last_error}
                            >
                              {item.last_error}
                            </span>
                          ) : (
                            <span className="text-text-muted text-[11px]">
                              {new Date(item.updated_at * 1000).toLocaleTimeString()}
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-2.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {(isDlq || isFailed || isDelivered) && (
                              <button
                                type="button"
                                onClick={() => handleRetryOutboxItem(item.id)}
                                disabled={isRetrying}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-semibold transition-colors shadow-2xs"
                                title="Requeue this event for immediate dispatch"
                              >
                                <RotateCw className={`w-3 h-3 ${isRetrying ? 'animate-spin' : ''}`} />
                                <span>{isRetrying ? 'Retrying...' : 'Retry'}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteOutboxItem(item.id)}
                              className="p-1 rounded text-text-muted hover:text-rose-500 hover:bg-canvas transition-colors"
                              title="Delete outbox record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Delivery Audit History Drawer */}
                      {isExpanded && (
                        <tr className="bg-canvas/40">
                          <td colSpan={8} className="p-4 border-t border-border-subtle/50">
                            <div className="space-y-3 pl-4 border-l-2 border-purple-500/50">
                              <div className="flex items-center justify-between text-xs">
                                <div className="font-semibold text-text-primary flex items-center gap-2">
                                  <Activity className="w-3.5 h-3.5 text-purple-600" />
                                  <span>Delivery Attempts &amp; HTTP Audit Ledger</span>
                                </div>
                                {item.idempotency_key && (
                                  <span className="text-[10px] font-mono text-text-muted">
                                    Idempotency Key: <code className="bg-surface px-1.5 py-0.5 rounded border border-border-subtle text-text-secondary">{item.idempotency_key}</code>
                                  </span>
                                )}
                              </div>

                              {loadingAttemptsId === item.id ? (
                                <div className="py-3 text-center text-xs text-text-muted flex items-center justify-center gap-2">
                                  <RefreshCw className="w-3 h-3 animate-spin text-purple-600" />
                                  <span>Loading delivery audit ledger...</span>
                                </div>
                              ) : !attemptsMap[item.id] || attemptsMap[item.id].length === 0 ? (
                                <div className="text-xs text-text-muted py-2">
                                  No delivery attempts logged yet. Event is queued for background worker pickup.
                                </div>
                              ) : (
                                <div className="overflow-x-auto">
                                  <table className="w-full text-left text-[11px]">
                                    <thead>
                                      <tr className="text-text-muted border-b border-border-subtle/50">
                                        <th className="pb-1.5 font-medium">Attempt</th>
                                        <th className="pb-1.5 font-medium">HTTP Status</th>
                                        <th className="pb-1.5 font-medium">Latency</th>
                                        <th className="pb-1.5 font-medium">Attempted At</th>
                                        <th className="pb-1.5 font-medium">Diagnostic Details</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-subtle/30 font-mono">
                                      {attemptsMap[item.id].map((att) => {
                                        const isSuccess = att.http_status && att.http_status >= 200 && att.http_status < 300;
                                        const isRateLimit = att.http_status === 429;
                                        return (
                                          <tr key={att.id}>
                                            <td className="py-1.5 pr-2">#{att.attempt_number}</td>
                                            <td className="py-1.5 pr-2">
                                              <span
                                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                                  isSuccess
                                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                                    : isRateLimit
                                                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                                    : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                                                }`}
                                              >
                                                {att.http_status ? `HTTP ${att.http_status}` : 'FAILED'}
                                              </span>
                                            </td>
                                            <td className="py-1.5 pr-2 text-text-muted">
                                              {att.latency_ms != null ? `${att.latency_ms}ms` : '—'}
                                            </td>
                                            <td className="py-1.5 pr-2 text-text-muted">
                                              {new Date(att.attempted_at * 1000).toLocaleTimeString()}
                                            </td>
                                            <td className="py-1.5 text-text-secondary truncate max-w-md">
                                              {att.error_message || att.response_body || 'Delivered successfully'}
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function OutboxPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-text-muted text-xs">Loading outbox queue...</div>}>
      <OutboxContent />
    </Suspense>
  );
}
