import * as React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Terminal,
  GitBranch,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  Info,
  Radio,
  Key,
  Sliders,
  Layers,
  Lock,
  Server,
  Zap,
  Users,
  Boxes,
  FileCode,
  Gauge,
  Play,
  Network,
  Activity,
  Workflow,
  HelpCircle,
} from 'lucide-react';
import { CodeBlock } from '@/components/primitives/CodeBlock';
import { ALL_DOC_SLUGS, getPrevNext, DOC_NAV } from '@/lib/docs';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Per-page content definitions                                         */
/* ------------------------------------------------------------------ */

interface DocPage {
  title: string;
  lead: string;
  render: () => React.ReactNode;
}

function Callout({
  kind,
  children,
}: {
  kind: 'info' | 'warning' | 'success';
  children: React.ReactNode;
}) {
  const styles = {
    info: 'bg-info-subtle border-info/30 text-info',
    warning: 'bg-warning-subtle border-warning/30 text-warning',
    success: 'bg-success-subtle border-success/30 text-success',
  };
  const Icon =
    kind === 'info' ? Info : kind === 'warning' ? AlertTriangle : CheckCircle2;

  return (
    <div
      className={cn(
        'flex gap-3 p-4 rounded-md border text-dense leading-relaxed',
        styles[kind]
      )}
    >
      <Icon className="w-4 h-4 mt-0.5 shrink-0" aria-hidden />
      <div className="text-primary/90">{children}</div>
    </div>
  );
}

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-title-3 font-semibold text-primary tracking-tight pt-2">
      {children}
    </h2>
  );
}

function H3({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-subhead font-semibold text-primary mt-4">{children}</h3>
  );
}

function Para({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-dense text-text-secondary leading-relaxed">{children}</p>
  );
}

function Ul({ children }: { children: React.ReactNode }) {
  return (
    <ul className="space-y-1.5 pl-0 list-none" role="list">
      {children}
    </ul>
  );
}

function Li({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-dense text-text-secondary leading-relaxed">
      <CheckCircle2
        className="w-3.5 h-3.5 text-accent mt-0.5 shrink-0"
        aria-hidden
      />
      <span>{children}</span>
    </li>
  );
}

/* ---------- QUICKSTART & REPLAY CLI ---------- */
const cloneCode = `pip install meridian-cli
meridian replay --help`;

const replayCode = `meridian replay fixtures/payment_index_error.json --dry-run`;

const replayOutputCode = `[pipeline] received event ea6811b4ff (KeyError: stripe_token)
[parse]   in-app frame → checkout/views.py:147
[dedupe]  fingerprint 3a8c…9f12 — new incident
[blame]   author: alex-chen  commit: d4e8f91
[explain] domain=payments  severity=P2
[draft]   GitHub issue prepared — awaiting human approval`;

/* SDK & ingestion snippets */
const testEnvelopeCurlCode = `curl -X POST "https://api.meridian.example.com/api/proj_c76fccfd95bd/envelope/" \\
  -H "Content-Type: application/x-sentry-envelope" \\
  --data-binary '{"event_id":"4a8f96e2b1034f7881c62534a780b852","sent_at":"2026-10-18T00:00:00Z"}
{"type":"event","content_type":"application/json"}
{"event_id":"4a8f96e2b1034f7881c62534a780b852","timestamp":1729209600,"environment":"production","exception":{"values":[{"type":"ZeroDivisionError","value":"division by zero","stacktrace":{"frames":[{"filename":"app/routers/checkout.py","lineno":42,"in_app":true}]}}]}}'`;

const quickstartPythonCode = `pip install sentry-sdk

# sentry_sdk points to your Meridian DSN — no Sentry SaaS account needed
import sentry_sdk

sentry_sdk.init(
    dsn="https://proj_c76fccfd95bd@api.meridian.example.com/proj_c76fccfd95bd",
    traces_sample_rate=1.0,
    environment="production",
    release="v2.1.0",
)`;

const quickstartNodeCode = `npm install @sentry/node

import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: "https://proj_c76fccfd95bd@api.meridian.example.com/proj_c76fccfd95bd",
  environment: "production",
  tracesSampleRate: 1.0,
});`;

const quickstartGoCode = `package main

import (
    "log"
    "time"
    "github.com/getsentry/sentry-go"
)

func main() {
    err := sentry.Init(sentry.ClientOptions{
        Dsn:         "https://proj_c76fccfd95bd@api.meridian.example.com/proj_c76fccfd95bd",
        Environment: "production",
    })
    if err != nil {
        log.Fatalf("sentry.Init: %s", err)
    }
    defer sentry.Flush(2 * time.Second)

    sentry.CaptureMessage("Payment processor heartbeat failed")
}`;

const quickstartNextCode = `// sentry.client.config.ts / sentry.server.config.ts
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://proj_c76fccfd95bd@api.meridian.example.com/proj_c76fccfd95bd",
  tracesSampleRate: 0.1,
  environment: process.env.NODE_ENV,
});`;

/* ---------- HOW IT WORKS ---------- */
const pipelineCode = `# Triage Pipeline Execution Flow
def run(event: dict) -> TriageResult:
    payload  = parse(event)          # extract in-app frame
    fp       = fingerprint(payload)  # SHA-256 dedup key
    if is_duplicate(fp):
        return TriageResult(status="duplicate")

    blame    = get_blame(payload)    # GitHub GraphQL @ release SHA
    diff     = get_diff(blame)       # suspect commit diff (≤6 KB)
    clean    = redact(diff)          # strip secrets
    explain  = llm_explain(clean)    # bounded explanation only
    severity = compute_severity(event)
    draft    = build_issue(payload, blame, explain, severity)

    store_run(draft)                 # persisted for human review
    notify_slack(draft)
    return draft                     # status = "pending_approval"`;

/* ---------- TELEMETRY INGESTION & WEBHOOKS ---------- */
const nativeWebhookCurlCode = `# Direct Native Telemetry Webhook (POST to Edge Gateway)
curl -X POST https://api.meridian.example.com/api/v1/telemetry/ingest \\
  -H "Content-Type: application/json" \\
  -H "X-Meridian-Token: pk_live_your_project_key" \\
  -d '{
    "event_id": "evt_9042",
    "environment": "production",
    "exception": {
      "values": [{
        "type": "KeyError",
        "value": "session_claims",
        "stacktrace": {
          "frames": [{
            "filename": "auth/tokens.py",
            "lineno": 89,
            "function": "extract_claims",
            "in_app": true
          }]
        }
      }]
    }
  }'`;

const sdkSnippetCode = `# Drop-in Python SDK (Zero Sentry SaaS account required)
import sentry_sdk

sentry_sdk.init(
    dsn="https://proj_c76fccfd95bd@api.meridian.example.com/proj_c76fccfd95bd",
    environment="production",
    traces_sample_rate=1.0,
)`;

/* ---------- GITHUB TOKEN ---------- */
const tokenScopesCode = `# Required fine-grained PAT permissions
Repository permissions:
  Contents:         Read       (clone + blame GraphQL)
  Issues:           Read/Write (draft & publish issues)
  Pull requests:    Read       (link to suspect PR, optional)

Account permissions:
  (none required)

# Meridian NEVER uses:
  - Actions, Workflows, Secrets, Admin, Deployments
  - Write access to Contents or Code`;

/* ---------- CONFIGURATION ---------- */
const envTemplate = `# Sentry webhook secret (from Project Settings → Client Keys)
SENTRY_WEBHOOK_SECRET=

# GitHub App (Recommended — automatic installation token rotation)
GITHUB_APP_ID=
GITHUB_APP_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----"
# or GITHUB_APP_PRIVATE_KEY_PATH=/opt/meridian/secrets/github_app_key
# or GITHUB_APP_PRIVATE_KEY_BASE64=

# Fallback: GitHub fine-grained PAT (see /docs/github-token)
GITHUB_TOKEN=

# GitHub target repository (org/repo or user/repo)
GITHUB_REPO=

# LLM provider endpoint + key
LLM_PROVIDER=openai          # openai | anthropic | google | groq
LLM_MODEL=gpt-4o-mini
LLM_API_KEY=

# Slack incoming webhook URL (optional — omit to disable Slack alerts)
SLACK_WEBHOOK_URL=

# Severity thresholds (deterministic arithmetic — no AI involved)
SEVERITY_P1_USERS=50        # affected users ≥ N → P1
SEVERITY_P1_EVENTS=500      # events ≥ N → P1
SEVERITY_P2_USERS=10
SEVERITY_P2_EVENTS=100`;

