/**
 * Meridian Claims Registry
 *
 * THE HONESTY RULE:
 * The site must never claim something Meridian does not do.
 * Every capability, integration, and use case mentioned on the site
 * is registered here with an id, label, status ('built' | 'planned'),
 * and verifiable evidence (repo file path).
 *
 * If a feature does not have working code in the repo, it is marked 'planned'.
 */

export type ClaimStatus = 'built' | 'planned';
export type ClaimCategory = 'capability' | 'integration' | 'use_case' | 'security' | 'framework';

export interface Claim {
  id: string;
  label: string;
  description: string;
  category: ClaimCategory;
  status: ClaimStatus;
  evidence?: string;
  limits?: string;
}

export const CLAIMS: Claim[] = [
  // --- CAPABILITIES (Real Modules) ---
  {
    id: 'stack_parser',
    label: 'Stack parser',
    description: 'Parses Sentry error payloads, strips container prefix paths, and isolates the failing in-app frame.',
    category: 'capability',
    status: 'built',
    evidence: 'backend/meridian/parse.py',
    limits: 'Supports standard Python stack traces; does not synthesize source maps for unmapped frontend bundles.',
  },
  {
    id: 'duplicate_filter',
    label: 'Duplicate filter',
    description: 'Computes a deterministic SHA-256 fingerprint from exception type, path, and line number to suppress duplicate events.',
    category: 'capability',
    status: 'built',
    evidence: 'backend/meridian/dedupe.py',
    limits: 'Deduplicates strictly on crash signature; separate code paths causing identical exceptions share fingerprints.',
  },
  {
    id: 'blame_correlator',
    label: 'Blame correlator',
    description: 'Executes GitHub GraphQL blame pinned at the deployed release commit SHA to identify the last author and commit touching the line.',
    category: 'capability',
    status: 'built',
    evidence: 'backend/meridian/blame.py',
    limits: 'Blame locates the line author, not the root cause. Large refactors and squash merges can mislead blame.',
  },
  {
    id: 'diff_retrieval',
    label: 'Diff retrieval',
    description: 'Fetches the suspect commit diff for the failing file via GitHub REST API, truncated to safe context budget.',
    category: 'capability',
    status: 'built',
    evidence: 'backend/meridian/blame.py',
    limits: 'Diffs are capped to approximately 6 KB to avoid context overflow.',
  },
  {
    id: 'bounded_explainer',
    label: 'Bounded explainer',
    description: 'Queries an LLM with deterministic evidence to produce a domain label, root-cause hypothesis, and exactly 3 verification checks.',
    category: 'capability',
    status: 'built',
    evidence: 'backend/meridian/explain.py',
    limits: 'The LLM explains facts only; it is strictly prohibited from selecting suspect commits, assignees, or severity.',
  },
  {
    id: 'severity_rules',
    label: 'Severity rules',
    description: 'Determines P1, P2, or P3 incident priority using fixed deterministic arithmetic on user and event counts.',
    category: 'capability',
    status: 'built',
    evidence: 'backend/meridian/severity.py',
    limits: 'Deterministic rules only; does not infer business criticality outside configured thresholds.',
  },
  {
    id: 'secret_redactor',
    label: 'Secret redactor',
    description: 'Scrubs credentials, bearer tokens, AWS keys, Stripe secrets, and passwords from payloads before prompt construction.',
    category: 'capability',
    status: 'built',
    evidence: 'backend/meridian/redact.py',
    limits: 'Regex-based pattern scanner (<25ms); custom proprietary secret formats may require custom patterns.',
  },
  {
    id: 'issue_publisher',
    label: 'Issue publisher',
    description: 'Drafts or publishes structured GitHub issues containing evidence, suspect commit, diff, and assignee tag via GitHub App installation tokens or PAT.',
    category: 'capability',
    status: 'built',
    evidence: 'backend/meridian/publisher.py',
    limits: 'Requires valid GitHub App installation token or fine-grained PAT with issue creation scope. Will not publish if token lacks write permissions.',
  },
  {
    id: 'workspace_isolation',
    label: 'Workspace isolation',
    description: 'Multi-tenant workspace isolation with auto-provisioning, per-user SQLite database separation, and authorized project routing.',
    category: 'capability',
    status: 'built',
    evidence: 'backend/meridian/workspaces.py',
    limits: 'In-memory metrics caching with 5-minute invalidation TTL.',
  },
  {
    id: 'automation_policy_engine',
    label: 'Automation policy engine',
    description: 'Dual-gated policy engine supporting full-manual, semi-autonomous, and fully-autonomous triage modes with per-service rule overrides.',
    category: 'capability',
    status: 'built',
    evidence: 'backend/meridian/policy.py',
    limits: 'Auto-publish is strictly restricted to high-confidence P1-Critical incidents.',
  },
  {
    id: 'native_telemetry_webhook',
    label: 'Native Telemetry Webhook & DSN',
    description: 'Self-hosted telemetry webhook endpoints and project-scoped DSNs (/api/{project_id}/envelope/, /api/v1/telemetry/ingest) eliminating external Sentry SaaS dependencies.',
    category: 'capability',
    status: 'built',
    evidence: 'v2/edge_gateway/app.py',
    limits: 'Accepts standard Sentry envelope format and custom JSON payloads with 50KB payload ceiling.',
  },
  {
    id: 'offline_replay',
    label: 'Offline replay CLI',
    description: 'Replays bundled or captured incident payloads end-to-end with zero external network or LLM API calls.',
    category: 'capability',
    status: 'built',
    evidence: 'backend/meridian/replay.py',
    limits: 'Uses mock publisher and fallback explanation when external credentials are not provided.',
  },
  {
    id: 'post_mortem_draft',
    label: 'Post-mortem draft',
    description: 'Automated timeline and retrospective document drafting from resolved triage runs.',
    category: 'capability',
    status: 'planned',
    limits: 'Roadmap feature. Not implemented in active backend.',
  },
  {
    id: 'coding_agent_handoff',
    label: 'Coding-agent hand-off',
    description: 'Direct hand-off of triage evidence, suspect diff, and checklist to local coding agents.',
    category: 'capability',
    status: 'planned',
    limits: 'Roadmap feature. Meridian never writes code or modifies branches.',
  },
  {
    id: 'itsm_automation',
    label: 'ITSM automation',
    description: 'Bi-directional synchronization with Jira, ServiceNow, and enterprise ticket trackers.',
    category: 'capability',
    status: 'planned',
    limits: 'Roadmap feature. GitHub Issues is currently the only supported issue tracker.',
  },

  // --- INTEGRATIONS ---
  {
    id: 'integration_sentry',
    label: 'Sentry',
    description: 'Ingests error webhooks with HMAC-SHA256 signature verification and parses direct Sentry SDK envelope payloads (/api/{project_id}/envelope/).',
    category: 'integration',
    status: 'built',
    evidence: 'backend/meridian/main.py',
  },
  {
    id: 'integration_github',
    label: 'GitHub',
    description: 'GraphQL blame at release SHA, REST diff extraction, and issue authoring via GitHub App (RS256 JWT) or fine-grained PAT.',
    category: 'integration',
    status: 'built',
    evidence: 'backend/meridian/github_app.py',
  },
  {
    id: 'github_app_auth',
    label: 'GitHub App 1-Click Auth',
    description: '1-click GitHub App integration with RS256 JWT signing and automatic ephemeral installation token minting, eliminating manual PAT rotation.',
    category: 'integration',
    status: 'built',
    evidence: 'backend/meridian/github_app.py',
  },
  {
    id: 'sentry_envelope_ingress',
    label: 'Sentry Envelope Ingestion',
    description: 'Direct Sentry SDK envelope and store ingestion endpoints (/api/{project_id}/envelope/, /api/{project_id}/store/) with newline-delimited parsing.',
    category: 'integration',
    status: 'built',
    evidence: 'backend/meridian/main.py',
  },
  {
    id: 'integration_slack',
    label: 'Slack',
    description: 'Dispatches incident notification cards with links and severity to incoming webhook URLs.',
    category: 'integration',
    status: 'built',
    evidence: 'backend/meridian/notify.py',
  },
  {
    id: 'integration_datadog',
    label: 'Datadog',
    description: 'Error ingestion from Datadog APM and Error Tracking webhooks.',
    category: 'integration',
    status: 'planned',
  },
  {
    id: 'integration_newrelic',
    label: 'New Relic',
    description: 'Error ingestion from New Relic alerts and error payloads.',
    category: 'integration',
    status: 'planned',
  },
  {
    id: 'integration_gitlab',
    label: 'GitLab',
    description: 'GitLab GraphQL blame and issue tracking support.',
    category: 'integration',
    status: 'planned',
  },
  {
    id: 'integration_bitbucket',
    label: 'Bitbucket',
    description: 'Bitbucket repository blame and issue dispatch support.',
    category: 'integration',
    status: 'planned',
  },
  {
    id: 'integration_pagerduty',
    label: 'PagerDuty',
    description: 'Triggering and updating PagerDuty incidents with triage evidence.',
    category: 'integration',
    status: 'planned',
  },

  // --- SOLUTIONS / USE CASES ---
  {
    id: 'solution_incident_triage',
    label: 'Incident triage',
    description: 'Automates context gathering from exception to suspect commit and drafts human-reviewed issue.',
    category: 'use_case',
    status: 'built',
    evidence: 'backend/meridian/pipeline.py',
  },
  {
    id: 'solution_regression_detection',
    label: 'Regression detection',
    description: 'Detects previously resolved fingerprints reappearing and flags incidents as regressions.',
    category: 'use_case',
    status: 'built',
    evidence: 'backend/meridian/dedupe.py',
  },
  {
    id: 'solution_post_mortem',
    label: 'Post-mortem drafting',
    description: 'Automated synthesis of incident timeline and root cause evidence.',
    category: 'use_case',
    status: 'planned',
  },
  {
    id: 'solution_itsm_sync',
    label: 'ITSM ticket routing',
    description: 'Automated routing to Jira service desk and enterprise service queues.',
    category: 'use_case',
    status: 'planned',
  },

  // --- FRAMEWORKS ---
  {
    id: 'framework_python',
    label: 'Python (Flask / FastAPI / Django)',
    description: 'Native traceback extraction verified against Python fixtures.',
    category: 'framework',
    status: 'built',
    evidence: 'backend/meridian/parse.py',
    limits: 'Verified on Python runtime. Handles standard multi-line tracebacks and in-app frame detection.',
  },
  {
    id: 'framework_nodejs',
    label: 'Node.js / TypeScript',
    description: 'V8 stacktrace parsing and source map resolution.',
    category: 'framework',
    status: 'planned',
    limits: 'Untested. Not yet verified against live Node.js error fixtures.',
  },
  {
    id: 'framework_go',
    label: 'Go',
    description: 'Go panic and stacktrace parsing.',
    category: 'framework',
    status: 'planned',
    limits: 'Untested.',
  },
  {
    id: 'framework_java',
    label: 'Java / JVM',
    description: 'Java stacktrace parsing with nested causes.',
    category: 'framework',
    status: 'planned',
    limits: 'Untested.',
  },

  // --- TRUST & SAFETY ---
  {
    id: 'safety_signed_webhooks',
    label: 'Signed telemetry webhooks',
    description: 'Authenticates project public keys, DSN tokens, and HMAC-SHA256 signatures on inbound telemetry webhooks.',
    category: 'security',
    status: 'built',
    evidence: 'v2/edge_gateway/auth.py',
  },
  {
    id: 'safety_secret_redaction',
    label: 'Secret redaction',
    description: 'Automatic stripping of bearer tokens, API keys, and connection strings prior to LLM analysis.',
    category: 'security',
    status: 'built',
    evidence: 'backend/meridian/redact.py',
  },
  {
    id: 'safety_bounded_ai',
    label: 'Bounded AI without write access',
    description: 'The LLM has zero file system, git push, or deploy access; it outputs only an explanation and checklist.',
    category: 'security',
    status: 'built',
    evidence: 'backend/meridian/explain.py',
  },
  {
    id: 'safety_human_approval',
    label: 'Mandatory human approval',
    description: 'Issues remain in draft state until reviewed and approved by an engineer.',
    category: 'security',
    status: 'built',
    evidence: 'backend/meridian/pipeline.py',
  },
  {
    id: 'safety_least_privilege',
    label: 'Least-privilege tokens',
    description: 'Operates with read-only repository access and minimal issue creation permissions.',
    category: 'security',
    status: 'built',
    evidence: 'backend/meridian/config.py',
  },
  {
    id: 'safety_rbac',
    label: 'Role-based access control (RBAC)',
    description: 'Granular permissions (owner, admin, member, viewer) with team action audit logging.',
    category: 'security',
    status: 'built',
    evidence: 'backend/meridian/teams.py',
  },
  {
    id: 'edge_gateway',
    label: 'Edge Gateway Perimeter',
    description: 'Server A DMZ microservice with TLS termination, Slowloris protection, 50KB payload ceiling, and synchronous PII scrubbing.',
    category: 'security',
    status: 'built',
    evidence: 'v2/edge_gateway/app.py',
  },
  {
    id: 'supabase_auth',
    label: 'Supabase JWT Auth',
    description: 'FastAPI bearer token verification middleware decoding Supabase HS256 JWTs with edge session guards.',
    category: 'security',
    status: 'built',
    evidence: 'backend/meridian/auth_middleware.py',
  },
  {
    id: 'safety_sso',
    label: 'Single sign-on (SSO / SAML)',
    description: 'Enterprise SSO via Okta, Google Workspace, and SAML 2.0.',
    category: 'security',
    status: 'planned',
  },
  {
    id: 'safety_audit_trail',
    label: 'Immutable audit log',
    description: 'Exportable compliance log of all webhook receipts, LLM prompts, and approval decisions.',
    category: 'security',
    status: 'planned',
  },

  // --- DASHBOARD SETTINGS (Planned Cards) ---
  {
    id: 'dashboard_billing',
    label: 'Billing & Usage',
    description: 'Usage meters, invoices, and payment method management.',
    category: 'capability',
    status: 'planned',
  },
  {
    id: 'dashboard_api_keys',
    label: 'API Keys',
    description: 'Programmatic API token management for webhook dispatch.',
    category: 'capability',
    status: 'planned',
  },
  {
    id: 'dashboard_users',
    label: 'User Management',
    description: 'Team member invitations and access delegation.',
    category: 'capability',
    status: 'planned',
  },
];

export function getClaim(id: string): Claim | undefined {
  return CLAIMS.find((c) => c.id === id);
}

export function getClaimsByCategory(category: ClaimCategory): Claim[] {
  return CLAIMS.filter((c) => c.category === category);
}

export function isClaimBuilt(id: string): boolean {
  const claim = getClaim(id);
  return claim?.status === 'built';
}

export function getAllClaims(): Claim[] {
  return CLAIMS;
}
