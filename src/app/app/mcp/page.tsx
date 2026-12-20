'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useWorkspace } from '@/context/WorkspaceContext';
import {
  api,
  McpHealth,
  McpManifest,
  McpConfigResponse,
  McpTool,
  RunItem,
} from '@/lib/api';
import {
  Bot,
  ArrowLeft,
  Sparkles,
  Terminal,
  ShieldCheck,
  CheckCircle2,
  Boxes,
  Play,
  Copy,
  Check,
  RefreshCw,
  FileJson,
  AlertTriangle,
  FolderKanban,
  FileCode,
  ChevronDown,
  Layers,
  Code2,
} from 'lucide-react';

function McpPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentWorkspace, isGlobal, selectWorkspace } = useWorkspace();

  // MCP state
  const [health, setHealth] = useState<McpHealth | null>(null);
  const [manifest, setManifest] = useState<McpManifest | null>(null);
  const [config, setConfig] = useState<McpConfigResponse | null>(null);
  const [runs, setRuns] = useState<RunItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Client IDE selector: 'cursor' | 'claude' | 'windsurf' | 'stdio'
  const [clientTab, setClientTab] = useState<'cursor' | 'claude' | 'windsurf' | 'stdio'>('cursor');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Optional Developer Workbench state
  const [selectedTool, setSelectedTool] = useState<string>('list_incidents');
  const [selectedRunId, setSelectedRunId] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('');
  const [limitCount, setLimitCount] = useState<number>(5);
  const [executing, setExecuting] = useState(false);
  const [execResult, setExecResult] = useState<any | null>(null);
  const [execError, setExecError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [h, m, c, r] = await Promise.all([
        api.getMcpHealth().catch(() => null),
        api.getMcpManifest().catch(() => null),
        api.getMcpConfig().catch(() => null),
        api.getRuns(currentWorkspace !== 'global' ? currentWorkspace : undefined).catch(() => []),
      ]);
      setHealth(h);
      setManifest(m);
      setConfig(c);
      setRuns(r);
      if (r.length > 0 && !selectedRunId) {
        setSelectedRunId(r[0].id);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to connect to MCP backend');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentWorkspace]);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleExecuteTool = async () => {
    setExecuting(true);
    setExecError(null);
    try {
      let args: Record<string, any> = {};
      if (selectedTool === 'list_incidents') {
        args = {
          limit: limitCount,
          status: statusFilter,
          severity: severityFilter || undefined,
          project_id: currentWorkspace !== 'global' ? currentWorkspace : undefined,
        };
      } else {
        if (!selectedRunId) {
          throw new Error('Please select or specify a target Incident Run ID');
        }
        args = { run_id: selectedRunId };
      }

      const res = await api.executeMcpTool(selectedTool, args);
      setExecResult(res);
    } catch (err: any) {
      setExecError(err?.message || 'Failed to execute tool');
      setExecResult(null);
    } finally {
      setExecuting(false);
    }
  };

  const rpcEndpoint = config?.cursor?.mcpServers?.meridian?.url || 'http://127.0.0.1:8002/api/mcp/rpc';

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4 sm:p-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="border-b border-border-subtle pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (!isGlobal) selectWorkspace('global');
                router.push('/app/overview');
              }}
              className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors font-medium group"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back to Overview</span>
            </button>
            <span className="text-text-muted">•</span>
            <span className="text-xs font-mono text-purple-600 dark:text-purple-400">Model Context Protocol</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="w-9 h-9 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-text-primary">
                  Model Context Protocol (MCP)
                </h1>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                  JSON-RPC 2.0
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border-subtle bg-surface hover:bg-hover text-xs font-medium text-text-secondary transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Primary MCP Endpoint Card */}
      <div className="p-5 rounded-xl border border-purple-500/30 bg-purple-500/5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
              <Terminal className="w-4 h-4 text-purple-600" />
              <span>Protocol Endpoint</span>
            </h2>
          </div>
          <span className="font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-surface border border-purple-500/20 text-purple-600 dark:text-purple-400 shrink-0">
            HTTP POST / SSE
          </span>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={rpcEndpoint}
            className="w-full px-3 py-2 bg-surface border border-border-subtle rounded-md text-xs font-mono text-text-primary select-all"
          />
          <button
            type="button"
            onClick={() => handleCopy(rpcEndpoint, 'endpoint')}
            className="px-3.5 py-2 rounded-md bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors shadow-xs"
          >
            {copiedKey === 'endpoint' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedKey === 'endpoint' ? 'Copied' : 'Copy Endpoint'}</span>
          </button>
        </div>
      </div>

      {/* 1-Click IDE Client Setup */}
      <div className="p-5 rounded-xl border border-border-subtle bg-surface shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-subtle pb-3">
          <div>
            <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
              <Code2 className="w-4 h-4 text-purple-600" />
              <span>IDE Configuration</span>
            </h2>
          </div>

          {/* IDE Selector */}
          <div className="flex items-center gap-1 bg-surface-raised p-1 rounded-lg border border-border-subtle text-xs">
            <button
              onClick={() => setClientTab('cursor')}
              className={`px-3 py-1 rounded font-medium transition-colors ${
                clientTab === 'cursor' ? 'bg-purple-600 text-white shadow-xs' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              Cursor
            </button>
            <button
              onClick={() => setClientTab('claude')}
              className={`px-3 py-1 rounded font-medium transition-colors ${
                clientTab === 'claude' ? 'bg-purple-600 text-white shadow-xs' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              Claude Desktop
            </button>
            <button
              onClick={() => setClientTab('windsurf')}
              className={`px-3 py-1 rounded font-medium transition-colors ${
                clientTab === 'windsurf' ? 'bg-purple-600 text-white shadow-xs' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              Windsurf
            </button>
            <button
              onClick={() => setClientTab('stdio')}
              className={`px-3 py-1 rounded font-medium transition-colors ${
                clientTab === 'stdio' ? 'bg-purple-600 text-white shadow-xs' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              STDIO CLI
            </button>
          </div>
        </div>

        {/* Configuration Code Blocks */}
        {clientTab === 'cursor' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-muted">
                Save to <code className="text-purple-600 font-mono">.cursor/mcp.json</code> in your project root:
              </span>
              <button
                onClick={() => handleCopy(JSON.stringify(config?.cursor || { mcpServers: { meridian: { url: rpcEndpoint } } }, null, 2), 'cursor')}
                className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary px-3 py-1.5 rounded-md border border-border-subtle hover:bg-hover transition-colors font-medium"
              >
                {copiedKey === 'cursor' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'cursor' ? 'Copied to Clipboard' : 'Copy Config'}</span>
              </button>
            </div>
            <pre className="p-3.5 rounded-lg bg-canvas border border-border-subtle text-xs font-mono text-text-secondary overflow-x-auto leading-relaxed">
              {JSON.stringify(config?.cursor || { mcpServers: { meridian: { url: rpcEndpoint } } }, null, 2)}
            </pre>
          </div>
        )}

        {clientTab === 'claude' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-muted">
                Save to <code className="text-purple-600 font-mono">%APPDATA%\Claude\claude_desktop_config.json</code>:
              </span>
              <button
                onClick={() => handleCopy(JSON.stringify(config?.claude_desktop || { mcpServers: { meridian: { command: 'python', args: ['-m', 'mcp_server', '--stdio'] } } }, null, 2), 'claude')}
                className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary px-3 py-1.5 rounded-md border border-border-subtle hover:bg-hover transition-colors font-medium"
              >
                {copiedKey === 'claude' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'claude' ? 'Copied to Clipboard' : 'Copy Config'}</span>
              </button>
            </div>
            <pre className="p-3.5 rounded-lg bg-canvas border border-border-subtle text-xs font-mono text-text-secondary overflow-x-auto leading-relaxed">
              {JSON.stringify(config?.claude_desktop || { mcpServers: { meridian: { command: 'python', args: ['-m', 'mcp_server', '--stdio'] } } }, null, 2)}
            </pre>
          </div>
        )}

        {clientTab === 'windsurf' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-muted">
                Save to <code className="text-purple-600 font-mono">~/.codeium/windsurf/mcp_config.json</code>:
              </span>
              <button
                onClick={() => handleCopy(JSON.stringify(config?.windsurf || { mcpServers: { meridian: { url: rpcEndpoint } } }, null, 2), 'windsurf')}
                className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary px-3 py-1.5 rounded-md border border-border-subtle hover:bg-hover transition-colors font-medium"
              >
                {copiedKey === 'windsurf' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'windsurf' ? 'Copied to Clipboard' : 'Copy Config'}</span>
              </button>
            </div>
            <pre className="p-3.5 rounded-lg bg-canvas border border-border-subtle text-xs font-mono text-text-secondary overflow-x-auto leading-relaxed">
              {JSON.stringify(config?.windsurf || { mcpServers: { meridian: { url: rpcEndpoint } } }, null, 2)}
            </pre>
          </div>
        )}

        {clientTab === 'stdio' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-muted">
                Run directly via terminal STDIO pipe:
              </span>
              <button
                onClick={() => handleCopy('python services/control-plane/mcp_server.py --stdio', 'stdio')}
                className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary px-3 py-1.5 rounded-md border border-border-subtle hover:bg-hover transition-colors font-medium"
              >
                {copiedKey === 'stdio' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'stdio' ? 'Copied' : 'Copy Command'}</span>
              </button>
            </div>
            <pre className="p-3.5 rounded-lg bg-canvas border border-border-subtle text-xs font-mono text-text-secondary overflow-x-auto leading-relaxed">
              python services/control-plane/mcp_server.py --stdio
            </pre>
          </div>
        )}

        {/* 3 Step Quickstart Guide */}
        <div className="pt-2 border-t border-border-subtle grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-surface-raised/40 border border-border-subtle space-y-1">
            <div className="font-semibold text-text-primary flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-purple-600 text-white text-[10px] font-bold flex items-center justify-center">1</span>
              <span>Paste Config</span>
            </div>
            <p className="text-[11px] text-text-muted leading-relaxed">
              Copy the snippet above into your IDE&apos;s MCP config file and reload the editor window.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-surface-raised/40 border border-border-subtle space-y-1">
            <div className="font-semibold text-text-primary flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-purple-600 text-white text-[10px] font-bold flex items-center justify-center">2</span>
              <span>Prompt In Chat</span>
            </div>
            <p className="text-[11px] text-text-muted leading-relaxed">
              Ask your agent: &quot;@meridian check recent crashes&quot; or &quot;@meridian what caused run_123?&quot;
            </p>
          </div>

          <div className="p-3 rounded-lg bg-surface-raised/40 border border-border-subtle space-y-1">
            <div className="font-semibold text-text-primary flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-purple-600 text-white text-[10px] font-bold flex items-center justify-center">3</span>
              <span>Direct Stack Traces</span>
            </div>
            <p className="text-[11px] text-text-muted leading-relaxed">
              The agent reads sanitized stack traces, suspected commits, and draft issue context automatically.
            </p>
          </div>
        </div>
      </div>

      {/* Available Tools Summary */}
      <div className="p-5 rounded-xl border border-border-subtle bg-surface shadow-xs space-y-3">
        <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
          <Boxes className="w-4 h-4 text-purple-600" />
          <span>Available Read-Only Diagnostic Tools</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg border border-border-subtle bg-surface-raised/30 space-y-1">
            <div className="font-mono font-bold text-purple-600 dark:text-purple-400">list_incidents</div>
            <p className="text-[11px] text-text-muted">
              List and filter recent incidents across microservices by status, severity, or project ID.
            </p>
          </div>

          <div className="p-3 rounded-lg border border-border-subtle bg-surface-raised/30 space-y-1">
            <div className="font-mono font-bold text-purple-600 dark:text-purple-400">get_incident</div>
            <p className="text-[11px] text-text-muted">
              Retrieve full crash stack traces, exception messages, environment, and user impact counts.
            </p>
          </div>

          <div className="p-3 rounded-lg border border-border-subtle bg-surface-raised/30 space-y-1">
            <div className="font-mono font-bold text-purple-600 dark:text-purple-400">get_suspect_commit</div>
            <p className="text-[11px] text-text-muted">
              Inspect git blame diff, suspected commit SHA, author login, and commit message.
            </p>
          </div>

          <div className="p-3 rounded-lg border border-border-subtle bg-surface-raised/30 space-y-1">
            <div className="font-mono font-bold text-purple-600 dark:text-purple-400">get_issue_draft</div>
            <p className="text-[11px] text-text-muted">
              Retrieve formatted Markdown issue draft prepared for GitHub publication.
            </p>
          </div>
        </div>
        <p className="text-[11px] text-text-muted pt-1 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>All tools are read-only and automatically redact JWT secrets, Bearer tokens, and sensitive headers.</span>
        </p>
      </div>

      {/* Advanced Developer Drawer (Collapsed by default) */}
      <details className="group rounded-xl border border-border-subtle bg-surface p-4 shadow-xs">
        <summary className="flex items-center justify-between cursor-pointer list-none text-xs font-semibold text-text-primary select-none">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-purple-600" />
            <span>Advanced Developer Tools (Interactive Workbench &amp; Raw Schemas)</span>
          </div>
          <ChevronDown className="w-4 h-4 text-text-muted group-open:rotate-180 transition-transform" />
        </summary>

        <div className="mt-4 pt-4 border-t border-border-subtle space-y-4">
          <p className="text-xs text-text-muted">
            Test MCP JSON-RPC tool calls live directly from the cockpit interface without opening an external IDE.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-text-secondary">Target MCP Tool</label>
                <select
                  value={selectedTool}
                  onChange={(e) => setSelectedTool(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-canvas border border-border-subtle rounded-md text-text-primary focus:outline-none focus:border-purple-600 font-mono"
                >
                  <option value="list_incidents">list_incidents</option>
                  <option value="get_incident">get_incident</option>
                  <option value="get_suspect_commit">get_suspect_commit</option>
                  <option value="get_issue_draft">get_issue_draft</option>
                </select>
              </div>

              {selectedTool === 'list_incidents' ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-text-muted">Status</label>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full px-2 py-1.5 text-xs bg-canvas border border-border-subtle rounded-md text-text-primary"
                      >
                        <option value="all">All</option>
                        <option value="staged_raw">staged_raw</option>
                        <option value="staged_draft">staged_draft</option>
                        <option value="published">published</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-text-muted">Limit</label>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={limitCount}
                        onChange={(e) => setLimitCount(parseInt(e.target.value) || 5)}
                        className="w-full px-2 py-1.5 text-xs bg-canvas border border-border-subtle rounded-md text-text-primary font-mono"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-[11px] font-medium text-text-muted">Target Run ID</label>
                  <input
                    type="text"
                    placeholder="e.g. run_..."
                    value={selectedRunId}
                    onChange={(e) => setSelectedRunId(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-canvas border border-border-subtle rounded-md text-text-primary font-mono"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={handleExecuteTool}
                disabled={executing}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs transition-colors shadow-xs"
              >
                {executing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                <span>{executing ? 'Executing...' : 'Execute Test Call'}</span>
              </button>
            </div>

            <div className="lg:col-span-7">
              <div className="p-3 rounded-lg bg-canvas border border-border-subtle">
                <div className="flex items-center justify-between pb-2 border-b border-border-subtle mb-2">
                  <span className="text-[11px] font-mono text-text-muted">JSON-RPC Response</span>
                  {execResult && (
                    <span className="text-[10px] font-mono text-emerald-500">
                      {execResult.duration_ms} ms
                    </span>
                  )}
                </div>

                {execError && (
                  <p className="text-xs text-rose-500 font-medium">{execError}</p>
                )}

                {execResult ? (
                  <pre className="text-[10px] font-mono text-text-secondary overflow-x-auto max-h-60 leading-relaxed">
                    {JSON.stringify(execResult, null, 2)}
                  </pre>
                ) : (
                  <div className="text-center py-8 text-xs text-text-muted">
                    Click &quot;Execute Test Call&quot; to inspect response output.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </details>
    </div>
  );
}

export default function McpPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-text-muted text-dense">
          Loading MCP Protocol...
        </div>
      }
    >
      <McpPageContent />
    </Suspense>
  );
}