const policyCode = `# Example triage policy (workspace configuration)
{
  "name": "checkout-service",
  "auto_approve_domains": ["payments", "checkout"],
  "gate1_require_human": true,
  "max_diff_bytes": 6144,
  "notify_slack": true
}`;
/* ---------- ARCHITECTURE & SECURITY ---------- */
const edgePerimeterCode = `# Edge Ingestion Gateway — 8-Layer Security Perimeter
# Layer 1: TLS Termination & Security Headers (nosniff, DENY frame, HSTS)
# Layer 2: Slowloris Read Timeout Guard (2.5s hard stream cutoff)
# Layer 3: Hard Payload Body Ceiling (<= 50KB, HTTP 413)
# Layer 4: Anti-Attack Inspection (SQLi patterns, RCE tokens, max JSON depth 10)
# Layer 5: Project Key & DSN Authenticator (zero-DB in-memory sync cache)
# Layer 6: Leaky-Bucket Rate Limiter (Per-IP & Per-Project quotas)
# Layer 7: Edge DLP & Synchronous PII Scrubbing (< 0.1ms latency)
# Layer 8: Fast-ACK Dispatcher (HTTP 202 in < 25ms, background async forward)`;

/* ---------- SLACK NOTIFICATIONS ---------- */
const slackSnippetCode = `# Slack Incoming Webhook Notification Dispatcher
import httpx

def notify_slack_run(state: RunState, settings: Settings, webhook_url: str | None = None) -> bool:
    target = webhook_url or (settings.slack_webhook_url.get_secret_value() if settings.slack_webhook_url else None)
    if not target:
        return False
    payload = {
        "text": f"[{state.severity}] Incident Triaged: {state.incident.exception_type}",
        "blocks": [
            {"type": "header", "text": {"type": "plain_text", "text": f"🚨 {state.severity}: {state.incident.exception_type}"}},
            {"type": "section", "fields": [
                {"type": "mrkdwn", "text": f"*Service:*\n{state.incident.service}"},
                {"type": "mrkdwn", "text": f"*Suspect Commit:*\n{state.culprit.commit_sha if state.culprit else 'Unknown'}"},
            ]}
        ]
    }
    return httpx.post(target, json=payload, timeout=4.0).is_success`;

/* ---------- TRIAGE POLICIES ---------- */
const policyRuleCode = `# Dual-Gate Policy Rules Example
{
  "default_mode": "semi_autonomous",
  "rules": [
    {
      "name": "auto-publish-critical-payments",
      "condition": {
        "environment": ["production"],
        "severity": ["P1-Critical"]
      },
      "action": {
        "gate1": "auto_approve",
        "gate2": "auto_publish",
        "slack_alert": true
      }
    },
    {
      "name": "require-manual-gate1-staging",
      "condition": {
        "environment": ["staging", "dev"]
      },
      "action": {
        "gate1": "require_manual",
        "gate2": "require_manual",
        "slack_alert": false
      }
    }
  ]
}`;

/* ---------- WORKSPACES & FLEET ---------- */
const workspaceFleetCode = `# Multi-tenant workspace auto-provisioning
user_ws = ensure_user_workspace(user_id=current_user["user_id"], email=current_user["email"])
# Returns: WorkspaceRecord(workspace_id="ws_user123", name="Personal Workspace", plan="free")

# Project registration & DSN generation
project = create_project(
    name="payments-service",
    environment="production",
    owner_id=user_ws.owner_id,
    workspace_id=user_ws.workspace_id,
)
# DSN: https://proj_c76fccfd95bd@api.meridian.example.com/proj_c76fccfd95bd`;

/* ---------- TEAM RBAC ---------- */
const teamRbacCode = `# Role hierarchy & permissions
VALID_ROLES = {"owner", "admin", "member", "viewer"}
ROLE_HIERARCHY = {"owner": 4, "admin": 3, "member": 2, "viewer": 1}

# Check permission level
can_approve_gate2 = has_permission(user_role="member", required_role="member")  # True
can_rotate_keys = has_permission(user_role="member", required_role="admin")     # False

# Action audit trail automatically recorded in SQLite audit log
log_team_action(project_id, actor_id, action="rotate_key", details="key rotated")`;

/* ---------- BENCHMARKS ---------- */
const benchmarksCode = `# Local benchmark suite results
# Total Fixtures: 3 | Zero Network IO | Zero LLM Tokens

Average Core Latency:           0.09 ms per incident
Throughput Capacity:            ~10,909 incidents/second
Synchronous PII Scrubbing:      0.011 - 0.022 ms
AST In-App Frame Extraction:    0.041 - 0.103 ms
Constant-Time SHA-256 Dedupe:   Instant (< 0.01 ms)`;

/* ---------- API REFERENCE ---------- */
const apiReferenceCode = `# 1. Ingest telemetry crash (Server A Edge Gateway)
POST /api/v1/telemetry/ingest
Header: X-Meridian-Token: pk_live_your_key
Response: 202 Accepted {"id": "evt_9042", "status": "accepted"}

# 2. Gate 1 Review (Staged Raw -> AI & Blame Analysis)
POST /api/v1/runs/{run_id}/gate1/approve
Response: 200 OK {"status": "analyzed", "state": "staged_draft"}

# 3. Gate 2 Human Sign-off (Staged Draft -> Publish GitHub Issue)
POST /api/v1/runs/{run_id}/gate2/approve
Response: 200 OK {"status": "published", "issue_url": "https://github.com/org/repo/issues/42"}`;

/* ------------------------------------------------------------------ */
/* Page registry                                                        */
/* ------------------------------------------------------------------ */

