// Purpose: Typed dashboard API client with a single flag for mock vs real backend.
// In accordance with Section 1 and Section 9 of the Frontend Build Prompt.

import { MOCK_RUNS, RunDetail, RunSummary, RunStatus } from './mock';
import { sandboxStore, simulateDelay, getSandboxMode, MOCK_MEMBERS, MOCK_WORKSPACES, MOCK_GITHUB_REPOS } from './sandbox-mock-data';

export type { RunDetail, RunSummary, RunStatus };

export type Severity = 'P1-Critical' | 'P2-High' | 'P3-Medium' | 'high' | 'medium' | 'low';
export type Domain = 'backend' | 'frontend' | 'database' | 'infra';

export interface RunLogEntry {
  timestamp?: string;
  ts?: string;
  step: string;
  level: string;
  message: string;
}

export interface DependencyHealth {
  key: string;
  name: string;
  status: 'healthy' | 'degraded' | 'offline' | 'sleeping';
  description: string;
  details?: string;
  latency_ms: number;
  last_check: string;
  meta?: Record<string, string>;
}

export interface SystemSettings {
  github_repo: string;
  fallback_assignee: string;
  path_prefix_strip: string;
  window_hours: number;
  p1_users: number;
  p1_events: number;
  p2_users: number;
  p2_events: number;
  llm_provider: string;
  dry_run: boolean;
  slack_channel: string;
  slack_enabled: boolean;
  slack_webhook_url?: string;
  auto_comment_duplicates: boolean;
  automation_mode?: 'full_manual' | 'semi_autonomous' | 'fully_autonomous';
}

export interface GateReviewAudit {
  gate: 'gate1' | 'gate2';
  action: 'approve' | 'dismiss' | 'reject' | 'auto_promoted';
  reviewer: string;
  notes?: string;
  created_at: number;
}

export interface ClusterMember {
  id: string;
  cluster_id: string;
  run_id: string;
  similarity_score: number;
  merged_by: string;
  merged_at: number;
  unmerged_at?: number | null;
  status: 'active' | 'unmerged';
  run_status?: string;
  error_message?: string;
  file_path?: string;
  environment?: string;
}

export interface IncidentCluster {
  id: string;
  project_id: string;
  title: string;
  severity: string;
  status: string;
  culprit_commit?: string | null;
  culprit_file?: string | null;
  culprit_author?: string | null;
  primary_run_id: string;
  occurrence_count: number;
  unique_users_count: number;
  created_at: number;
  updated_at: number;
  members?: ClusterMember[];
}

export interface PolicyRule {
  name: string;
  condition: {
    environment?: string | string[];
    severity?: string | string[];
    exception_type?: string | string[];
  };
  action: {
    gate1?: 'require_manual' | 'auto_approve' | 'auto_dismiss';
    gate2?: 'require_manual' | 'auto_publish';
    slack_alert?: boolean;
  };
}

export interface PolicyDocument {
  id: string;
  name: string;
  is_active: boolean;
  rule: {
    default_mode?: 'full_manual' | 'semi_autonomous' | 'fully_autonomous';
    rules?: PolicyRule[];
  };
  created_at?: number;
  updated_at?: number;
}

export interface GitHubWorkspaceStatus {
  connected: boolean;
  installation_id: string | null;
  account_login: string | null;
  repository_selection: 'all' | 'selected' | string | null;
  manage_url: string | null;
  accessible_repo_count: number | null;
}

export interface GitHubReposResponse {
  repositories: GitHubRepo[];
  totalCount: number;
  installation: {
    installation_id: string;
    account_login: string | null;
    repository_selection: string | null;
    manage_url: string | null;
    accessible_repo_count: number | null;
  } | null;
}

export interface Project {
  project_id: string;
  numeric_id?: number | null;
  name: string;
  description?: string;
  webhook_url?: string;
  public_key: string;
  secret_key?: string;
  rate_limit_min: number;
  environment: string;
  github_repo_override?: string | null;
  slack_channel_override?: string | null;
  github_installation_id?: string | null;
  github_repo?: string | null;
  fallback_assignee?: string | null;
  path_prefix_strip?: string | null;
  window_hours?: number;
  automation_mode_override?: string | null;
  daily_llm_quota_override?: number | null;
  llm_provider_override?: string | null;
  llm_api_key_override?: string | null;
  is_active: boolean;
  created_at: number;
  updated_at?: number;
}

export interface ProjectSummary {
  project_id: string;
  name: string;
  description?: string;
  github_repo?: string | null;
  total_runs: number;
  open_p1_count: number;
  open_p2_count: number;
  staged_raw_count: number;
  staged_draft_count: number;
  status: 'healthy' | 'degraded' | 'critical';
  health_score: number;
  last_incident_time?: string | null;
}

export interface WorkspaceMetrics {
  total_runs: number;
  staged_raw_count: number;
  staged_draft_count: number;
  published_count: number;
  dismissed_count: number;
  active_projects_count: number;
  incident_rate_per_min: number;
  project_id: string;
  projects?: ProjectSummary[];
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  owner?: string;
  private: boolean;
  html_url: string;
  description?: string | null;
  default_branch?: string;
}


export interface McpTool {
  name: string;
  description: string;
  inputSchema: {
    type: string;
    properties?: Record<string, any>;
    required?: string[];
  };
}

export interface McpResource {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
}

export interface McpPrompt {
  name: string;
  description: string;
  arguments?: Array<{ name: string; description: string; required?: boolean }>;
}

export interface McpManifest {
  protocolVersion: string;
  serverInfo: {
    name: string;
    version: string;
    transport?: string;
  };
  capabilities: {
    tools: { listChanged: boolean };
    resources: { subscribe: boolean; listChanged: boolean };
    prompts: { listChanged: boolean };
  };
  tools: McpTool[];
  resources: McpResource[];
  prompts: McpPrompt[];
}

export interface McpHealth {
  status: string;
  service: string;
  protocol_version: string;
  tools_count: number;
  resources_count: number;
  prompts_count: number;
  timestamp: number;
  transports: string[];
}

export interface McpConfigResponse {
  workspace_root: string;
  api_url: string;
  cursor: any;
  claude_desktop: any;
  windsurf: any;
}

export interface ProjectCreateInput {
  name: string;
  environment?: string;
  rate_limit_min?: number;
  github_repo_override?: string;
  slack_channel_override?: string;
  webhook_url?: string;
  fallback_assignee?: string;
  path_prefix_strip?: string;
  window_hours?: number;
  automation_mode_override?: string;
  daily_llm_quota_override?: number;
  llm_provider_override?: string;
  llm_api_key_override?: string;
}

export interface ProjectUpdateInput {
  name?: string;
  environment?: string;
  rate_limit_min?: number;
  github_repo_override?: string | null;
  slack_channel_override?: string | null;
  github_installation_id?: string | null;
  github_repo?: string | null;
  webhook_url?: string | null;
  fallback_assignee?: string | null;
  path_prefix_strip?: string | null;
  window_hours?: number | null;
  automation_mode_override?: string | null;
  daily_llm_quota_override?: number | null;
  llm_provider_override?: string | null;
  llm_api_key_override?: string | null;
  is_active?: boolean;
}

export function getSelectedProjectId(): string {
  if (typeof window === 'undefined') return 'all';
  return localStorage.getItem('meridian_selected_project_id') || 'all';
}

export function setSelectedProjectId(projectId: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('meridian_selected_project_id', projectId);
    window.dispatchEvent(new CustomEvent('project_changed', { detail: { projectId } }));
  }
}

