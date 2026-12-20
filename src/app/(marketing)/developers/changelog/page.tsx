import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, GitCommit, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'Changelog — Meridian Developer Platform',
  description: 'Chronological development history and verified milestone releases.',
};

export default function ChangelogPage() {
  const entries = [
    {
      date: '2026-10-17',
      title: 'Dynamic Microservice Repo Resolution & Sentry Envelope Ingestion',
      sha: 'bf8e3d9',
      summary: 'Direct Sentry SDK envelope parsing and dynamic microservice repo scoping.',
      details: [
        'Implemented newline-delimited envelope parsing at /api/{project_id}/envelope/ and /api/{project_id}/store/.',
        'Dynamic per-service repository overrides and automatic GitHub App token caching.',
        'Master-detail Fleet Services dashboard cockpit with Framer Motion spring physics.',
      ],
    },
    {
      date: '2026-10-16',
      title: 'Multi-Tenant Workspace Isolation & Decoupled Platform Settings',
      sha: 'b9e81f2',
      summary: 'Per-user SQLite database separation and two-level configuration architecture.',
      details: [
        'Automatic personal workspace auto-provisioning with 5-minute metrics caching (workspaces.py).',
        'Decoupled Platform Fleet settings (severity rules, automation policy) from Microservice settings (repo scoping, Slack alerts).',
        'Dual-gated automation policy engine supporting full-manual, semi-autonomous, and fully-autonomous modes.',
      ],
    },
    {
      date: '2026-10-16',
      title: 'GitHub App 1-Click Integration & Token Rotation',
      sha: '69e70ba',
      summary: 'GitHub App authentication eliminating manual Personal Access Tokens.',
      details: [
        'Added GitHubAppService with RS256 JWT signing and automatic ephemeral installation token minting.',
        'Dynamic repository connection and release blame correlation across fleet microservices.',
        'Supports PEM strings, base64 env vars, file path discovery, and Render /etc/secrets/ mounts.',
      ],
    },
    {
      date: '2026-10-15',
      title: 'Supabase Authentication & 4-Tier Team RBAC System',
      sha: 'b69f2c8',
      summary: 'FastAPI JWT verification middleware and role-based access control.',
      details: [
        'Integrated Supabase Auth with HS256 JWT verification middleware in API service.',
        'Built 4-tier Role-Based Access Control (owner, admin, member, viewer) with team action audit logging.',
        'Edge session protection via @supabase/ssr with unified OAuth callback routing.',
      ],
    },
    {
      date: '2026-10-15',
      title: 'Benchmark Suite & Performance Validation',
      sha: '5b6d194',
      summary: 'Measured deterministic pipeline throughput with zero external IO.',
      details: [
        'Evaluated 3 production fixtures with average core latency of 0.09 ms.',
        'Synchronous regex token scrubbing completed in under 0.1ms on 50KB payloads.',
        'Deterministic SHA-256 crash grouping ensures instant deduplication.',
      ],
    },
    {
      date: '2026-10-05',
      title: 'Status Report Snapshot: Core Pipeline & Test Suite',
      sha: '12d2245',
      summary: '188 backend unit tests passing with full pipeline execution.',
      details: [
        'Implemented core schemas, dynamic configuration, traceback parsing, secret redaction, severity rating, and templates.',
        'GraphQL blame module pinned to deployed release commit SHA with 3-commit fallback.',
        'Bounded LLM explanation integration with structured fallback extraction.',
        'Offline dry-run replay engine executing via CLI in under 1.5 seconds.',
      ],
    },
    {
      date: '2026-09-28',
      title: 'Next.js 14 Developer Dashboard Architecture',
      sha: '38a9bc0',
      summary: 'Dashboard interface modeled after modern developer platforms.',
      details: [
        'Deploys-style incident stream with status pills and search.',
        'Deploy detail cockpit: suspect commit metadata, unified diff viewer, logs, and issue draft.',
        'One-click human sign-off workflow before GitHub publication.',
      ],
    },
    {
      date: '2026-09-15',
      title: 'Technical Specification 2.0.0 Ratification',
      sha: '8f01b22',
      summary: 'Formal specification defining bounded AI boundaries and deterministic rules.',
      details: [
        'Established core rule: Code gathers facts, bounded LLM only explains.',
        'Eliminated AI hallucination of commit hashes, authors, and severities.',
        'Specified P1/P2/P3 arithmetic rules based on affected users and event count.',
      ],
    },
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
          Changelog
        </h1>
        <p className="text-subhead text-text-secondary leading-relaxed">
          Chronological milestone entries verified against the repository commit log and documentation. No invented version numbers or vanity release tags.
        </p>
      </div>

      {/* Timeline */}
      <div className="space-y-8 relative before:absolute before:inset-0 before:left-3 before:w-px before:bg-border-subtle">
        {entries.map((entry) => (
          <div key={entry.date + entry.title} className="relative flex items-start gap-6 pl-10">
            <div className="absolute left-1.5 top-1.5 w-3 h-3 rounded-full bg-surface border-2 border-accent" />

            <div className="flex-1 p-6 rounded-lg bg-surface border border-border-subtle space-y-3 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-caption font-semibold text-primary">{entry.date}</span>
                  <span className="text-text-muted">•</span>
                  <h2 className="text-subhead font-semibold text-primary">{entry.title}</h2>
                </div>
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface border border-border-subtle text-[11px] font-mono text-text-muted">
                  <GitCommit className="w-3 h-3 text-accent" />
                  <span>{entry.sha}</span>
                </div>
              </div>

              <p className="text-dense text-text-secondary">{entry.summary}</p>

              <ul className="space-y-1.5 pt-1">
                {entry.details.map((detail, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-dense text-text-muted">
                    <CheckCircle2 className="w-3.5 h-3.5 text-accent mt-0.5 shrink-0" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
