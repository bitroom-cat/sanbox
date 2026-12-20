'use client';

import React, { useState, useMemo } from 'react';
import {
  WorkspaceObservabilityResponse,
  WorkspaceDailyPoint,
  WorkspaceMetricsSummary,
} from '@/lib/api';
import {
  Radio,
  Activity,
  Sparkles,
  Cpu,
  Coins,
  CheckCircle2,
  ShieldAlert,
  Layers,
  GitMerge,
  Scissors,
  TrendingUp,
  FileCheck,
  Send,
  RotateCcw,
  AlertTriangle,
  FolderGit2,
  Users,
  Boxes,
  HardDrive,
  Terminal,
  Code2,
  BarChart3,
  Calendar,
  Info,
} from 'lucide-react';

export type MetricKey = keyof WorkspaceMetricsSummary;

interface MetricMeta {
  key: MetricKey;
  label: string;
  category: 'ingestion' | 'ai_tokens' | 'triage_safety' | 'clustering' | 'outbox_webhooks' | 'workspace_capacity';
  icon: React.ComponentType<{ className?: string }>;
  unit: string;
  description: string;
  format: (val: number) => string;
}

export const METRICS_CATALOG: MetricMeta[] = [
  // 1. Ingestion & Incidents
  {
    key: 'raw_events_ingested',
    label: 'Raw Events Ingested',
    category: 'ingestion',
    icon: Radio,
    unit: 'events',
    description: 'Total incoming telemetry payloads received by Server A Edge Gateway.',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'unique_incidents',
    label: 'Unique Incidents',
    category: 'ingestion',
    icon: Activity,
    unit: 'incidents',
    description: 'Distinct crash fingerprints triaged and tracked in the workspace.',
    format: (v) => v.toLocaleString(),
  },

  // 2. AI Reasoning & Tokens
  {
    key: 'ai_runs',
    label: 'AI Investigations',
    category: 'ai_tokens',
    icon: Sparkles,
    unit: 'runs',
    description: 'Autonomous deep root-cause investigations performed by AI Reasoner.',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'managed_input_tokens',
    label: 'Managed Input Tokens',
    category: 'ai_tokens',
    icon: Cpu,
    unit: 'tokens',
    description: 'Context and prompt tokens processed via Meridian managed AI models.',
    format: (v) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v.toLocaleString(),
  },
  {
    key: 'managed_output_tokens',
    label: 'Managed Output Tokens',
    category: 'ai_tokens',
    icon: Cpu,
    unit: 'tokens',
    description: 'Diagnostic completion and patch tokens generated during triage.',
    format: (v) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v.toLocaleString(),
  },
  {
    key: 'managed_token_cost',
    label: 'Managed Token Cost',
    category: 'ai_tokens',
    icon: Coins,
    unit: 'USD',
    description: 'Cumulative infrastructure LLM spend billed to workspace ($0 for BYOK).',
    format: (v) => `$${Number(v).toFixed(2)}`,
  },

  // 3. Dual-Gate Triage & Safety
  {
    key: 'gate1_promotions',
    label: 'Gate 1 Promotions',
    category: 'triage_safety',
    icon: CheckCircle2,
    unit: 'promoted',
    description: 'High-severity or genuine incidents promoted through Gate 1.',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'gate1_dismissals',
    label: 'Gate 1 Dismissals',
    category: 'triage_safety',
    icon: ShieldAlert,
    unit: 'dismissed',
    description: 'Benign, test, or flaky noise suppressed before AI reasoning.',
    format: (v) => v.toLocaleString(),
  },

  // 4. Clustering & Deduplication
  {
    key: 'clusters_created',
    label: 'Clusters Formed',
    category: 'clustering',
    icon: Layers,
    unit: 'clusters',
    description: 'Semantic incident clusters established as root issue entities.',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'cluster_merges',
    label: 'Cluster Merges',
    category: 'clustering',
    icon: GitMerge,
    unit: 'merges',
    description: 'Correlated incident variants merged into existing root clusters.',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'cluster_unmerges',
    label: 'Cluster Unmerges',
    category: 'clustering',
    icon: Scissors,
    unit: 'unmerges',
    description: 'Incidents manually or policy-dissociated from parent clusters.',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'incidents_collapsed',
    label: 'Incidents Collapsed',
    category: 'clustering',
    icon: TrendingUp,
    unit: 'collapsed',
    description: 'Total duplicate errors rolled up, preventing ticket storm cascades.',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'investigations_saved',
    label: 'Triage Hours Saved',
    category: 'clustering',
    icon: FileCheck,
    unit: 'hours',
    description: 'Human SRE engineering hours saved by automated cluster deduplication.',
    format: (v) => `${Number(v).toFixed(1)} hrs`,
  },

  // 5. Outbox & Webhooks
  {
    key: 'issues_published',
    label: 'Issues Published',
    category: 'outbox_webhooks',
    icon: Send,
    unit: 'tickets',
    description: 'Triage reports dispatched to GitHub, Jira, or issue trackers.',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'webhook_deliveries',
    label: 'Outbox Deliveries',
    category: 'outbox_webhooks',
    icon: Radio,
    unit: 'deliveries',
    description: 'Successful external payloads dispatched through Outbox Engine.',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'outbox_retries',
    label: 'Outbox Retries',
    category: 'outbox_webhooks',
    icon: RotateCcw,
    unit: 'retries',
    description: 'Jittered exponential backoff attempts under rate limits (HTTP 429).',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'outbox_failures',
    label: 'Outbox Failures (DLQ)',
    category: 'outbox_webhooks',
    icon: AlertTriangle,
    unit: 'failed',
    description: 'Dead-lettered deliveries awaiting operator inspection or replay.',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'outbox_delivery_rate',
    label: 'Delivery Success Rate',
    category: 'outbox_webhooks',
    icon: CheckCircle2,
    unit: '%',
    description: 'Percentage of successful outbox deliveries across all channels.',
    format: (v) => `${Number(v).toFixed(1)}%`,
  },

  // 6. Workspace Capacity & Operations
  {
    key: 'active_projects',
    label: 'Active Microservices',
    category: 'workspace_capacity',
    icon: FolderGit2,
    unit: 'services',
    description: 'Distinct microservices sending live telemetry to this workspace.',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'active_users',
    label: 'Active Team Members',
    category: 'workspace_capacity',
    icon: Users,
    unit: 'members',
    description: 'Team members and collaborators active within the billing cycle.',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'integrations_connected',
    label: 'Connected Connectors',
    category: 'workspace_capacity',
    icon: Boxes,
    unit: 'connectors',
    description: 'Enabled destination connectors (Slack, Jira, Webhooks).',
    format: (v) => v.toLocaleString(),
  },
  {
    key: 'storage_used_gb',
    label: 'Storage Consumed',
    category: 'workspace_capacity',
    icon: HardDrive,
    unit: 'GB',
    description: 'Total payload, run state, and audit log storage utilized.',
    format: (v) => `${Number(v).toFixed(3)} GB`,
  },
  {
    key: 'api_requests',
    label: 'Control Plane API Requests',
    category: 'workspace_capacity',
    icon: Terminal,
    unit: 'requests',
    description: 'API invocations processed by Control Plane and Edge Gateway.',
    format: (v) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v.toLocaleString(),
  },
  {
    key: 'mcp_calls',
    label: 'MCP IDE Tool Invocations',
    category: 'workspace_capacity',
    icon: Code2,
    unit: 'calls',
    description: 'Model Context Protocol calls from Cursor, Windsurf, & Claude IDEs.',
    format: (v) => v.toLocaleString(),
  },
];