export type AIStatus = 'pending' | 'analyzed' | 'locked' | 'provider_unavailable';
export type AILockReason = 'out_of_credits' | 'quota_reached' | 'byok_invalid';
export type GitHubIssueState =
  | 'not_created'
  | 'created'
  | 'failed_rate_limited'
  | 'failed_auth'
  | 'skipped_locked'
  | 'draft_pending_approval';

export interface RunItem {
  id: string;
  project_id?: string;
  cluster_id?: string | null;
  is_primary?: boolean;
  status: any;
  severity: any;
  fingerprint: string;
  is_regression: boolean;
  issue_url?: string;
  ai_status?: AIStatus;
  ai_lock_reason?: AILockReason | null;
  github_issue_url?: string | null;
  github_issue_number?: number | null;
  github_issue_state?: GitHubIssueState;
  draft_title?: string;
  draft_body?: string;
  custom_assignee?: string;
  gate1_review?: {
    approved_by?: string;
    approved_at?: string;
    reason?: string;
    action?: string;
  };
  gate2_review?: {
    approved_by?: string;
    approved_at?: string;
    reason?: string;
    action?: string;
  };
  gate_reviews?: GateReviewAudit[];
  incident: {
    exception_type: string;
    error_message: string;
    file_path: string;
    line_number: number;
    users_affected: number;
    event_count: number;
    sentry_issue_id: string;
    first_seen: string;
    last_seen: string;
    environment?: string;
    release_sha?: string;
    stack_trace: string;
    stack_excerpt?: string;
  };
  explanation: {
    root_cause_hypothesis: string;
    confidence_level: 'high' | 'low';
    domain: Domain;
    checklist: string[];
    suggested_fix?: string;
  };
  culprit: {
    author_login: string;
    author_name: string;
    sha: string;
    message: string;
    committed_date: string;
    diff: string;
    pr_number?: number;
    within_window?: boolean;
    confidence: 'high' | 'low';
  };
  metrics: {
    time_to_triage_ms: number;
    tokens_used: number;
    suppressed_duplicates?: number;
    llm_provider?: string;
  };
  logs: RunLogEntry[];
  published_issue_url?: string;
  created_at: string;
  updated_at: string;
}

export const BACKEND_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_CONTROL_PLANE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (process.env.NODE_ENV === 'production'
    ? 'https://api.meridian.example.com'
    : 'http://localhost:8000')
).replace(/\/+$/, '');

export const EDGE_GATEWAY_URL = (
  process.env.NEXT_PUBLIC_EDGE_GATEWAY_URL ||
  (process.env.NODE_ENV === 'production'
    ? 'https://ingest.meridian.example.com'
    : 'http://localhost:8004')
).replace(/\/+$/, '');

export const USE_MOCK_API = false; // Primary live mode with automatic fallback

const STORAGE_KEY = 'meridian_runs_v2';

export function getAdminToken(): string | null {
  if (typeof window !== 'undefined') {
    const local = localStorage.getItem('meridian_admin_token');
    if (local) return local;
  }
  return null;
}

export function setAdminToken(token: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('meridian_admin_token', token);
  }
}

export async function getCurrentUserToken(): Promise<string | null> {
  return 'sandbox-mock-token';
}