const PAGES: Record<string, DocPage> = {
  quickstart: {
    title: 'Quickstart',
    lead: 'Sign in, create a project, point your Sentry-compatible SDK at your Meridian DSN, and watch the dual-gate triage pipeline receive your first telemetry event — all in under 5 minutes.',
    render: () => (
      <div className="space-y-10">

        {/* ── Video Walkthrough ── */}
        <div className="space-y-3">
          <H2>Simulation Video · Watch Meridian in Action</H2>
          <Para>
            Watch a live simulation of the full dual-gate triage pipeline from production crash capture to GitHub issue publication.
          </Para>
          <div className="rounded-2xl border border-border-subtle bg-black overflow-hidden shadow-xl aspect-video relative max-w-3xl">
            <video
              controls
              playsInline
              preload="metadata"
              className="w-full h-full object-contain"
              src="https://res.cloudinary.com/hq2sjc4o/video/upload/v1792526074/video_1.mp4"
            >
              Your browser does not support the video tag.
            </video>
          </div>
        </div>

        {/* ── Step 1 ── */}
        <div className="space-y-3">
          <H2>Step 1 · Sign in &amp; workspace creation</H2>
          <Ul>
            <Li>
              Navigate to{' '}
              <a
                href="https://app.meridian.example.com"
                className="text-accent hover:underline font-mono text-[0.85em]"
                target="_blank"
                rel="noopener noreferrer"
              >
                app.meridian.example.com
              </a>
            </Li>
            <Li>Sign in via Supabase Authentication (email magic link or team credentials).</Li>
            <Li>Your default workspace initialises automatically.</Li>
          </Ul>
        </div>

        {/* ── Step 2 ── */}
        <div className="space-y-3">
          <H2>Step 2 · Create a project &amp; obtain DSN</H2>
          <Ul>
            <Li>
              Go to <strong>Fleet &amp; Projects</strong> (
              <code className="font-mono text-accent text-[0.8em]">/app/projects</code>) and click{' '}
              <strong>+ Add Project</strong>.
            </Li>
            <Li>Fill in project name, platform, and environment, then click <strong>Create Project</strong>.</Li>
            <Li>Copy your generated <strong>Meridian DSN</strong>:</Li>
          </Ul>
          <CodeBlock
            code={`https://proj_c76fccfd95bd@api.meridian.example.com/proj_c76fccfd95bd`}
            language="text"
            filename="Your project DSN"
          />
          <Callout kind="info">
            The DSN points to <strong>Server A (Edge Gateway)</strong> at{' '}
            <code className="font-mono text-[0.8em]">api.meridian.example.com</code>. All telemetry
            ingestion goes through the 8-layer security perimeter before reaching the Core API.
          </Callout>
        </div>

        {/* ── Step 3 ── */}
        <div className="space-y-3">
          <H2>Step 3 · Connect your GitHub repository</H2>
          <Ul>
            <Li>
              Navigate to <strong>Connections</strong> (
              <code className="font-mono text-accent text-[0.8em]">/app/connections</code>).
            </Li>
            <Li>
              <strong>Option A (Recommended):</strong> Click <strong>Install GitHub App</strong>{' '}
              (<code className="font-mono text-[0.8em]">meridian-app</code>), authorise access, and
              select your repository.
            </Li>
            <Li>
              <strong>Option B:</strong> Paste a GitHub Fine-Grained PAT with{' '}
              <code className="font-mono text-[0.8em]">Contents: Read</code> and{' '}
              <code className="font-mono text-[0.8em]">Issues: Read/Write</code> scope.
            </Li>
            <Li>
              Link the project to <code className="font-mono text-[0.8em]">my-org/checkout-service</code>{' '}
              on branch <code className="font-mono text-[0.8em]">main</code>.
            </Li>
          </Ul>
        </div>

        {/* ── Step 4 ── */}
        <div className="space-y-3">
          <H2>Step 4 · Instrument your backend service</H2>
          <Para>
            Meridian is <strong>100% wire-compatible with standard Sentry SDKs</strong>. No custom
            binary agent needed — just point your SDK at your Meridian DSN.
          </Para>

          <h3 className="text-dense font-semibold text-primary pt-2">Python (FastAPI / Flask / Django)</h3>
          <CodeBlock code={quickstartPythonCode} language="python" filename="instrument.py" />

          <h3 className="text-dense font-semibold text-primary pt-2">Node.js / Express / Next.js</h3>
          <CodeBlock code={quickstartNodeCode} language="javascript" filename="instrument.js" />

          <h3 className="text-dense font-semibold text-primary pt-2">Go (Gin / Standard HTTP)</h3>
          <CodeBlock code={quickstartGoCode} language="go" filename="main.go" />

          <h3 className="text-dense font-semibold text-primary pt-2">Next.js / TypeScript</h3>
          <CodeBlock code={quickstartNextCode} language="typescript" filename="sentry.client.config.ts" />
        </div>

        {/* ── Step 5 ── */}
        <div className="space-y-3">
          <H2>Step 5 · Fire a test telemetry event</H2>
          <Para>
            Execute a quick cURL envelope test to verify end-to-end ingestion without needing an
            instrumented service.
          </Para>
          <CodeBlock code={testEnvelopeCurlCode} language="bash" filename="terminal" />
          <Callout kind="success">
            Within <strong>500ms</strong> the incident will appear on your Fleet Operations Dashboard at{' '}
            <code className="font-mono text-[0.8em]">/app/runs</code>!
          </Callout>
        </div>

        {/* ── Local offline replay ── */}
        <div className="space-y-3">
          <H2>Local offline replay (no network required)</H2>
          <Para>
            Run the bundled fixture replay CLI against the included payment-service fixture.
            The <code className="font-mono text-accent text-[0.8em]">--dry-run</code> flag disables all
            outbound network calls, LLM queries, and GitHub publication.
          </Para>
          <CodeBlock code={cloneCode} language="bash" filename="terminal — clone & install" />
          <CodeBlock code={replayCode} language="bash" filename="terminal — replay" />
          <CodeBlock code={replayOutputCode} language="bash" filename="expected output" />
        </div>

        <Callout kind="success">
          <strong>Read-only guarantee:</strong> Meridian never pushes commits, modifies branches, or
          triggers deployments. It only reads git history and drafts issues for human review.
        </Callout>

        {/* ── Dashboard reference ── */}
        <div className="space-y-4">
          <H2>Dashboard reference</H2>

          <div className="space-y-2">
            <h3 className="text-dense font-semibold text-primary">
              Fleet Operations &amp; Dual-Gate Triage Center
            </h3>
            <p className="text-caption text-text-muted">
              Route: <code className="font-mono text-accent text-[0.8em]">/app/overview</code> &amp;{' '}
              <code className="font-mono text-accent text-[0.8em]">/app/runs</code>
            </p>
            <CodeBlock
              code={`INGESTED TELEMETRY  |  GATE 1 STAGING INBOX  |  GATE 2 AI APPROVAL  |  AUTO-PUBLISHED PRs
  1,429 Envelopes  |    3 Awaiting Triage   |  2 Ready to Publish  |   48 GitHub Issues
  +14% this hour   |  Requires Human Check  |  High Confidence 94% |  Mean TTR: 4.2 mins

SEVERITY  INCIDENT TYPE       SOURCE SERVICE     FAILING FRAME             SEEN  STAGE     ACTIONS
[ CRIT ]  PaymentGatewayError checkout-service   services/stripe.py:182    14x   GATE 1    [Approve] [Dismiss]
[ HIGH ]  KeyError: 'user_id' auth-api           controllers/session.py:88  1x   GATE 2    [Review]  [Reject]
[ MED  ]  DatabaseDeadlock    order-worker       db/transactions.py:314     3x   PUBLISHED [View #42]`}
              language="text"
              filename="Fleet Operations Dashboard"
            />
          </div>

          <div className="space-y-2">
            <h3 className="text-dense font-semibold text-primary">
              AI Root Cause Analysis &amp; Deep Diagnostic Studio
            </h3>
            <p className="text-caption text-text-muted">
              Route: <code className="font-mono text-accent text-[0.8em]">/app/runs/{'{run_id}'}</code>
            </p>
            <Para>
              Each incident run shows: the failing frame, git blame attribution (commit SHA + author +
              timestamp), the bounded LLM root-cause synthesis, and a proposed fix diff — all awaiting
              your Gate 2 approval before touching GitHub.
            </Para>
          </div>
        </div>

        {/* ── FAQ ── */}
        <div className="space-y-4">
          <H2>Troubleshooting</H2>
          {[
            {
              q: 'Why did I receive "Security perimeter violation: Malformed character encoding"?',
              a: 'Standard Python/Node SDKs send GZIP-compressed envelopes by default. The Hybrid Telemetry Ingestion Engine (v2.1.0+) automatically identifies GZIP (\\x1f\\x8b) and Deflate streams and decompresses them on the fly. Upgrade to the latest Edge Gateway.',
            },
            {
              q: 'Why did I get "Invalid JSON syntax: Extra data"?',
              a: 'Modern Sentry SDKs send newline-delimited multi-JSON envelopes (header + item header + payload). The 4-Tier Hybrid Parser in Server A handles these gracefully and extracts both crash exceptions and session heartbeats.',
            },
            {
              q: 'I am a collaborator — can I connect my repository?',
              a: 'Via GitHub App: you must be an org admin or repo owner to install it. Via Personal Access Token: generate a Fine-Grained PAT with Contents: Read and Issues: Read/Write, then paste it under Connections → PAT Mode.',
            },
            {
              q: 'Are secrets or environment variables exposed to the AI?',
              a: 'No. All payloads pass through the synchronous DLP & PII scrubbing layer (Layer 7 of the Edge Perimeter) before entering the reasoning engine. Bearer tokens, passwords, cookies, and auth headers are masked with [REDACTED].',
            },
          ].map((faq, i) => (
            <div
              key={i}
              className="p-4 rounded-md bg-surface border border-border-subtle space-y-2"
            >
              <div className="flex gap-2 items-start">
                <HelpCircle className="w-4 h-4 text-accent shrink-0 mt-0.5" aria-hidden />
                <p className="text-dense font-semibold text-primary">{faq.q}</p>
              </div>
              <p className="text-dense text-text-secondary leading-relaxed pl-6">{faq.a}</p>
            </div>
          ))}
        </div>

        {/* ── Next steps ── */}
        <div className="space-y-3">
          <H2>Next steps</H2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                href: '/docs/how-it-works',
                title: 'How it works',
                desc: 'Understand the 7-stage deterministic pipeline',
              },
              {
                href: '/docs/connect-sentry',
                title: 'Telemetry Webhooks &amp; DSN',
                desc: 'Native webhook ingestion &amp; project DSN setup',
              },
              {
                href: '/docs/github-token',
                title: 'GitHub App &amp; PAT',
                desc: 'Fine-grained access scopes &amp; blame configuration',
              },
              {
                href: '/docs/triage-policies',
                title: 'Dual-Gate Policies',
                desc: 'Autonomy modes, policy rules &amp; Gate 1 / Gate 2',
              },
            ].map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className="p-4 rounded-md bg-surface border border-border-subtle hover:border-border-strong transition-colors group space-y-1"
              >
                <div className="text-dense font-semibold text-primary group-hover:text-accent transition-colors flex items-center gap-1">
                  <span dangerouslySetInnerHTML={{ __html: card.title }} />
                  <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-fast" />
                </div>
                <p
                  className="text-caption text-text-muted"
                  dangerouslySetInnerHTML={{ __html: card.desc }}
                />
              </Link>
            ))}
          </div>
        </div>
      </div>
    ),
  },


  'how-it-works': {
    title: 'How it works',
    lead: 'A deterministic seven-stage pipeline turns incoming telemetry webhooks and DSN crash events into a human-ready GitHub issue draft — with the AI scoped to explanation only.',
    render: () => (
      <div className="space-y-8">
        <Callout kind="info">
          <strong>Core rule:</strong> Deterministic code gathers facts. The LLM
          only explains those facts. It never selects suspect commits, assignees,
          or severities — those come from Git and fixed arithmetic rules.
        </Callout>

        <div className="space-y-3">
          <H2>Pipeline stages</H2>

          {[
            {
              icon: <Radio className="w-4 h-4" />,
              title: '1 · Ingest &amp; verify',
              body: 'The crash event arrives at Meridian’s Edge Gateway webhook (/api/v1/telemetry/ingest or /api/{project_id}/envelope/). Project DSN authentication, 8-layer perimeter inspection, and rate limiting run synchronously. Invalid or malformed payloads are rejected immediately.',
            },
            {
              icon: <Terminal className="w-4 h-4" />,
              title: '2 · Parse in-app frame',
              body: 'The stack trace is parsed to identify the outermost in-app frame — stripping container path prefixes (e.g. /app/, /workspace/) and filtering out third-party library frames. The result is a single (file, line, function) tuple.',
            },
            {
              icon: <ShieldCheck className="w-4 h-4" />,
              title: '3 · Fingerprint &amp; deduplicate',
              body: 'A deterministic SHA-256 fingerprint is computed from the exception type, normalised file path, and line number. If the fingerprint already exists in the run store, the event is suppressed as a duplicate without further processing.',
            },
            {
              icon: <GitBranch className="w-4 h-4" />,
              title: '4 · Blame at release SHA',
              body: 'A GitHub GraphQL blame query is issued against the deployed release commit SHA. This identifies the last author and commit to touch the failing line. The suspect commit diff is then fetched via REST API and truncated to a safe context budget (≤ 6 KB).',
            },
            {
              icon: <ShieldCheck className="w-4 h-4" />,
              title: '5 · Redact secrets',
              body: 'The diff text passes through a regex-based secret scanner that strips bearer tokens, AWS access keys, Stripe secrets, database connection strings, and common password patterns before the prompt is assembled.',
            },
            {
              icon: <Sliders className="w-4 h-4" />,
              title: '6 · Bounded AI explanation',
              body: 'The LLM receives: the normalised stack frame, the suspect diff, and a strict system prompt forbidding it from identifying suspect authors, naming commit hashes, assigning severity, or making deployment recommendations. It outputs a domain label, a root-cause hypothesis, and exactly 3 verification steps.',
            },
            {
              icon: <CheckCircle2 className="w-4 h-4" />,
              title: '7 · Human approval gate',
              body: 'The assembled draft (blame metadata + AI explanation + severity) is stored with status pending_approval. A Slack notification is dispatched. The dashboard shows the draft for engineer review. Only after explicit human approval does the GitHub issue get published.',
            },
          ].map((stage, i) => (
            <div
              key={i}
              className="flex gap-4 p-5 rounded-lg bg-surface border border-border-subtle"
            >
              <div className="w-8 h-8 rounded-sm bg-accent-subtle text-accent flex items-center justify-center shrink-0 mt-0.5">
                {stage.icon}
              </div>
              <div className="space-y-1 min-w-0">
                <h3
                  className="text-dense font-semibold text-primary"
                  dangerouslySetInnerHTML={{ __html: stage.title }}
                />
                <p className="text-dense text-text-secondary leading-relaxed">
                  {stage.body}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <H2>Deterministic Pipeline Flow</H2>
          <Para>
            The incident triage pipeline executes deterministically step-by-step. The pseudocode below illustrates the verification and blame flow.
          </Para>
          <CodeBlock
            code={pipelineCode}
            language="python"
            filename="Pipeline Orchestration Logic"
          />
        </div>

        <div className="space-y-3">
          <H2>What the AI cannot do</H2>
          <Ul>
            <Li>Select or name a suspect commit hash</Li>
            <Li>Assign an issue to a specific engineer</Li>
            <Li>Determine incident severity (that uses deterministic rules)</Li>
            <Li>Access file system, git push, or deploy infrastructure</Li>
            <Li>Receive raw credentials or un-redacted environment values</Li>
          </Ul>
        </div>
      </div>
    ),
  },

  'connect-sentry': {
    title: 'Telemetry Ingestion Webhooks & DSN',
    lead: 'Route production crash telemetry directly to Meridian using dedicated project webhooks, drop-in SDK DSNs, or direct HTTP POST requests — no third-party Sentry SaaS account required.',
    render: () => (
      <div className="space-y-8">
        <Callout kind="info">
          <strong>Own telemetry architecture:</strong> Meridian operates its own standalone
          ingestion perimeter (Server A Edge Gateway). You do not need a commercial Sentry SaaS
          subscription. Each project generates its own native webhook URL and DSN.
        </Callout>

        <div className="space-y-3">
          <H2>Method 1 (Recommended) · Direct Native Telemetry Webhook</H2>
          <Para>
            Every microservice project can post crash exceptions directly to Meridian’s Edge Gateway.
            The gateway inspects payloads for malicious vectors, sanitizes PII synchronously, and returns a fast HTTP 202 response.
          </Para>
          <Ul>
            <Li>
              <strong>Endpoint:</strong>{' '}
              <code className="font-mono text-accent text-[0.8em]">
                POST /api/v1/telemetry/ingest
              </code>{' '}
              or{' '}
              <code className="font-mono text-accent text-[0.8em]">
                POST /api/{'{project_id}'}/store/
              </code>
            </Li>
            <Li>
              <strong>Authentication:</strong> Pass your project key in the{' '}
              <code className="font-mono text-accent text-[0.8em]">X-Meridian-Token</code>{' '}
              or <code className="font-mono text-accent text-[0.8em]">Authorization: Bearer &lt;key&gt;</code> header.
            </Li>
            <Li>
              <strong>Guards:</strong> Enforces 2.5s read timeout (Slowloris protection), 50KB payload ceiling, and per-IP/project rate limiting.
            </Li>
          </Ul>
          <CodeBlock
            code={nativeWebhookCurlCode}
            language="bash"
            filename="Terminal — Native Telemetry Webhook"
          />
        </div>

        <div className="space-y-3">
          <H2>Method 2 · Drop-in Project DSN (Sentry SDK Compatible)</H2>
          <Para>
            If your application already uses standard monitoring SDKs (<code className="font-mono text-[0.85em]">sentry_sdk</code> in Python,{' '}
            <code className="font-mono text-[0.85em]">@sentry/nextjs</code> in TypeScript, or Go), you can point them directly to your Meridian project DSN.
          </Para>
          <Para>
            Find your project DSN in the dashboard at <strong>Projects → Service Hub</strong>:
          </Para>
          <div className="p-3 rounded bg-surface border border-border-subtle font-mono text-xs text-text-primary break-all">
            https://proj_c76fccfd95bd@api.meridian.example.com/proj_c76fccfd95bd
          </div>
          <CodeBlock
            code={sdkSnippetCode}
            language="python"
            filename="application.py — SDK Initialization"
          />
        </div>

        <Callout kind="info">
          <strong>Payload extraction:</strong> Whether delivered via native webhook or SDK envelope,
          Meridian extracts the failing in-app frame, strips container path prefixes (e.g. <code className="font-mono text-[0.85em]">/app/</code>),
          and executes deterministic SHA-256 fingerprint deduplication.
        </Callout>
      </div>
    ),
  },

  'github-token': {
    title: 'GitHub Authentication & Scopes',
    lead: 'Connect repositories via 1-click GitHub App with automatic installation token rotation, or configure a fine-grained Personal Access Token.',
    render: () => (
      <div className="space-y-8">
        <Callout kind="info">
          <strong>Principle of least privilege:</strong> Meridian operates
          with read-only repository access and minimal issue creation
          permissions. It never requires write access to code, actions,
          secrets, or deployments.
        </Callout>

        <div className="space-y-3">
          <H2>Option A (Recommended) · GitHub App 1-Click Integration</H2>
          <Para>
            Meridian includes built-in GitHub App authentication.
            Instead of managing individual user PATs that expire, a GitHub App mints short-lived, ephemeral installation access tokens on-demand signed via RS256 JWT.
          </Para>
          <Para>
            Configure <code className="font-mono text-accent text-[0.8em]">GITHUB_APP_ID</code> and{' '}
            <code className="font-mono text-accent text-[0.8em]">GITHUB_APP_PRIVATE_KEY</code> in your environment.
            Once installed on your organization, Meridian automatically discovers repositories and assigns scoped permissions without manual credential handling.
          </Para>
        </div>

        <div className="space-y-3">
          <H2>Option B · Fine-grained Personal Access Token (PAT)</H2>
          <Para>
            If you prefer not to register a GitHub App, you can configure a standard fine-grained PAT.
            In GitHub, go to{' '}
            <strong>
              Settings → Developer settings → Personal access tokens →
              Fine-grained tokens
            </strong>{' '}
            and click <em>Generate new token</em>.
          </Para>
          <Para>
            Set the resource owner to the organisation or user that owns the
            target repository, then configure the permissions below.
          </Para>
        </div>

        <div className="space-y-3">
          <H2>Required permissions</H2>
          <CodeBlock
            code={tokenScopesCode}
            language="bash"
            filename="GitHub fine-grained PAT — required scopes"
          />
        </div>

        <div className="space-y-3">
          <H2>Set the token in your environment</H2>
          <CodeBlock
            code={`GITHUB_TOKEN=github_pat_11AB…
GITHUB_REPO=your-org/your-repo`}
            language="bash"
            filename=".env"
          />
        </div>

        <div className="space-y-3">
          <H2>What Meridian does with the token</H2>
          <Ul>
            <Li>
              Issues a <strong>GitHub GraphQL blame query</strong> pinned to the
              deployed release commit SHA to find the line author
            </Li>
            <Li>
              Fetches the{' '}
              <strong>suspect commit diff via REST API</strong> (
              <code className="font-mono text-accent text-[0.8em]">
                GET /repos/:owner/:repo/commits/:sha
              </code>
              ), truncated to ≤ 6 KB
            </Li>
            <Li>
              Creates a <strong>GitHub issue in draft state</strong> only after
              explicit human approval in the dashboard
            </Li>
          </Ul>
        </div>

        <div className="space-y-3">
          <H2>Classic PAT (legacy fallback)</H2>
          <Para>
            If your organisation does not yet support fine-grained PATs, a
            classic PAT with the{' '}
            <code className="font-mono text-accent text-[0.8em]">repo</code>{' '}
            scope works but grants broader read/write access. Prefer
            fine-grained tokens for production.
          </Para>
        </div>

        <Callout kind="warning">
          Never commit your PAT to the repository. Store it as an environment
          variable or in your secrets manager.
        </Callout>
      </div>
    ),
  },

  configuration: {
    title: 'Configuration',
    lead: 'All runtime configuration is supplied via environment variables. Triage policies are JSON files that control per-service approval gates and severity routing.',
    render: () => (
      <div className="space-y-8">
        <div className="space-y-3">
          <H2>Environment variables</H2>
          <Para>
            Copy the template below and fill in your values. The variables
            marked with a{' '}
            <span className="text-accent font-mono text-[0.8em]">*</span> are
            required for live ingestion. The replay CLI works without any of
            them.
          </Para>
          <CodeBlock
            code={envTemplate}
            language="bash"
            filename=".env (template — never commit real values)"
          />
        </div>

        <Callout kind="warning">
          Never commit your{' '}
          <code className="font-mono text-[0.85em]">.env</code> file. The{' '}
          <code className="font-mono text-[0.85em]">.gitignore</code> in the
          repository already excludes it.
        </Callout>

        <div className="space-y-3">
          <H2>Severity thresholds</H2>
          <Para>
            Severity (P1 / P2 / P3) is computed by fixed arithmetic from the
            affected user count and raw event count in the Sentry payload. The
            LLM plays no part in severity determination.
          </Para>

          <div className="overflow-x-auto rounded-md border border-border-subtle">
            <table className="w-full text-dense">
              <thead>
                <tr className="border-b border-border-subtle bg-surface">
                  <th className="text-left px-4 py-2.5 font-semibold text-primary">
                    Severity
                  </th>
                  <th className="text-left px-4 py-2.5 font-semibold text-primary">
                    Affected users
                  </th>
                  <th className="text-left px-4 py-2.5 font-semibold text-primary">
                    Event count
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {[
                  ['P1', '≥ 50 (default)', '≥ 500 (default)'],
                  ['P2', '≥ 10 (default)', '≥ 100 (default)'],
                  ['P3', 'below P2 thresholds', 'below P2 thresholds'],
                ].map(([sev, users, events]) => (
                  <tr key={sev} className="hover:bg-hover/40 transition-colors">
                    <td className="px-4 py-2.5 font-mono font-semibold text-accent">
                      {sev}
                    </td>
                    <td className="px-4 py-2.5 text-text-secondary">{users}</td>
                    <td className="px-4 py-2.5 text-text-secondary">{events}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Para>
            Override thresholds via{' '}
            <code className="font-mono text-accent text-[0.8em]">
              SEVERITY_P1_USERS
            </code>
            ,{' '}
            <code className="font-mono text-accent text-[0.8em]">
              SEVERITY_P1_EVENTS
            </code>
            , etc. in your environment.
          </Para>
        </div>

        <div className="space-y-3">
          <H2>Triage policies</H2>
          <Para>
            Policy JSON files in{' '}
            <code className="font-mono text-accent text-[0.8em]">
              policies/
            </code>{' '}
            let you configure per-service approval gates and Slack routing.
          </Para>
          <CodeBlock
            code={policyCode}
            language="json"
            filename="policies/checkout-service.json"
          />
        </div>

        <div className="space-y-3">
          <H2>LLM providers</H2>
          <Para>
            Set{' '}
            <code className="font-mono text-accent text-[0.8em]">
              LLM_PROVIDER
            </code>{' '}
            to one of:{' '}
            <code className="font-mono text-accent text-[0.8em]">openai</code>,{' '}
            <code className="font-mono text-accent text-[0.8em]">
              anthropic
            </code>
            ,{' '}
            <code className="font-mono text-accent text-[0.8em]">google</code>,
            or{' '}
            <code className="font-mono text-accent text-[0.8em]">groq</code>.
            Token costs vary by provider; use the{' '}
            <Link
              href="/pricing"
              className="text-accent hover:underline underline-offset-2"
            >
              cost estimator on the Pricing page
            </Link>{' '}
            to project monthly spend.
          </Para>
        </div>
      </div>
    ),
  },

  architecture: {
    title: 'Architecture & Security Zones',
    lead: 'Meridian separates telemetry ingestion from core orchestration across two isolated security zones, enforcing an 8-layer edge perimeter before any database or LLM invocation.',
    render: () => (
      <div className="space-y-8">
        <Callout kind="info">
          <strong>Two-Zone Topology:</strong> The Edge Ingestion Gateway operates as a public-facing, stateless edge perimeter. The Core Triage Platform operates on the private internal network housing workspace storage, git blame correlation, and bounded LLM synthesis.
        </Callout>

        <div className="space-y-3">
          <H2>Two-Tier Zone Architecture</H2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="p-4 rounded-lg bg-surface border border-border-subtle space-y-2">
              <div className="flex items-center gap-2 text-accent font-semibold font-mono text-caption uppercase">
                <Server className="w-4 h-4" />
                <span>Zone 2 · Edge Ingestion Gateway</span>
              </div>
              <Para>
                Standalone FastAPI gateway exposing public telemetry endpoints, terminating TLS, mitigating Slowloris/DoS attacks, validating project keys against zero-DB in-memory cache, stripping PII, and returning HTTP 202 in &lt; 25ms.
              </Para>
            </div>

            <div className="p-4 rounded-lg bg-surface border border-border-subtle space-y-2">
              <div className="flex items-center gap-2 text-success font-semibold font-mono text-caption uppercase">
                <Lock className="w-4 h-4" />
                <span>Zone 1 · Core Triage Platform</span>
              </div>
              <Para>
                Internal core orchestration service housing multi-tenant workspace SQLite databases, dual-gated incident state machines, release SHA blame correlations, and bounded LLM synthesis. Only reachable from the Edge Gateway via authenticated internal tokens.
              </Para>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <H2>The 8-Layer Edge Security Perimeter</H2>
          <Para>
            Every telemetry event hitting the Edge Gateway passes through eight sequential defense layers before forward dispatching:
          </Para>
          <div className="space-y-2">
            {[
              { num: '1', title: 'TLS Termination & Secure Headers', desc: 'Enforces HSTS (max-age 1yr), X-Content-Type-Options: nosniff, and DENY frame options.' },
              { num: '2', title: 'Slowloris Stream Cutoff', desc: 'Hard 2.5s read timeout on incoming byte chunks to prevent connection pool exhaustion.' },
              { num: '3', title: 'Hard Body Ceiling (≤ 50 KB)', desc: 'Streaming payloads exceeding 50KB are instantly aborted with HTTP 413 Payload Too Large.' },
              { num: '4', title: 'Anti-Attack Payload Inspection', desc: 'Blocks SQL injection vectors, RCE shell syntax, and enforces maximum JSON nesting depth of 10.' },
              { num: '5', title: 'Project Key & DSN Authenticator', desc: 'Validates pk_live_ credentials against zero-DB in-memory project cache synced every 30 seconds.' },
              { num: '6', title: 'Leaky-Bucket Rate Limiter', desc: 'Applies dual quotas: per-IP burst protection and per-project minute quotas.' },
              { num: '7', title: 'Edge DLP & Secret Scrubbing', desc: 'High-entropy token scanner scrubs bearer tokens, Stripe keys, and AWS credentials in < 0.1ms.' },
              { num: '8', title: 'Fast-ACK & Async Forwarder', desc: 'Returns HTTP 202 Accepted (<25ms) and enqueues async background task to the Core Engine with DLQ fallback.' },
            ].map((layer) => (
              <div key={layer.num} className="p-3.5 rounded-lg bg-surface/50 border border-border-subtle flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-accent-subtle text-accent font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  {layer.num}
                </span>
                <div>
                  <h3 className="text-dense font-semibold text-primary">{layer.title}</h3>
                  <p className="text-caption text-text-secondary leading-snug">{layer.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <CodeBlock
            code={edgePerimeterCode}
            language="python"
            filename="Edge Security Perimeter (FastAPI Ingestion Gateway)"
          />
        </div>

        <div className="space-y-3">
          <H2>Zero-DB Edge Key Synchronization</H2>
          <Para>
            To maintain sub-millisecond edge authentication without querying the SQLite database on each request, the Edge Gateway maintains an in-memory dictionary of all active public keys. When keys are created or rotated on the Core Platform, an instant cache invalidation webhook (<code className="font-mono text-accent text-[0.8em]">POST /internal/v1/cache/keys/invalidate</code>) flushes and updates the Edge Gateway in real time.
          </Para>
        </div>
      </div>
    ),
  },

  'slack-webhooks': {
    title: 'Slack & Outbound Webhooks',
    lead: 'Dispatch real-time incident notification cards to Slack channels or custom outbound webhook endpoints as incidents traverse the dual-gate triage pipeline.',
    render: () => (
      <div className="space-y-8">
        <Callout kind="info">
          <strong>Best-effort, non-blocking alerts:</strong> Outbound webhook dispatches run in asynchronous background tasks. A failed or slow webhook response never delays incident triage or blocks developer dashboard actions.
        </Callout>

        <div className="space-y-3">
          <H2>Global Slack Webhook Configuration</H2>
          <Para>
            Configure your organization-wide Slack webhook URL in your environment. Meridian dispatches rich Block Kit message cards whenever an incident requires Gate 2 review or is published to GitHub:
          </Para>
          <CodeBlock
            code={`SLACK_WEBHOOK_URL=<your-slack-webhook-url>`}
            language="bash"
            filename=".env"
          />
        </div>

        <div className="space-y-3">
          <H2>Per-Project Outbound Webhook Overrides</H2>
          <Para>
            In microservice fleets, different teams own different services. In the dashboard at <strong>Projects → Service Settings</strong>, you can configure dedicated outbound overrides per microservice:
          </Para>
          <Ul>
            <Li>
              <strong>Slack Channel Override:</strong> Route payment incidents to <code className="font-mono text-accent text-[0.8em]">#eng-payments</code> and auth crashes to <code className="font-mono text-accent text-[0.8em]">#team-auth</code>.
            </Li>
            <Li>
              <strong>Custom Webhook URL:</strong> Forward triaged incident JSON payloads directly to an internal microservice, custom Discord bot, or incident queue via <code className="font-mono text-accent text-[0.8em]">webhook_url</code>.
            </Li>
          </Ul>
          <CodeBlock
            code={slackSnippetCode}
            language="python"
            filename="Slack Notification Card Dispatch"
          />
        </div>

        <div className="space-y-3">
          <H2>Test Your Webhook Connection</H2>
          <Para>
            Verify connectivity directly from the terminal or using the test button in <strong>Dashboard → Settings → Notifications</strong>:
          </Para>
          <CodeBlock
            code={`curl -X POST https://api.meridian.example.com/api/v1/notifications/slack/test \\
  -H "Authorization: Bearer <admin-token>" \\
  -H "Content-Type: application/json" \\
  -d '{"webhook_url": "https://hooks.slack.com/services/..."}'`}
            language="bash"
            filename="Terminal — Test Slack Webhook"
          />
        </div>
      </div>
    ),
  },

  'triage-policies': {
    title: 'Dual-Gate Triage & Policies',
    lead: 'Govern the balance between automated velocity and human oversight with two-stage verification gates and deterministic severity arithmetic.',
    render: () => (
      <div className="space-y-8">
        <Callout kind="info">
          <strong>The Dual-Gate Principle:</strong> Gate 1 controls whether raw telemetry warrants git blame and AI token spend. Gate 2 controls whether the synthesized draft issue is allowed to publish to your public or private GitHub repository.
        </Callout>

        <div className="space-y-3">
          <H2>The Two Operational Gates</H2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="p-4 rounded-lg bg-surface border border-border-subtle space-y-2">
              <span className="font-mono text-xs uppercase font-semibold text-warning block">
                Gate 1 · Incident Staging (staged_raw)
              </span>
              <Para>
                When a new fingerprint arrives, it is staged without consuming AI tokens or executing external Git calls. Operators can manually approve triage, or allow policy rules to auto-advance into forensic analysis.
              </Para>
            </div>

            <div className="p-4 rounded-lg bg-surface border border-border-subtle space-y-2">
              <span className="font-mono text-xs uppercase font-semibold text-accent block">
                Gate 2 · Pre-Publication Sign-off (staged_draft)
              </span>
              <Para>
                After release blame correlation and bounded LLM synthesis produce a structured hypothesis and 3 verification checks, the issue remains in draft. An on-call engineer reviews the diff and approves publication with one click.
              </Para>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <H2>Automation Modes</H2>
          <div className="space-y-2">
            {[
              { name: 'Full Manual (full_manual)', badge: 'Highest Control', desc: 'Both Gate 1 and Gate 2 require manual operator action. Best for staging environments, sensitive codebases, or trial evaluation.' },
              { name: 'Semi-Autonomous (semi_autonomous)', badge: 'Default Recommended', desc: 'Gate 1 auto-approves into blame isolation and LLM explanation. Gate 2 holds for mandatory human review before publishing.' },
              { name: 'Fully Autonomous (fully_autonomous)', badge: 'Velocity', desc: 'High-confidence P1-Critical incidents auto-publish directly to GitHub Issues. Non-P1 or low-confidence runs remain at Gate 2.' },
            ].map((mode) => (
              <div key={mode.name} className="p-4 rounded-lg bg-surface/50 border border-border-subtle flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-dense font-semibold text-primary">{mode.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent-subtle text-accent border border-accent/20 font-mono font-medium">{mode.badge}</span>
                  </div>
                  <p className="text-caption text-text-secondary">{mode.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <H2>Deterministic P1 / P2 / P3 Arithmetic</H2>
          <Para>
            Severity is computed entirely by fixed integer arithmetic. The LLM plays zero part in assigning incident priority:
          </Para>
          <div className="overflow-x-auto rounded-md border border-border-subtle">
            <table className="w-full text-dense">
              <thead>
                <tr className="border-b border-border-subtle bg-surface">
                  <th className="text-left px-4 py-2.5 font-semibold text-primary">Severity</th>
                  <th className="text-left px-4 py-2.5 font-semibold text-primary">Affected Users Threshold</th>
                  <th className="text-left px-4 py-2.5 font-semibold text-primary">Event Count Threshold</th>
                </tr>
              </thead>
              <tbody className="divide-y border-border-subtle">
                <tr className="hover:bg-hover/40 transition-colors">
                  <td className="px-4 py-2.5 font-mono font-bold text-error">P1-Critical</td>
                  <td className="px-4 py-2.5 text-text-secondary">≥ 50 users (configurable)</td>
                  <td className="px-4 py-2.5 text-text-secondary">≥ 500 events (configurable)</td>
                </tr>
                <tr className="hover:bg-hover/40 transition-colors">
                  <td className="px-4 py-2.5 font-mono font-bold text-warning">P2-High</td>
                  <td className="px-4 py-2.5 text-text-secondary">≥ 10 users</td>
                  <td className="px-4 py-2.5 text-text-secondary">≥ 100 events</td>
                </tr>
                <tr className="hover:bg-hover/40 transition-colors">
                  <td className="px-4 py-2.5 font-mono font-bold text-info">P3-Medium</td>
                  <td className="px-4 py-2.5 text-text-secondary">Below P2 thresholds</td>
                  <td className="px-4 py-2.5 text-text-secondary">Below P2 thresholds</td>
                </tr>
              </tbody>
            </table>
          </div>
          <CodeBlock
            code={policyRuleCode}
            language="json"
            filename="policies/payments-production.json — Triage Policy Rule"
          />
        </div>
      </div>
    ),
  },

  'workspaces-fleet': {
    title: 'Multi-Tenant Workspaces & Fleet',
    lead: 'Isolate user projects with automated personal workspace provisioning, separate SQLite databases, and decoupled settings between platform fleets and microservices.',
    render: () => (
      <div className="space-y-8">
        <Callout kind="info">
          <strong>Decoupled Architecture:</strong> Platform Fleet settings govern global rules (severity thresholds, default automation modes), while Microservice Project settings govern service-specific scopes (repository mapping, path prefix stripping, custom Slack channels).
        </Callout>

        <div className="space-y-3">
          <H2>Automatic Workspace Auto-Provisioning</H2>
          <Para>
            When a user authenticates via Supabase Auth or GitHub OAuth, Meridian automatically provisions a private personal workspace bound to their Supabase user ID alongside a default microservice project.
          </Para>
          <Ul>
            <Li>
              <strong>Data Isolation:</strong> User workspaces are isolated at the database query level, preventing accidental cross-tenant incident leakage.
            </Li>
            <Li>
              <strong>In-Memory Metrics Caching:</strong> Workspace operational metrics (active runs, incident counts, gate states) are cached with a 5-minute TTL to ensure fast dashboard load times.
            </Li>
          </Ul>
          <CodeBlock
            code={workspaceFleetCode}
            language="python"
            filename="Workspace & Project Auto-Provisioning"
          />
        </div>

        <div className="space-y-3">
          <H2>Microservice Fleet Hub</H2>
          <Para>
            Navigate to <strong>Projects</strong> in the developer console to view your microservice fleet. Each service card provides:
          </Para>
          <Ul>
            <Li>Live Gate 1 and Gate 2 triage status badges</Li>
            <Li>Dedicated Sentry-compatible DSN snippet with one-click copy</Li>
            <Li>Dynamic key rotation button with immediate edge cache invalidation</Li>
            <Li>Direct link to the service-specific incident stream and blame logs</Li>
          </Ul>
        </div>

        <div className="space-y-3">
          <H2>Telemetry Key Rotation & Invalidation</H2>
          <Para>
            If a public telemetry key is exposed, click <strong>Rotate Key</strong> in the project card or call the API. Server B generates a new <code className="font-mono text-accent text-[0.8em]">pk_live_</code> key and dispatches an instant invalidation payload to Server A Edge Gateway (<code className="font-mono text-accent text-[0.8em]">/internal/v1/cache/keys/invalidate</code>), revoking the compromised key within milliseconds.
          </Para>
        </div>
      </div>
    ),
  },

  'team-rbac': {
    title: 'Team RBAC & Access Control',
    lead: 'Manage team access across four role tiers with Supabase JWT authentication and SQLite action audit logging.',
    render: () => (
      <div className="space-y-8">
        <Callout kind="info">
          <strong>Security by construction:</strong> Every API endpoint on Server B verifies the caller’s role level against the required permission hierarchy before performing sensitive operations.
        </Callout>

        <div className="space-y-3">
          <H2>The 4-Tier Role Hierarchy</H2>
          <div className="space-y-2">
            {[
              { role: 'Owner (Level 4)', desc: 'Full workspace administrative control. Delete projects, manage subscription tier, invite admins, and modify role hierarchy.' },
              { role: 'Admin (Level 3)', desc: 'Register new microservice projects, rotate telemetry keys, update triage policies, and invite team members.' },
              { role: 'Member (Level 2)', desc: 'Review Gate 1 raw events, edit issue draft Markdown, approve Gate 2 publication to GitHub, and trigger replays.' },
              { role: 'Viewer (Level 1)', desc: 'Read-only telemetry access. Inspect runs, view diffs, examine metrics, and audit team action logs.' },
            ].map((r) => (
              <div key={r.role} className="p-3.5 rounded-lg bg-surface/50 border border-border-subtle flex items-start gap-3">
                <Users className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-dense font-mono font-semibold text-primary">{r.role}</h3>
                  <p className="text-caption text-text-secondary leading-snug">{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <CodeBlock
            code={teamRbacCode}
            language="python"
            filename="RBAC & Action Audit Trail"
          />
        </div>

        <div className="space-y-3">
          <H2>Supabase JWT Verification Middleware</H2>
          <Para>
            Server B verifies incoming <code className="font-mono text-accent text-[0.8em]">Authorization: Bearer &lt;token&gt;</code> headers using PyJWT with <code className="font-mono text-accent text-[0.8em]">HS256</code> algorithm verification against your <code className="font-mono text-accent text-[0.8em]">SUPABASE_JWT_SECRET</code>. Invalid, forged, or expired tokens are rejected with HTTP 401 before touching route logic.
          </Para>
        </div>

        <div className="space-y-3">
          <H2>Team Action Audit Trail</H2>
          <Para>
            All critical team operations — including member additions, role promotions, member removals, and key rotations — are recorded in the <code className="font-mono text-accent text-[0.8em]">team_audit_log</code> SQLite table with actor ID, target user ID, timestamp, and metadata details.
          </Para>
        </div>
      </div>
    ),
  },

  'offline-replay': {
    title: 'Offline Replay & Benchmarks',
    lead: 'Evaluate incident triage locally with zero external network or LLM API calls, backed by verified sub-millisecond benchmark measurements.',
    render: () => (
      <div className="space-y-8">
        <Callout kind="info">
          <strong>Zero API spend testing:</strong> The offline replay CLI runs entirely locally using bundled JSON fixtures. You can validate stack parsing, regex secret scrubbing, and deduplication without configuring GitHub or OpenAI API keys.
        </Callout>

        <div className="space-y-3">
          <H2>Running Offline Replay CLI</H2>
          <Para>
            Execute the replay engine directly against any bundled or custom incident payload:
          </Para>
          <CodeBlock
            code={`python -m meridian replay bench/fixtures/payment_index_error.json --dry-run`}
            language="bash"
            filename="Terminal — Offline Replay CLI"
          />
        </div>

        <div className="space-y-3">
          <H2>Bundled Reference Crash Fixtures</H2>
          <div className="space-y-2">
            {[
              { name: 'payment_index_error.json', exc: 'KeyError: stripe_token', sev: 'P1-Critical', desc: 'Simulates unhandled payment contract crash. Evaluates AST stack extraction and secret token scrubbing.' },
              { name: 'cart_attribute_error.json', exc: 'AttributeError: cart_items', sev: 'P2-High', desc: 'Simulates checkout session dictionary mismatch. Evaluates release SHA blame and 3-commit fallback.' },
              { name: 'edge_library_frame_last.json', exc: 'ValueError: invalid_divisor', sev: 'P3-Medium', desc: 'Simulates edge crash where vendor site-packages frames precede application code.' },
            ].map((fix) => (
              <div key={fix.name} className="p-3.5 rounded-lg bg-surface/50 border border-border-subtle space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-accent">{fix.name}</span>
                  <span className="text-[10px] font-mono font-bold uppercase text-primary px-1.5 py-0.5 rounded bg-surface border border-border-subtle">{fix.sev}</span>
                </div>
                <div className="text-dense text-text-primary font-mono">{fix.exc}</div>
                <p className="text-caption text-text-secondary">{fix.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <H2>Measured Performance Benchmarks</H2>
          <Para>
            Direct measurements recorded across reference fixtures:
          </Para>
          <CodeBlock
            code={benchmarksCode}
            language="bash"
            filename="Benchmark Latency Summary"
          />
        </div>
      </div>
    ),
  },

  'api-reference': {
    title: 'API Reference',
    lead: 'Complete REST and webhook endpoint specifications for Server A Edge Gateway and Server B Core Platform.',
    render: () => (
      <div className="space-y-8">
        <div className="space-y-3">
          <H2>Server A · Edge Gateway Ingestion Endpoints (Port 8001)</H2>
          <div className="space-y-3">
            <div className="p-4 rounded-lg bg-surface border border-border-subtle space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-2 py-0.5 rounded bg-accent text-canvas font-bold">POST</span>
                <span className="font-semibold text-primary">/api/v1/telemetry/ingest</span>
              </div>
              <Para>
                Direct native telemetry crash ingestion. Accepts standard JSON error objects with stack trace frames and metadata. Returns HTTP 202 in &lt; 25ms.
              </Para>
            </div>

            <div className="p-4 rounded-lg bg-surface border border-border-subtle space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-2 py-0.5 rounded bg-accent text-canvas font-bold">POST</span>
                <span className="font-semibold text-primary">/api/{'{project_id}'}/envelope/</span>
              </div>
              <Para>
                Drop-in Sentry SDK envelope endpoint. Parses newline-delimited envelope items and forwards sanitized crashes to Server B.
              </Para>
            </div>

            <div className="p-4 rounded-lg bg-surface border border-border-subtle space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-2 py-0.5 rounded bg-success-subtle text-success border border-success/30 font-bold">GET</span>
                <span className="font-semibold text-primary">/healthz &amp; /metrics</span>
              </div>
              <Para>
                Liveness probes and operational guard telemetry (active rate limiters, body ceiling counters).
              </Para>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <H2>Server B · Core Triage &amp; Management Endpoints (Port 8000)</H2>
          <div className="space-y-3">
            <div className="p-4 rounded-lg bg-surface border border-border-subtle space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-2 py-0.5 rounded bg-accent text-canvas font-bold">POST</span>
                <span className="font-semibold text-primary">/internal/v1/incidents/ingress</span>
              </div>
              <Para>
                Internal transport from Server A Edge Gateway. Requires <code className="font-mono text-accent text-[0.8em]">INTERNAL_GATEWAY_SECRET</code> bearer token.
              </Para>
            </div>

            <div className="p-4 rounded-lg bg-surface border border-border-subtle space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-2 py-0.5 rounded bg-accent text-canvas font-bold">POST</span>
                <span className="font-semibold text-primary">/api/v1/runs/{'{run_id}'}/gate1/approve</span>
              </div>
              <Para>
                Advances an incident from Gate 1 (<code className="font-mono text-accent text-[0.8em]">staged_raw</code>) into forensic blame and AI explanation.
              </Para>
            </div>

            <div className="p-4 rounded-lg bg-surface border border-border-subtle space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-2 py-0.5 rounded bg-accent text-canvas font-bold">POST</span>
                <span className="font-semibold text-primary">/api/v1/runs/{'{run_id}'}/gate2/approve</span>
              </div>
              <Para>
                Approves Gate 2 draft sign-off and immediately publishes the structured issue to GitHub with suspect diff and blame tags.
              </Para>
            </div>
          </div>
          <CodeBlock
            code={apiReferenceCode}
            language="bash"
            filename="HTTP API Request Examples"
          />
        </div>
      </div>
    ),
  },
};

/* ------------------------------------------------------------------ */
/* generateStaticParams                                                 */
/* ------------------------------------------------------------------ */

export function generateStaticParams() {
  return ALL_DOC_SLUGS.map((slug) => ({ slug }));
}

/* ------------------------------------------------------------------ */
/* generateMetadata                                                     */
/* ------------------------------------------------------------------ */

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}) {
  const page = PAGES[params.slug];
  if (!page) return {};
  return {
    title: `${page.title} — Meridian Docs`,
    description: page.lead,
  };
}

/* ------------------------------------------------------------------ */
/* Page component                                                       */
/* ------------------------------------------------------------------ */

export default function DocsSlugPage({
  params,
}: {
  params: { slug: string };
}) {
  const page = PAGES[params.slug];
  if (!page) notFound();

  const { prev, next } = getPrevNext(params.slug);

  return (
    <article className="space-y-8">
      {/* Page header */}
      <div className="space-y-3 pb-6 border-b border-border-subtle">
        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-accent-subtle text-accent text-caption font-mono font-medium">
          <Terminal className="w-3.5 h-3.5" aria-hidden />
          <span>docs/{params.slug}</span>
        </div>
        <h1 className="text-title-1 font-semibold text-primary tracking-tight">
          {page.title}
        </h1>
        <p className="text-subhead text-text-secondary leading-relaxed">
          {page.lead}
        </p>
      </div>

      {/* Page body */}
      {page.render()}

      {/* Prev / Next navigation */}
      <nav
        aria-label="Documentation page navigation"
        className="pt-8 border-t border-border-subtle flex items-center justify-between gap-4"
      >
        {prev ? (
          <Link
            href={`/docs/${prev.slug}`}
            className="group flex items-center gap-2 text-dense text-text-secondary hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform duration-fast" />
            <span>{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/docs/${next.slug}`}
            className="group flex items-center gap-2 text-dense text-text-secondary hover:text-primary transition-colors"
          >
            <span>{next.title}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-fast" />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}