interface WorkspaceObservabilityGraphsProps {
  data: WorkspaceObservabilityResponse | null;
  loading: boolean;
  days: number;
  onDaysChange: (d: number) => void;
}

export function WorkspaceObservabilityGraphs({
  data,
  loading,
  days,
  onDaysChange,
}: WorkspaceObservabilityGraphsProps) {
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>('raw_events_ingested');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const activeMeta = useMemo(() => {
    return METRICS_CATALOG.find((m) => m.key === selectedMetric) || METRICS_CATALOG[0];
  }, [selectedMetric]);

  const filteredMetrics = useMemo(() => {
    if (selectedCategory === 'all') return METRICS_CATALOG;
    return METRICS_CATALOG.filter((m) => m.category === selectedCategory);
  }, [selectedCategory]);

  const history = useMemo(() => {
    return data?.history || [];
  }, [data]);

  const summary = useMemo(() => {
    return data?.summary || ({} as WorkspaceMetricsSummary);
  }, [data]);

  // SVG Chart Geometry Calculations
  const chartData = useMemo(() => {
    const width = 800;
    const height = 220;
    const padTop = 20;
    const padBottom = 30;
    const padLeft = 50;
    const padRight = 20;

    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const baselineY = padTop + plotH;

    if (!history.length) {
      return {
        points: [] as { x: number; y: number; value: number; date: string }[],
        maxVal: 1,
        minVal: 0,
        pathD: '',
        areaD: '',
        yTicks: [] as { y: number; val: number }[],
        width,
        height,
        padLeft,
        padRight,
        plotW,
        plotH,
        padBottom,
        baselineY,
      };
    }

    const values = history.map((pt) => Number(pt[selectedMetric] ?? 0));
    const maxVal = Math.max(...values, 1);
    const minVal = Math.min(...values, 0);

    const points = history.map((pt, idx) => {
      const x = padLeft + (idx / Math.max(1, history.length - 1)) * plotW;
      const v = Number(pt[selectedMetric] ?? 0);
      const normY = maxVal === minVal ? 0.5 : (v - minVal) / (maxVal - minVal);
      const y = padTop + plotH - normY * plotH;
      return { x, y, value: v, date: pt.date };
    });

    // Build SVG smooth path
    let pathD = '';
    if (points.length > 0) {
      pathD = `M ${points[0].x} ${points[0].y}`;
      for (let i = 0; i < points.length - 1; i++) {
        const curr = points[i];
        const next = points[i + 1];
        const cp1x = curr.x + (next.x - curr.x) / 2;
        const cp1y = curr.y;
        const cp2x = curr.x + (next.x - curr.x) / 2;
        const cp2y = next.y;
        pathD += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${next.x} ${next.y}`;
      }
    }

    const areaD = points.length > 0
      ? `${pathD} L ${points[points.length - 1].x} ${baselineY} L ${points[0].x} ${baselineY} Z`
      : '';

    // 4 Y-ticks
    const yTicks = [
      { y: padTop, val: maxVal },
      { y: padTop + plotH * 0.33, val: minVal + (maxVal - minVal) * 0.66 },
      { y: padTop + plotH * 0.66, val: minVal + (maxVal - minVal) * 0.33 },
      { y: padTop + plotH, val: minVal },
    ];

    return { points, maxVal, minVal, pathD, areaD, yTicks, width, height, padLeft, padRight, plotW, plotH, padBottom, baselineY };
  }, [history, selectedMetric]);

  const categories = [
    { id: 'all', label: 'All 24 Parameters' },
    { id: 'ingestion', label: '⚡ Ingestion & Incidents' },
    { id: 'ai_tokens', label: '🤖 AI & Tokens' },
    { id: 'triage_safety', label: '🛡️ Dual-Gate Triage' },
    { id: 'clustering', label: '🧩 Clustering & Compression' },
    { id: 'outbox_webhooks', label: '📡 Outbox & Webhooks' },
    { id: 'workspace_capacity', label: '🏢 Capacity & Operations' },
  ];

  return (
    <div className="space-y-5 pt-4">
      {/* Section Header with Timeframe Selectors */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-subtle pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-purple-600 shrink-0" />
              <span>Workspace Observability &amp; Usage Analytics</span>
            </h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
              Per-Workspace
            </span>
          </div>
          <p className="text-xs text-text-muted mt-1">
            Observe real-time telemetry, AI token expenditure, incident compression, and outbox velocity across 24 monitored parameters.
          </p>
        </div>

        {/* Days Window Selector */}
        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-surface border border-border-subtle self-start sm:self-auto shadow-2xs">
          <Calendar className="w-3.5 h-3.5 text-text-muted ml-1.5" />
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onDaysChange(d)}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                days === d
                  ? 'bg-purple-600 text-white shadow-2xs'
                  : 'text-text-muted hover:text-text-primary'
              }`}
            >
              {d}D
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedCategory(c.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              selectedCategory === c.id
                ? 'bg-purple-600 text-white shadow-2xs'
                : 'bg-surface border border-border-subtle text-text-secondary hover:text-text-primary hover:bg-hover'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Main Interactive Graph Card */}
      <div className="p-5 rounded-xl border border-border-subtle bg-surface shadow-xs space-y-4">
        {/* Graph Meta Info & Focused Metric */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-600 border border-purple-500/20">
              <activeMeta.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-text-primary">{activeMeta.label}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface-raised border border-border-subtle text-text-muted">
                  {activeMeta.unit}
                </span>
              </div>
              <p className="text-xs text-text-muted mt-0.5">{activeMeta.description}</p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-xs text-text-muted block">Current Period Total</span>
            <span className="text-2xl font-bold font-mono text-text-primary">
              {activeMeta.format(Number(summary[selectedMetric] ?? 0))}
            </span>
          </div>
        </div>

        {/* SVG Area & Line Chart */}
        <div className="relative pt-2">
          {loading ? (
            <div className="h-56 sm:h-64 flex items-center justify-center text-xs text-text-muted">
              Loading workspace telemetry metrics...
            </div>
          ) : !history.length ? (
            <div className="h-56 sm:h-64 flex items-center justify-center text-xs text-text-muted">
              No telemetry captured in the selected window.
            </div>
          ) : (
            <div className="relative w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${chartData.width} ${chartData.height}`}
                className="w-full h-56 sm:h-64 overflow-visible select-none"
                onMouseLeave={() => setHoverIndex(null)}
              >
                <defs>
                  <linearGradient id="metricAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Gridlines & Y-Axis Labels */}
                {chartData.yTicks.map((t, idx) => (
                  <g key={idx}>
                    <line
                      x1={chartData.padLeft}
                      y1={t.y}
                      x2={chartData.width - chartData.padRight}
                      y2={t.y}
                      stroke="currentColor"
                      strokeDasharray="4 4"
                      className="text-border-subtle/60"
                      strokeWidth={1}
                    />
                    <text
                      x={chartData.padLeft - 8}
                      y={t.y + 3.5}
                      textAnchor="end"
                      className="fill-text-muted text-[10px] font-mono"
                    >
                      {activeMeta.format(t.val)}
                    </text>
                  </g>
                ))}

                {/* Area Gradient Fill */}
                <path d={chartData.areaD} fill="url(#metricAreaGrad)" />

                {/* Spline Line */}
                <path
                  d={chartData.pathD}
                  fill="none"
                  stroke="#8b5cf6"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Interactive Hover Point & Vertical Crosshair */}
                {chartData.points.map((pt, idx) => {
                  const isHovered = hoverIndex === idx;
                  return (
                    <g key={idx}>
                      {/* Invisible wider target for mouse events */}
                      <rect
                        x={pt.x - (chartData.plotW / Math.max(1, chartData.points.length)) / 2}
                        y={0}
                        width={chartData.plotW / Math.max(1, chartData.points.length)}
                        height={chartData.height}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoverIndex(idx)}
                      />

                      {isHovered && (
                        <>
                          <line
                            x1={pt.x}
                            y1={chartData.yTicks[0].y}
                            x2={pt.x}
                            y2={chartData.baselineY}
                            stroke="#8b5cf6"
                            strokeWidth={1.5}
                            strokeDasharray="3 3"
                          />
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={5.5}
                            className="fill-purple-600 stroke-white dark:stroke-surface-raised stroke-2"
                          />
                        </>
                      )}
                    </g>
                  );
                })}

                {/* X-Axis Date Ticks */}
                {chartData.points.map((pt, idx) => {
                  const step = Math.ceil(chartData.points.length / 7);
                  if (idx % step !== 0 && idx !== chartData.points.length - 1) return null;
                  const dateLabel = pt.date ? pt.date.slice(5) : '';
                  return (
                    <text
                      key={idx}
                      x={pt.x}
                      y={chartData.height - 8}
                      textAnchor="middle"
                      className="fill-text-muted text-[10px] font-mono"
                    >
                      {dateLabel}
                    </text>
                  );
                })}
              </svg>

              {/* Floating Tooltip Box */}
              {hoverIndex !== null && chartData.points[hoverIndex] && (
                <div
                  className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-full px-3 py-1.5 rounded-lg bg-surface-raised border border-border-subtle shadow-md text-xs font-mono z-20 whitespace-nowrap"
                  style={{
                    left: `${(chartData.points[hoverIndex].x / chartData.width) * 100}%`,
                    top: `${Math.max(10, (chartData.points[hoverIndex].y / chartData.height) * 100 - 10)}%`,
                  }}
                >
                  <div className="text-text-muted text-[10px]">{chartData.points[hoverIndex].date}</div>
                  <div className="font-bold text-text-primary text-xs mt-0.5">
                    {activeMeta.format(chartData.points[hoverIndex].value)} {activeMeta.unit}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Grid of All Monitored Parameter Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-text-secondary">
            Select Any Parameter Below to Plot Live Graph:
          </span>
          <span className="text-text-muted font-mono">
            Showing {filteredMetrics.length} of 24 Parameters
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredMetrics.map((meta) => {
            const isSelected = selectedMetric === meta.key;
            const Icon = meta.icon;
            const val = Number(summary[meta.key] ?? 0);

            return (
              <button
                key={meta.key}
                type="button"
                onClick={() => setSelectedMetric(meta.key)}
                className={`p-3.5 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                  isSelected
                    ? 'border-purple-600 bg-surface shadow-xs ring-1 ring-purple-600'
                    : 'border-border-subtle bg-surface hover:border-border hover:bg-hover'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-md ${isSelected ? 'bg-purple-600 text-white' : 'bg-surface-raised text-text-muted'}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-semibold text-text-primary truncate">
                        {meta.label}
                      </span>
                    </div>

                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-surface-raised text-text-muted shrink-0">
                      {meta.unit}
                    </span>
                  </div>

                  <p className="text-[11px] text-text-muted mt-2 line-clamp-2 leading-relaxed">
                    {meta.description}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-border-subtle/50 flex items-baseline justify-between">
                  <span className="text-lg font-bold font-mono text-text-primary">
                    {meta.format(val)}
                  </span>
                  <span className={`text-[10px] font-semibold ${isSelected ? 'text-purple-600' : 'text-text-muted'}`}>
                    {isSelected ? 'Plotting' : 'Click to Plot'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