export async function apiFetch(url: string, init: RequestInit = {}): Promise<Response> {
  // Normalize double slashes in path while preserving protocol scheme (e.g. https://)
  const normalizedUrl = url.replace(/([^:]\/)\/+/g, '$1');
  const headers = new Headers(init.headers || {});
  const userToken = await getCurrentUserToken();
  syncUserCacheScope(userToken);

  if (userToken) {
    // Authenticated Firebase user: pass ID token as Bearer JWT alongside HttpOnly session cookie
    headers.set('Authorization', `Bearer ${userToken}`);
    headers.delete('X-Admin-Token');
  } else if (!headers.has('Authorization')) {
    // Internal fallback for unauthenticated environments without session
    const adminToken = getAdminToken();
    if (adminToken) {
      headers.set('Authorization', `Bearer ${adminToken}`);
      headers.set('X-Admin-Token', adminToken);
    }
  }

  const res = await fetch(normalizedUrl, {
    credentials: init.credentials ?? 'include',
    ...init,
    headers,
  });

  if (
    res.status === 401 &&
    typeof window !== 'undefined' &&
    !window.location.pathname.startsWith('/login') &&
    window.location.pathname.startsWith('/app')
  ) {
    const nextPath = `${window.location.pathname}${window.location.search}`;
    window.location.assign(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  return res;
}

function formatBackendRun(b: any): RunItem {
  const inc = b.incident || {};
  const exp = b.explanation || {};
  const cul = b.culprit || {};
  const rawLogs = Array.isArray(b.logs) ? b.logs : [];

  const formattedLogs: RunLogEntry[] = rawLogs.map((l: any) => {
    if (typeof l === 'string') {
      const match = l.match(/\[(.*?)\]\s*(\w+)?:\s*(.*)/);
      if (match) {
        return {
          ts: new Date().toLocaleTimeString(),
          level: match[1].toLowerCase(),
          step: match[2] || 'pipeline',
          message: match[3] || l,
        };
      }
      return {
        ts: new Date().toLocaleTimeString(),
        level: 'info',
        step: 'pipeline',
        message: l,
      };
    }
    return {
      ts: l.ts || l.timestamp || new Date().toLocaleTimeString(),
      timestamp: l.timestamp || l.ts,
      level: l.level || 'info',
      step: l.step || 'pipeline',
      message: l.message || '',
    };
  });

  return {
    id: b.id,
    project_id: b.project_id || b.projectId || inc.project_id || undefined,
    cluster_id: b.cluster_id ?? b.clusterId ?? inc.cluster_id ?? null,
    is_primary:
      typeof b.is_primary === 'boolean'
        ? b.is_primary
        : typeof b.isPrimary === 'boolean'
        ? b.isPrimary
        : undefined,
    status:
      b.status === 'staged_raw'
        ? 'staged_raw'
        : b.status === 'staged_draft' || b.status === 'draft_ready'
        ? 'staged_draft'
        : b.status === 'published'
        ? 'published'
        : b.status === 'dismissed'
        ? 'dismissed'
        : b.status,
    severity: b.severity || 'P2-High',
    fingerprint: b.fingerprint || (inc.incident_id ? inc.incident_id.slice(0, 12) : '000000000000'),
    ai_status: b.ai_status || undefined,
    ai_lock_reason: b.ai_lock_reason || null,
    is_regression: Boolean(b.is_regression),
    issue_url: b.issue_url || undefined,
    published_issue_url: b.issue_url || undefined,
    draft_title: b.draft_title,
    draft_body: b.draft_body,
    custom_assignee: b.custom_assignee,
    gate1_review: b.gate1_review,
    gate2_review: b.gate2_review,
    gate_reviews: b.gate_reviews,
    incident: {
      exception_type: inc.exception_type || (b.status === 'staged_raw' ? 'Pending Triage' : 'RuntimeError'),
      error_message: inc.error_message || 'Unhandled error occurred in production service',
      file_path: inc.file_path || (b.status === 'staged_raw' ? 'Pending Analysis' : 'services/app.py'),
      line_number: inc.line_number || 1,
      users_affected: typeof inc.users_affected === 'number' ? inc.users_affected : (typeof b.users_affected === 'number' ? b.users_affected : 1),
      event_count: typeof inc.event_count === 'number' ? inc.event_count : (typeof b.event_count === 'number' ? b.event_count : 1),
      sentry_issue_id: inc.incident_id ? `SEN-${inc.incident_id.slice(0, 6)}` : `SEN-${b.id.slice(0, 6)}`,
      first_seen: inc.occurred_at || new Date().toISOString(),
      last_seen: inc.occurred_at || new Date().toISOString(),
      environment: inc.environment || 'production',
      release_sha: inc.release_sha || cul.sha || 'HEAD',
      stack_trace:
        inc.stack_excerpt ||
        `${inc.exception_type || 'Error'}: ${inc.error_message || ''}\n  at ${inc.file_path || 'app.py'}:${inc.line_number || 1}`,
      stack_excerpt: inc.stack_excerpt,
    },
    explanation: {
      root_cause_hypothesis:
        exp.root_cause_hypothesis || 'Automated SRE synthesis analyzing blamed commit diff and call stack.',
      confidence_level: (cul.confidence as 'high' | 'low') || 'high',
      domain: (exp.domain as Domain) || 'backend',
      checklist:
        Array.isArray(exp.checklist) && exp.checklist.length > 0
          ? exp.checklist
          : [
              'Verify blamed commit diff against previous release',
              'Check parameter bounds in caller function',
              'Replay request payload in staging',
            ],
      suggested_fix: exp.suggested_fix,
    },
    culprit: {
      author_login: cul.author_login || (b.status === 'staged_raw' ? 'pending' : 'octocat'),
      author_name: cul.author_name || cul.author_login || (b.status === 'staged_raw' ? 'Awaiting AI Triage' : 'Committer'),
      sha: cul.sha || cul.commit_sha || inc.release_sha || 'unknown',
      message: cul.message || cul.commit_message || (b.status === 'staged_raw' ? (inc.error_message || 'Awaiting Gate 1 Triage') : 'fix(service): update handler logic'),
      committed_date: cul.committed_at || new Date().toISOString(),
      diff: cul.diff || cul.diff_snippet || '--- No git diff available ---',
      pr_number: cul.pr_number || undefined,
      within_window: cul.within_window ?? true,
      confidence: (cul.confidence as 'high' | 'low') || 'high',
    },
    metrics: {
      time_to_triage_ms: 1200,
      tokens_used: 850,
      suppressed_duplicates: 0,
      llm_provider: 'ollama (qwen3:8b)',
    },
    logs: formattedLogs,
    created_at: inc.occurred_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

function getStoredRuns(): RunDetail[] {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }
  return [];
}

function saveStoredRuns(runs: RunDetail[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(runs));
  } catch (err) {
    console.error('Failed to persist runs', err);
  }
}

function toRunItem(r: any): RunItem {
  return {
    id: r.id,
    project_id: r.project_id || r.projectId || 'checkout-service',
    status:
      r.status === 'staged_raw'
        ? 'staged_raw'
        : r.status === 'staged_draft' || r.status === 'draft_ready'
        ? 'staged_draft'
        : r.status === 'published'
        ? 'published'
        : r.status === 'dismissed'
        ? 'dismissed'
        : r.status,
    severity: r.severity,
    fingerprint: r.fingerprint,
    is_regression: true,
    issue_url: r.issueUrl || r.issue_url,
    draft_title: r.draft_title || (r.exceptionType ? `[Auto-triage] ${r.exceptionType}: ${r.errorMessage}` : undefined),
    draft_body: r.draft_body || r.draftMarkdown,
    custom_assignee: r.custom_assignee || r.suspect?.login,
    gate1_review: r.gate1_review,
    gate2_review: r.gate2_review,
    gate_reviews: r.gate_reviews,
    incident: {
      exception_type: r.exceptionType,
      error_message: r.errorMessage,
      file_path: r.filePath,
      line_number: r.lineNumber,
      users_affected: Math.floor(r.eventCount * 0.4) + 1,
      event_count: r.eventCount,
      sentry_issue_id: `SEN-${r.id.slice(0, 4)}`,
      first_seen: r.createdAt,
      last_seen: r.updatedAt,
      environment: r.environment || 'production',
      release_sha: r.releaseSha,
      stack_trace: `${r.exceptionType}: ${r.errorMessage}\n  at ${r.filePath}:${r.lineNumber}`,
      stack_excerpt: Array.isArray(r.stackFrames) ? r.stackFrames.map((f: any) => `${f.file}:${f.line} in ${f.fn}`).join('\n') : undefined,
    },
    explanation: {
      root_cause_hypothesis: r.explanation?.hypothesis || 'Potential regression in recent commits',
      confidence_level: r.confidence,
      domain: ((r.explanation?.domain as Domain) || 'backend') as Domain,
      checklist: r.explanation?.checklist || ['Verify stack trace', 'Check commit diff'],
    },
    culprit: {
      author_login: r.suspect?.login || 'unknown',
      author_name: r.suspect?.name || 'Developer',
      sha: r.culprit?.sha || r.releaseSha,
      message: r.culprit?.message || 'fix: update handler implementation',
      committed_date: r.culprit?.committedAt || r.createdAt,
      diff: r.culprit?.diff || `--- a/${r.filePath}\n+++ b/${r.filePath}\n@@ -${r.lineNumber},3 +${r.lineNumber},4 @@\n-    old_call()\n+    new_call()`,
      within_window: r.culprit?.withinWindow ?? true,
      confidence: r.confidence,
    },
    metrics: {
      time_to_triage_ms: 1200,
      tokens_used: 1240,
      suppressed_duplicates: 0,
      llm_provider: 'llama-3.3-70b-versatile',
    },
    logs: Array.isArray(r.logs)
      ? r.logs.map((l: any) => ({
          timestamp: l.ts,
          ts: l.ts,
          step: l.step,
          level: l.level,
          message: l.message,
        }))
      : [],
    created_at: r.createdAt,
    updated_at: r.updatedAt,
  };
}

const DEFAULT_SETTINGS: SystemSettings = {
  github_repo: 'meridian/wcc-demo-service',
  fallback_assignee: 'octocat',
  path_prefix_strip: 'src/',
  window_hours: 48,
  p1_users: 100,
  p1_events: 500,
  p2_users: 25,
  p2_events: 100,
  llm_provider: 'groq/llama-3.3-70b-versatile',
  dry_run: false,
  slack_channel: '#eng-incidents',
  slack_enabled: true,
  slack_webhook_url: '',
  auto_comment_duplicates: true,
};

const DEFAULT_HEALTH: DependencyHealth[] = [
  {
    key: 'sentry',
    name: 'Sentry Webhooks',
    status: 'healthy',
    description: 'Ingesting error events from production sentry cluster',
    details: 'Webhook listener active on /api/webhooks/sentry',
    latency_ms: 42,
    last_check: 'Just now',
    meta: { endpoint: 'api.sentry.io/v0', queue_depth: '0 events' },
  },
  {
    key: 'github',
    name: 'GitHub API & Apps',
    status: 'healthy',
    description: 'Blame lookup and draft issue creation access',
    details: 'OAuth App authorized with repo permissions',
    latency_ms: 128,
    last_check: '1m ago',
    meta: { app_id: 'meridian-bot', rate_limit: '4,892 / 5,000' },
  },
  {
    key: 'groq',
    name: 'Groq LLM Inference',
    status: 'healthy',
    description: 'Llama 3.3 70B Versatile for root-cause synthesis',
    details: 'Fast inference endpoint via Groq cloud',
    latency_ms: 310,
    last_check: '30s ago',
    meta: { model: 'llama-3.3-70b-versatile', speed: '240 t/s' },
  },
  {
    key: 'slack',
    name: 'Slack Incoming Webhook',
    status: 'healthy',
    description: 'Channel notifications for pending and approved runs',
    details: 'Incoming webhook delivering to #eng-incidents',
    latency_ms: 88,
    last_check: '2m ago',
    meta: { channel: '#eng-incidents', auth: 'webhook-verified' },
  },
];

let _currentCacheToken: string | null = null;

let _projectsCache: { data: Project[]; time: number } | null = null;
let _projectsInFlight: Promise<Project[]> | null = null;

let _metricsCache: Record<string, { data: WorkspaceMetrics; time: number } | undefined> = {};
let _metricsInFlight: Record<string, Promise<WorkspaceMetrics> | undefined> = {};

let _usersCache: { data: WorkspaceMember[]; time: number } | null = null;
let _workspacesCache: { data: WorkspaceItem[]; time: number } | null = null;

export function invalidateClientCache(): void {
  _projectsCache = null;
  _projectsInFlight = null;
  _metricsCache = {};
  _metricsInFlight = {};
  _usersCache = null;
  _workspacesCache = null;
}

export function syncUserCacheScope(token: string | null): void {
  if (token !== _currentCacheToken) {
    invalidateClientCache();
    _currentCacheToken = token;
  }
}

const parseClusterTimestamp = (value: unknown): number => {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return value < 1e12 ? value * 1000 : value;
  }
  if (typeof value === 'string' && value.trim()) {
    const num = Number(value);
    if (Number.isFinite(num) && num > 0) {
      return num < 1e12 ? num * 1000 : num;
    }
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

export function formatCluster(raw: any): IncidentCluster {
  if (!raw) {
    return {
      id: '',
      project_id: 'default',
      title: 'Empty Cluster',
      severity: 'P2-High',
      status: 'ACTIVE',
      primary_run_id: '',
      occurrence_count: 1,
      unique_users_count: 1,
      created_at: 0,
      updated_at: 0,
      members: [],
    };
  }

  const title = raw.title || raw.cluster_title || `Incident Cluster ${raw.id || ''}`;
  const culprit_commit = raw.culprit_commit || raw.culprit_sha || null;
  const occurrence_count = Number(raw.occurrence_count ?? raw.total_occurrences ?? 1);
  const unique_users_count = Number(raw.unique_users_count ?? 1);
  const severity = raw.severity || 'P2-High';
  const status = (raw.status || 'ACTIVE').toUpperCase();
  const primary_run_id = raw.primary_run_id || '';
  const project_id = raw.project_id || 'checkout-service';

  const createdAt = parseClusterTimestamp(raw.created_at);
  const updatedAt = parseClusterTimestamp(raw.updated_at ?? raw.last_seen_at ?? raw.created_at);

  return {
    id: raw.id || '',
    project_id,
    title,
    severity,
    status,
    culprit_commit,
    culprit_file: raw.culprit_file || null,
    culprit_author: raw.culprit_author || null,
    primary_run_id,
    occurrence_count,
    unique_users_count,
    created_at: createdAt,
    updated_at: updatedAt,
    members: Array.isArray(raw.members)
      ? raw.members.map((m: any) => ({
          id: m.id || m.membership_id || m.run_id || '',
          cluster_id: m.cluster_id || raw.id,
          run_id: m.run_id || '',
          similarity_score: m.similarity_score ?? 1.0,
          merged_by: m.merged_by || 'semantic_engine',
          merged_at: m.merged_at || Date.now(),
          unmerged_at: m.unmerged_at || null,
          status: m.status || 'active',
        }))
      : [],
  };
}

export const api = {
  getMcpHealth: async (): Promise<McpHealth> => {
    await simulateDelay();
    return { status: 'healthy', service: 'meridian-mcp-sandbox', transport: 'sandbox-offline', tools_count: 5, resources_count: 3, prompts_count: 2 } as unknown as McpHealth;
  },

  getMcpManifest: async (): Promise<McpManifest> => {
    await simulateDelay();
    return {
      server: { name: 'meridian-mcp', version: '3.0.0' },
      tools: [
        { name: 'list_clusters', description: 'List semantic incident clusters', inputSchema: { type: 'object' } },
        { name: 'get_run_rca', description: 'Fetch root cause analysis for a run', inputSchema: { type: 'object' } },
        { name: 'approve_gate1', description: 'Promote incident to AI triage', inputSchema: { type: 'object' } },
      ],
      resources: [{ uri: 'meridian://clusters/active', name: 'Active Clusters', description: 'Active semantic clusters', mimeType: 'application/json' }],
      prompts: [{ name: 'triage_summary', description: 'Generate incident executive summary' }],
    } as unknown as McpManifest;
  },

  getMcpConfig: async (): Promise<McpConfigResponse> => {
    await simulateDelay();
    return {
      server_url: 'https://api.meridian.example.com/mcp',
      bearer_token: 'mcp_sandbox_••••8f2a',
      claude_desktop_snippet: { mcpServers: { meridian: { url: 'https://api.meridian.example.com/mcp' } } },
    } as unknown as McpConfigResponse;
  },

  executeMcpTool: async (toolName: string, args: Record<string, any> = {}): Promise<any> => {
    await simulateDelay();
    return { ok: true, tool: toolName, args, result: 'Sandbox mock tool execution succeeded.' };
  },

  callMcpTool: async (toolName: string, args: Record<string, any> = {}): Promise<any> => {
    await simulateDelay();
    return { ok: true, tool: toolName, args, result: 'Sandbox mock tool execution succeeded.' };
  },

  getClusters: async (projectId?: string): Promise<IncidentCluster[]> => {
    await simulateDelay();
    if (getSandboxMode() === 'empty') return [];
    const target = projectId && projectId !== 'all' ? projectId : null;
    return sandboxStore.clusters
      .filter((c) => !target || c.project_id === target)
      .map(formatCluster);
  },

  getClusterById: async (clusterId: string): Promise<IncidentCluster | null> => {
    await simulateDelay();
    if (getSandboxMode() === 'empty') return null;
    const found = sandboxStore.clusters.find((c) => c.id === clusterId);
    return found ? formatCluster(found) : null;
  },

  mergeIncident: async (incidentId: string, payload: { target_cluster_id?: string; parent_run_id?: string }): Promise<{ status: string; cluster_id: string; merged_run_id: string }> => {
    await simulateDelay();
    const cid = payload.target_cluster_id || sandboxStore.clusters[0]?.id || 'clu_checkout_p1';
    const target = sandboxStore.clusters.find((c) => c.id === cid);
    if (target) {
      target.occurrence_count += 1;
      target.total_occurrences += 1;
      target.members.push({ run_id: incidentId, fingerprint: 'fp_merged', occurrences_at_merge: 1, merged_at: Math.floor(Date.now() / 1000), merged_by: 'alexrivera', status: 'active' });
    }
    return { status: 'merged', cluster_id: cid, merged_run_id: incidentId };
  },

  mergeIntoCluster: async (childRunId: string, targetClusterId: string): Promise<any> => {
    await simulateDelay();
    const target = sandboxStore.clusters.find((c) => c.id === targetClusterId);
    if (target) {
      target.occurrence_count += 1;
      target.total_occurrences += 1;
      target.members.push({ run_id: childRunId, fingerprint: 'fp_merged', occurrences_at_merge: 1, merged_at: Math.floor(Date.now() / 1000), merged_by: 'alexrivera', status: 'active' });
    }
    return { status: 'merged', child_run_id: childRunId, target_cluster_id: targetClusterId };
  },

  unmergeIncident: async (runId: string): Promise<any> => {
    await simulateDelay();
    for (const c of sandboxStore.clusters) {
      c.members = c.members.filter((m) => m.run_id !== runId);
    }
    return { status: 'unmerged', run_id: runId };
  },

  deleteCluster: async (clusterId: string): Promise<{ status: string; deleted_cluster_id: string }> => {
    await simulateDelay();
    sandboxStore.clusters = sandboxStore.clusters.filter((c) => c.id !== clusterId);
    return { status: 'success', deleted_cluster_id: clusterId };
  },

  getRuns: async (projectId?: string, opts?: { primaryOnly?: boolean }): Promise<any[]> => {
    await simulateDelay();
    if (getSandboxMode() === 'empty') return [];
    const target = projectId && projectId !== 'all' ? projectId : null;
    let items = sandboxStore.runs.filter((r) => !target || r.project_id === target);
    if (opts?.primaryOnly) {
      items = items.filter((r) => r.is_primary !== false);
    }
    return items.map(formatBackendRun);
  },

  getRunById: async (id: string): Promise<any | null> => {
    await simulateDelay();
    if (getSandboxMode() === 'empty') return null;
    const found = sandboxStore.runs.find((r) => r.id === id);
    return found ? formatBackendRun(found) : null;
  },

  deleteRun: async (id: string): Promise<{ status: string; deleted_run_id: string }> => {
    await simulateDelay();
    sandboxStore.runs = sandboxStore.runs.filter((r) => r.id !== id);
    return { status: 'deleted', deleted_run_id: id };
  },

  deleteRunsBulk: async (runIds?: string[], projectId?: string): Promise<number> => {
    await simulateDelay();
    const before = sandboxStore.runs.length;
    if (runIds && runIds.length > 0) {
      const idSet = new Set(runIds);
      sandboxStore.runs = sandboxStore.runs.filter((r) => !idSet.has(r.id));
    } else if (projectId && projectId !== 'all') {
      sandboxStore.runs = sandboxStore.runs.filter((r) => r.project_id !== projectId);
    } else {
      sandboxStore.runs = [];
    }
    return before - sandboxStore.runs.length;
  },

  deleteAllRuns: async (projectId?: string): Promise<{ status: string; deleted_count: number }> => {
    await simulateDelay();
    const before = sandboxStore.runs.length;
    if (projectId && projectId !== 'all') {
      sandboxStore.runs = sandboxStore.runs.filter((r) => r.project_id !== projectId);
    } else {
      sandboxStore.runs = [];
    }
    return { status: 'deleted', deleted_count: before - sandboxStore.runs.length };
  },

  gate1Approve: async (id: string, _payload: { reviewer?: string; notes?: string; reason?: string } = {}): Promise<any> => {
    await simulateDelay(180);
    const run = sandboxStore.runs.find((r) => r.id === id);
    if (!run) throw new Error('Run not found');
    run.status = 'staged_draft';
    run.ai_status = 'analyzed';
    run.ai_lock_reason = null;
    run.explanation = {
      root_cause_hypothesis: 'Sandbox RCA: Unchecked null reference introduced in recent deployment.',
      fix_suggestion: 'Add defensive null guard and fallback hydration before accessing nested property.',
      confidence_notes: '92% confidence (Sandbox)',
      provider_used: sandboxStore.settings.llm_provider,
      model_used: 'llama-3.3-70b-versatile',
    };
    run.draft_title = `[${run.severity.split('-')[0]}] ${run.incident.exception_type}: ${run.incident.error_message.slice(0, 60)}`;
    run.draft_body = '## Root Cause\nUnchecked null reference.\n\n## Suggested Fix\nAdd defensive guard.';
    return formatBackendRun(run);
  },

  gate1Dismiss: async (id: string, _payload: { reviewer?: string; notes?: string; reason?: string } = {}): Promise<any> => {
    await simulateDelay();
    const run = sandboxStore.runs.find((r) => r.id === id);
    if (!run) throw new Error('Run not found');
    run.status = 'dismissed';
    return formatBackendRun(run);
  },

  gate2Approve: async (
    id: string,
    payload: { reviewer?: string; notes?: string; title_override?: string; body_override?: string; custom_assignee?: string } = {}
  ): Promise<any> => {
    await simulateDelay(180);
    const run = sandboxStore.runs.find((r) => r.id === id);
    if (!run) throw new Error('Run not found');
    run.status = 'published';
    if (payload.title_override) run.draft_title = payload.title_override;
    if (payload.body_override) run.draft_body = payload.body_override;
    run.issue_url = `https://github.com/acme-demo/${run.project_id}/issues/99`;
    return formatBackendRun(run);
  },

  gate2Reject: async (id: string, _payload?: { reviewer?: string; notes?: string; reason?: string }): Promise<any> => {
    await simulateDelay();
    const run = sandboxStore.runs.find((r) => r.id === id);
    if (!run) throw new Error('Run not found');
    run.status = 'rejected';
    return formatBackendRun(run);
  },

  updateDraft: async (
    id: string,
    data: { draft_title?: string; draft_body?: string; custom_assignee?: string }
  ): Promise<any> => {
    await simulateDelay();
    const run = sandboxStore.runs.find((r) => r.id === id);
    if (!run) throw new Error('Run not found');
    if (data.draft_title !== undefined) run.draft_title = data.draft_title;
    if (data.draft_body !== undefined) run.draft_body = data.draft_body;
    return formatBackendRun(run);
  },

  rerunTriage: async (id: string): Promise<any> => {
    await simulateDelay(180);
    const run = sandboxStore.runs.find((r) => r.id === id);
    if (!run) throw new Error('Run not found');
    run.ai_status = 'analyzed';
    run.ai_lock_reason = null;
    run.status = 'staged_draft';
    return formatBackendRun(run);
  },

  replaySavedFixture: async (fixtureName: string, projectId?: string): Promise<any> => {
    await simulateDelay();
    const id = `run_sim_${Date.now().toString(36)}`;
    const newRun: any = {
      id,
      status: 'staged_raw',
      severity: 'P2-High',
      fingerprint: `fp_${fixtureName}_${id}`,
      is_regression: false,
      issue_url: null,
      project_id: projectId || sandboxStore.projects[0]?.project_id || 'checkout-api',
      environment: 'production',
      ai_status: 'pending',
      ai_lock_reason: null,
      is_primary: true,
      incident: {
        incident_id: `inc_${id}`,
        exception_type: 'SimulatedException',
        error_message: `Replayed fixture "${fixtureName}" in Sandbox mode`,
        file_path: 'src/handlers/webhook.ts',
        line_number: 42,
        stack_excerpt: `SimulatedException: ${fixtureName}\n  at handleEvent (src/handlers/webhook.ts:42:9)`,
        release_sha: 'deadbeef',
        environment: 'production',
        event_count: 1,
        occurred_at: new Date().toISOString(),
      },
      culprit: null,
      explanation: null,
      logs: [{ timestamp: new Date().toISOString(), level: 'INFO', message: `Simulated ${fixtureName}` }],
    };
    sandboxStore.runs.unshift(newRun);
    return formatBackendRun(newRun);
  },

  getSettings: async (): Promise<SystemSettings> => {
    await simulateDelay();
    return { ...sandboxStore.settings } as unknown as SystemSettings;
  },

  updateSettings: async (settings: Partial<SystemSettings>): Promise<SystemSettings> => {
    await simulateDelay();
    Object.assign(sandboxStore.settings, settings);
    return { ...sandboxStore.settings } as unknown as SystemSettings;
  },

  getHealth: async (): Promise<DependencyHealth[]> => {
    await simulateDelay();
    return [
      { key: 'database', name: 'Postgres Database', status: 'healthy', latency_ms: 12, detail: 'Connected (Sandbox)' },
      { key: 'redis', name: 'Redis Cache & Nonces', status: 'healthy', latency_ms: 4, detail: 'Connected (Sandbox)' },
      { key: 'ai_reasoner', name: 'AI Reasoner', status: 'healthy', latency_ms: 45, detail: 'Ready (Sandbox)' },
    ] as unknown as DependencyHealth[];
  },

  pingHealth: async (key: string): Promise<DependencyHealth[]> => {
    await simulateDelay();
    return [
      { key: 'database', name: 'Postgres Database', status: 'healthy', latency_ms: key === 'database' ? 9 : 12, detail: 'Connected (Sandbox)' },
      { key: 'redis', name: 'Redis Cache & Nonces', status: 'healthy', latency_ms: key === 'redis' ? 3 : 4, detail: 'Connected (Sandbox)' },
      { key: 'ai_reasoner', name: 'AI Reasoner', status: 'healthy', latency_ms: key === 'ai_reasoner' ? 38 : 45, detail: 'Ready (Sandbox)' },
    ] as unknown as DependencyHealth[];
  },

  getPolicies: async (): Promise<{ default_mode: string; policies: PolicyDocument[] }> => {
    await simulateDelay();
    if (getSandboxMode() === 'empty') {
      return { default_mode: sandboxStore.settings.automation_mode, policies: [] };
    }
    return {
      default_mode: sandboxStore.settings.automation_mode,
      policies: [...sandboxStore.policies] as unknown as PolicyDocument[],
    };
  },

  upsertPolicy: async (policy: any): Promise<PolicyDocument> => {
    await simulateDelay();
    const idx = sandboxStore.policies.findIndex((x) => x.id === policy.id);
    const saved = { ...policy, id: policy.id || `pol_${Date.now().toString(36)}`, updated_at: Math.floor(Date.now() / 1000) };
    if (idx >= 0) sandboxStore.policies[idx] = saved;
    else sandboxStore.policies.push(saved);
    return saved;
  },

  deletePolicy: async (id: string): Promise<void> => {
    await simulateDelay();
    sandboxStore.policies = sandboxStore.policies.filter((p) => p.id !== id);
  },

  logout: async (): Promise<void> => {
    await simulateDelay(50);
  },

  isAuthenticated: async (): Promise<boolean> => {
    return true;
  },

  getProjects: async (_forceFresh = false): Promise<Project[]> => {
    await simulateDelay();
    if (getSandboxMode() === 'empty') return [];
    return sandboxStore.projects.map((p) => ({ ...p })) as Project[];
  },

  createProject: async (payload: ProjectCreateInput): Promise<Project> => {
    await simulateDelay();
    const nextNum = sandboxStore.projects.reduce((m, p) => Math.max(m, p.numeric_id || 0), 0) + 1;
    const slug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `svc-${nextNum}`;
    const created: any = {
      project_id: `${slug}-${nextNum}`,
      numeric_id: nextNum,
      name: payload.name,
      description: (payload as any).description || '',
      public_key: `pk_sandbox_${Math.random().toString(36).slice(2, 10)}`,
      secret_key: 'sk_sandbox_••••new1',
      rate_limit_min: payload.rate_limit_min || 120,
      environment: payload.environment || 'production',
      github_installation_id: sandboxStore.githubStatus.connected ? sandboxStore.githubStatus.installation_id : null,
      github_repo: payload.github_repo_override || null,
      github_repo_override: payload.github_repo_override || null,
      fallback_assignee: payload.fallback_assignee || null,
      path_prefix_strip: payload.path_prefix_strip || 'src/',
      window_hours: payload.window_hours || 24,
      automation_mode_override: payload.automation_mode_override || null,
      llm_provider_override: payload.llm_provider_override || null,
      is_active: true,
      created_at: Math.floor(Date.now() / 1000),
      updated_at: Math.floor(Date.now() / 1000),
    };
    sandboxStore.projects.push(created);
    return { ...created };
  },

  rotateProjectKey: async (projectId: string): Promise<Project> => {
    await simulateDelay();
    const p = sandboxStore.projects.find((x) => x.project_id === projectId);
    if (!p) throw new Error('Project not found');
    p.public_key = `pk_sandbox_${Math.random().toString(36).slice(2, 10)}`;
    p.updated_at = Math.floor(Date.now() / 1000);
    return { ...p } as Project;
  },

  deleteProject: async (projectId: string): Promise<void> => {
    await simulateDelay();
    sandboxStore.projects = sandboxStore.projects.filter((p) => p.project_id !== projectId);
  },

  updateProject: async (projectId: string, payload: ProjectUpdateInput): Promise<Project> => {
    await simulateDelay();
    const p = sandboxStore.projects.find((x) => x.project_id === projectId);
    if (!p) throw new Error('Project not found');
    Object.assign(p, payload, { updated_at: Math.floor(Date.now() / 1000) });
    return { ...p } as Project;
  },

  getWorkspaceGitHubStatus: async (): Promise<GitHubWorkspaceStatus> => {
    await simulateDelay(60);
    return { ...sandboxStore.githubStatus };
  },

  disconnectWorkspaceGitHub: async (): Promise<{ connected: boolean; workspace_id: string }> => {
    await simulateDelay();
    sandboxStore.githubStatus = {
      connected: false,
      installation_id: null as any,
      account_login: null as any,
      repository_selection: null as any,
      manage_url: null as any,
      accessible_repo_count: null as any,
    };
    return { connected: false, workspace_id: 'ws_meridian_core' };
  },

  getGitHubInstallUrl: async (projectId: string): Promise<{ install_url: string; app_name: string; project_id: string }> => {
    await simulateDelay(60);
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://meridian.example.com';
    return {
      install_url: `${origin}/app/projects?installation_id=884210&state=${encodeURIComponent(projectId)}`,
      app_name: 'meridian-app',
      project_id: projectId,
    };
  },

  getGitHubRepos: async (_projectId: string, installationId?: string): Promise<GitHubReposResponse> => {
    await simulateDelay();
    const instId = installationId || sandboxStore.githubStatus.installation_id || '884210';
    sandboxStore.githubStatus = {
      connected: true,
      installation_id: instId,
      account_login: 'acme-demo',
      repository_selection: 'selected',
      manage_url: `https://github.com/settings/installations/${instId}`,
      accessible_repo_count: MOCK_GITHUB_REPOS.length,
    };
    return {
      repositories: MOCK_GITHUB_REPOS,
      totalCount: MOCK_GITHUB_REPOS.length,
      installation: {
        installation_id: instId,
        account_login: 'acme-demo',
        repository_selection: 'selected',
        manage_url: `https://github.com/settings/installations/${instId}`,
        accessible_repo_count: MOCK_GITHUB_REPOS.length,
      },
    };
  },

  connectGitHubRepo: async (projectId: string, installationId: string | number, repo: string, fallbackAssignee?: string): Promise<Project> => {
    await simulateDelay();
    const p = sandboxStore.projects.find((x) => x.project_id === projectId);
    if (!p) throw new Error('Project not found');
    p.github_installation_id = String(installationId);
    p.github_repo = repo;
    p.github_repo_override = repo;
    if (fallbackAssignee) p.fallback_assignee = fallbackAssignee;
    p.updated_at = Math.floor(Date.now() / 1000);
    return { ...p } as Project;
  },

  getWorkspaceMetrics: async (projectId?: string, _forceFresh = false): Promise<WorkspaceMetrics> => {
    await simulateDelay();
    if (getSandboxMode() === 'empty') {
      return { total_runs: 0, staged_raw_count: 0, staged_draft_count: 0, published_count: 0, dismissed_count: 0, active_projects_count: 0, incident_rate_per_min: 0, avg_triage_latency_ms: 0, project_id: projectId || 'ALL_PROJECTS' } as unknown as WorkspaceMetrics;
    }
    const scoped = projectId && projectId !== 'all' ? sandboxStore.runs.filter((r) => r.project_id === projectId) : sandboxStore.runs;
    return {
      total_runs: scoped.length,
      staged_raw_count: scoped.filter((r) => r.status === 'staged_raw').length,
      staged_draft_count: scoped.filter((r) => r.status === 'staged_draft').length,
      published_count: scoped.filter((r) => r.status === 'published').length,
      dismissed_count: scoped.filter((r) => r.status === 'dismissed' || r.status === 'rejected').length,
      active_projects_count: sandboxStore.projects.length,
      incident_rate_per_min: 1.4,
      avg_triage_latency_ms: 218.4,
      project_id: projectId || 'ALL_PROJECTS',
    } as unknown as WorkspaceMetrics;
  },

  disconnectGitHubRepo: async (projectId: string): Promise<Project> => {
    await simulateDelay();
    const p = sandboxStore.projects.find((x) => x.project_id === projectId);
    if (!p) throw new Error('Project not found');
    p.github_repo = null;
    p.github_repo_override = null;
    p.updated_at = Math.floor(Date.now() / 1000);
    return { ...p } as Project;
  },

  getWorkspaceUsers: async (_forceFresh = false): Promise<WorkspaceMember[]> => {
    await simulateDelay();
    return [...MOCK_MEMBERS];
  },

  getUserWorkspaces: async (_forceFresh = false): Promise<WorkspaceItem[]> => {
    await simulateDelay();
    return [...MOCK_WORKSPACES];
  },

  getProjectBYOK: async (projectId: string): Promise<{ has_byok: boolean; provider?: string; masked_key?: string }> => {
    await simulateDelay();
    const p = sandboxStore.projects.find((x) => x.project_id === projectId);
    return { has_byok: true, provider: p?.llm_provider_override || 'groq', masked_key: 'gsk_••••8f2a' };
  },

  saveProjectBYOK: async (_projectId: string, _provider: string, apiKey: string): Promise<{ status: string; masked_key: string }> => {
    await simulateDelay();
    return { status: 'saved', masked_key: `••••${apiKey.slice(-4) || '8f2a'}` };
  },

  deleteProjectBYOK: async (_projectId: string): Promise<void> => {
    await simulateDelay();
  },

  getWorkspacePlan: async (_workspaceId?: string): Promise<WorkspacePlanDetails> => {
    await simulateDelay();
    return {
      workspace_id: 'ws_meridian_core',
      plan_id: 'pro',
      plan_name: 'Pro (Sandbox)',
      included_credits_month: 2500,
      included_credits_remaining: 1840,
      payg_credits_remaining: 500,
      storage_tier: 'pro',
      available_plans: [
        { plan_id: 'free', name: 'Free', monthly_price_cents: 0, included_credits_month: 250, features: ['1 microservice', 'Community support'] },
        { plan_id: 'pro', name: 'Pro', monthly_price_cents: 4900, included_credits_month: 2500, features: ['Unlimited microservices', 'GitHub App + Slack + Jira', 'Priority AI waterfall'] },
      ],
    } as any;
  },

  getWorkspaceUsage: async (_workspaceId?: string, _period?: string): Promise<WorkspaceUsageSummary> => {
    await simulateDelay();
    return {
      workspace_id: 'ws_meridian_core',
      period: '30d',
      credits_used: 660,
      credits_remaining: 2340,
      events_ingested: 48210,
      ai_runs_executed: 132,
      issues_published: 41,
    } as any;
  },

  getWorkspaceObservabilityMetrics: async (_workspaceId?: string, days = 14): Promise<WorkspaceObservabilityResponse> => {
    await simulateDelay();
    const series = Array.from({ length: days }).map((_, idx) => {
      const d = new Date(Date.now() - (days - 1 - idx) * 86400_000).toISOString().slice(0, 10);
      return {
        date: d,
        events_ingested: 1200 + ((idx * 317) % 900),
        incidents_created: 4 + (idx % 6),
        ai_runs: 3 + (idx % 5),
        issues_published: 1 + (idx % 3),
        avg_latency_ms: 190 + ((idx * 23) % 80),
      };
    });
    return {
      workspace_id: 'ws_meridian_core',
      days,
      series,
      summary: series[series.length - 1],
    } as any;
  },

  redeemLicense: async (licenseKey: string): Promise<LicenseRedeemResult> => {
    await simulateDelay();
    return { status: 'redeemed', plan_id: 'pro', credits_added: 1000, message: `Activated sandbox key ${licenseKey}` } as any;
  },

  getOutboxStatus: async (): Promise<OutboxStatusSummary> => {
    await simulateDelay();
    return {
      pending: sandboxStore.outboxItems.filter((i) => i.status === 'pending').length,
      processing: 0,
      completed: sandboxStore.outboxItems.filter((i) => i.status === 'completed').length,
      dlq: 0,
      worker_online: true,
    } as any;
  },

  getOutboxItems: async (status?: string, projectId?: string, limit = 50, _provider?: string): Promise<OutboxRecord[]> => {
    await simulateDelay();
    if (getSandboxMode() === 'empty') return [];
    return sandboxStore.outboxItems
      .filter((i) => (!status || i.status === status) && (!projectId || projectId === 'all' || i.project_id === projectId))
      .slice(0, limit) as unknown as OutboxRecord[];
  },

  getOutboxAttempts: async (_outboxId: number): Promise<OutboxAttemptRecord[]> => {
    await simulateDelay();
    return [{ id: 1, attempt_number: 1, status: 'success', response_code: 200, created_at: Math.floor(Date.now() / 1000) } as any];
  },

  getOutboxDlq: async (_projectId?: string, _limit = 50): Promise<OutboxRecord[]> => {
    await simulateDelay();
    return [];
  },

  retryOutboxItem: async (outboxId: number): Promise<{ status: string; id: number }> => {
    await simulateDelay();
    return { status: 'queued', id: outboxId };
  },

  deleteOutboxItem: async (outboxId: number): Promise<{ status: string; id: number }> => {
    await simulateDelay();
    sandboxStore.outboxItems = sandboxStore.outboxItems.filter((i: any) => i.id !== String(outboxId));
    return { status: 'deleted', id: outboxId };
  },

  getProjectConnectionStatus: async (projectId: string): Promise<ProjectConnectionStatus> => {
    await simulateDelay();
    const p = sandboxStore.projects.find((x) => x.project_id === projectId);
    return {
      project_id: projectId,
      github_connected: Boolean(p?.github_repo),
      slack_connected: (sandboxStore.connectorsByProject[projectId] || []).some((c) => c.provider === 'slack'),
      jira_connected: (sandboxStore.connectorsByProject[projectId] || []).some((c) => c.provider === 'jira'),
    } as any;
  },

  getProjectConnectors: async (projectId: string): Promise<ConnectorConfig[]> => {
    await simulateDelay();
    return [...(sandboxStore.connectorsByProject[projectId] || [])] as ConnectorConfig[];
  },

  saveProjectConnector: async (projectId: string, provider: string, payload: SaveConnectorRequest): Promise<ConnectorConfig> => {
    await simulateDelay();
    const list = sandboxStore.connectorsByProject[projectId] || [];
    const existing = list.find((c) => c.provider === provider);
    const saved: any = { id: existing?.id || `conn_${provider}_${Date.now()}`, project_id: projectId, provider, is_enabled: payload.is_enabled ?? true, has_secret: true, config: (payload as any).config || {} };
    sandboxStore.connectorsByProject[projectId] = [...list.filter((c) => c.provider !== provider), saved];
    return saved;
  },

  deleteProjectConnector: async (projectId: string, provider: string): Promise<void> => {
    await simulateDelay();
    sandboxStore.connectorsByProject[projectId] = (sandboxStore.connectorsByProject[projectId] || []).filter((c) => c.provider !== provider);
  },

  testProjectConnector: async (_projectId: string, provider: string, _payload?: any): Promise<TestConnectorResult> => {
    await simulateDelay();
    return { ok: true, message: `Sandbox ${provider} test notification delivered.` } as any;
  },

  analyzeIncident: async (incidentId: string, _creditTier: string = 'quick'): Promise<Record<string, any>> => {
    await simulateDelay(180);
    return { incident_id: incidentId, ai_status: 'analyzed', hypothesis: 'Sandbox RCA completed.' };
  },

  approveIncidentIssue: async (incidentId: string, _payload?: Record<string, any>): Promise<Record<string, any>> => {
    await simulateDelay(180);
    return { incident_id: incidentId, status: 'published', issue_url: 'https://github.com/acme-demo/sample-service/issues/99' };
  },

  getPublicStatus: async (): Promise<PublicStatusResponse> => {
    await simulateDelay(60);
    return {
      status: 'operational',
      service: 'meridian-platform-sandbox',
      version: '3.0.0',
      cache_ttl_seconds: 60,
      cached: true,
      components: { database: 'operational', redis: 'operational', edge_gateway: 'operational', ai_reasoner: 'operational' },
    } as any;
  },
};

export interface PublicStatusResponse {
  status: string;
  service: string;
  version: string;
  cache_ttl_seconds: number;
  cached?: boolean;
  components: {
    database: string;
    redis: string;
  };
  timestamp: number;
}

export interface PlatformPlan {
  plan_id: string;
  name: string;
  monthly_price_usd: number;
  max_projects: number;
  max_monthly_events: number;
  max_monthly_ai_runs: number;
  max_seats: number;
  byok_unlimited: boolean;
  mcp_enabled: boolean;
}

export interface WorkspacePlanDetails {
  workspace_id: string;
  plan_id: string;
  plan_name: string;
  monthly_price_usd: number;
  max_projects: number;
  max_monthly_events: number;
  max_monthly_ai_runs: number;
  max_seats: number;
  byok_unlimited: boolean;
  mcp_enabled: boolean;
  license_key?: string | null;
  license_expires_at?: number | null;
  days_remaining?: number | null;
  is_expired?: boolean;
}

export interface WorkspaceUsageSummary {
  workspace_id: string;
  billing_period: string;
  events_ingested: number;
  events_limit: number;
  events_usage_percent: number;
  gate1_promotions: number;
  gate1_dismissals: number;
  ai_runs_limit: number;
  ai_runs_usage_percent: number;
  managed_tokens: number;
  byok_tokens: number;
  managed_ai_cost_usd: number;
  plan_id: string;
  plan_name: string;
}

export interface WorkspaceDailyPoint {
  date: string;
  raw_events_ingested: number;
  unique_incidents: number;
  ai_runs: number;
  managed_input_tokens: number;
  managed_output_tokens: number;
  managed_token_cost: number;
  gate1_promotions: number;
  gate1_dismissals: number;
  clusters_created: number;
  cluster_merges: number;
  cluster_unmerges: number;
  incidents_collapsed: number;
  investigations_saved: number;
  issues_published: number;
  webhook_deliveries: number;
  outbox_retries: number;
  outbox_failures: number;
  outbox_delivery_rate: number;
  active_projects: number;
  active_users: number;
  integrations_connected: number;
  storage_used_gb: number;
  api_requests: number;
  mcp_calls: number;
}

export interface WorkspaceMetricsSummary extends Omit<WorkspaceDailyPoint, 'date'> {}

export interface WorkspaceObservabilityResponse {
  workspace_id: string;
  days: number;
  summary: WorkspaceMetricsSummary;
  history: WorkspaceDailyPoint[];
  categories: {
    id: string;
    name: string;
    metrics: (keyof WorkspaceMetricsSummary)[];
  }[];
}

export interface LicenseRedeemResult {
  status: string;
  workspace_id: string;
  plan_id: string;
  license_expires_at: number;
  days_granted: number;
  message: string;
}

export interface OutboxStatusSummary {
  pending: number;
  processing: number;
  delivered: number;
  failed: number;
  dead_letter: number;
}

export interface OutboxRecord {
  id: number;
  event_type: string;
  aggregate_id: string;
  project_id?: string | null;
  workspace_id?: string | null;
  connector_type?: 'jira' | 'slack' | 'github' | string | null;
  action_type?: string | null;
  target_channel?: string | null;
  target_issue_number?: number | null;
  title?: string | null;
  status: 'pending' | 'processing' | 'delivered' | 'failed' | 'dead_letter';
  raw_status?: string | null;
  retry_count: number;
  max_retries: number;
  external_id?: string | null;
  external_url?: string | null;
  next_retry_at?: number | null;
  created_at: number;
  updated_at: number;
  completed_at?: number | null;
  last_error?: string | null;
  idempotency_key?: string | null;
}

export interface OutboxAttemptRecord {
  id: number;
  outbox_id: number;
  attempt_number: number;
  http_status?: number | null;
  latency_ms?: number | null;
  response_headers?: string | null;
  response_body?: string | null;
  error_message?: string | null;
  attempted_at: number;
}

export interface ProjectConnectionStatus {
  project_id: string;
  has_events: boolean;
  last_event_at?: number | null;
  seconds_since_last_event?: number | null;
  status: 'connected' | 'waiting_for_events';
}

export interface WorkspaceMember {
  user_id: string;
  email: string;
  display_name: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  created_at?: number;
}

export interface WorkspaceItem {
  workspace_id: string;
  name: string;
  owner_id: string;
  created_at: number;
}

export interface ConnectorConfig {
  id: string;
  workspace_id?: string;
  project_id: string;
  connector_type: 'jira' | 'slack' | 'github' | string;
  is_enabled: boolean;
  base_url?: string | null;
  default_target?: string | null;
  auth_type: 'bot_token' | 'oauth2' | string;
  has_secret: boolean;
  auth_identity?: string | null;
  created_at: number;
  updated_at: number;
}

export interface SaveConnectorRequest {
  is_enabled?: boolean;
  base_url?: string | null;
  default_target?: string | null;
  auth_type?: 'bot_token' | 'oauth2' | string;
  secret?: string | null;
  auth_identity?: string | null;
}

export interface TestConnectorResult {
  success: boolean;
  connector_type?: string;
  message?: string;
  error?: string;
  status_code?: number;
  account_id?: string;
  bot_id?: string;
  user_id?: string;
  team_id?: string;
  login?: string;
}
