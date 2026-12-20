export type StepStatus = 'built' | 'planned';

export interface InvestigationStep {
  id: string;
  title: string;
  summary: string;
  whyItMatters: string;
  limits?: string;
  docsHref: string;
  status: StepStatus;
}

export const INVESTIGATION_STEPS: Record<string, InvestigationStep> = {
  ingest: {
    id: 'ingest',
    title: 'Edge Telemetry Ingress',
    summary: 'Receives signed error payloads from your application using Sentry-compatible DSNs or native webhooks.',
    whyItMatters: 'Zero code rewrites. Use your existing exception reporting libraries without extra telemetry agents.',
    limits: 'Accepts standard Sentry envelope and exception formats under 50 KB.',
    docsHref: '/docs/connect-sentry',
    status: 'built',
  },
  dedupe: {
    id: 'dedupe',
    title: 'Instant Deduplication',
    summary: 'Computes a cryptographic SHA-256 fingerprint from error type, file path, and line number to silence duplicate noise.',
    whyItMatters: 'Prevents alerts from spamming your team when thousands of users hit the same bug simultaneously.',
    limits: 'Groups strictly on crash signature so unrelated bugs with identical exceptions are triaged independently.',
    docsHref: '/solutions/regression-detection',
    status: 'built',
  },
  redact: {
    id: 'redact',
    title: 'Zero-Leak Secret Redaction',
    summary: 'Synchronously scrubs API tokens, bearer keys, AWS credentials, and passwords in under 0.1ms before analysis.',
    whyItMatters: 'Your production credentials and customer PII are never sent to external AI providers or GitHub issues.',
    limits: 'Built-in regex filters cover standard cloud tokens; proprietary keys can be configured via pattern rules.',
    docsHref: '/docs/how-it-works',
    status: 'built',
  },
  parser: {
    id: 'parser',
    title: 'In-App Frame Isolation',
    summary: 'Strips container and build prefix paths to isolate the exact line of code in your repository where the crash occurred.',
    whyItMatters: 'Ignores thousands of lines of third-party framework and runtime code to focus on your code alone.',
    limits: 'Requires stack traces with in-app frames; unmapped minified frontend bundles require source map setup.',
    docsHref: '/docs/how-it-works',
    status: 'built',
  },
  blame: {
    id: 'blame',
    title: 'Release SHA Blame',
    summary: 'Queries GitHub GraphQL blame pinned directly to the deployed release commit SHA that was running in production.',
    whyItMatters: 'Eliminates false blame caused by unmerged branch drift, pointing directly to the author who last touched the line.',
    limits: 'Identifies the line author, not necessarily the root cause. Refactors and squash merges are flagged with a 3-commit fallback.',
    docsHref: '/docs/github-token',
    status: 'built',
  },
  diff: {
    id: 'diff',
    title: 'Suspect Diff Extraction',
    summary: 'Fetches the suspect commit diff for the failing file via the GitHub REST API, safely bounded within token budgets.',
    whyItMatters: 'Provides instant visual context of what changed in the suspect commit right alongside the stack trace.',
    limits: 'Diffs are capped to approximately 6 KB to ensure fast loading and strict prompt token budgets.',
    docsHref: '/solutions/incident-triage',
    status: 'built',
  },
  llm: {
    id: 'llm',
    title: 'Bounded AI Explanation',
    summary: 'Synthesizes deterministic evidence to produce a domain label, root-cause hypothesis, and exactly 3 verification checks.',
    whyItMatters: 'Gives on-call engineers an actionable 60-second summary without relying on ungrounded AI hallucinations.',
    limits: 'Strict read-only analysis. The model explains facts only and cannot assign blame, pick commits, or modify code.',
    docsHref: '/solutions/incident-triage',
    status: 'built',
  },
  severity: {
    id: 'severity',
    title: 'Deterministic Severity Rules',
    summary: 'Calculates P1, P2, or P3 incident priority using transparent arithmetic based on impacted users and event frequency.',
    whyItMatters: 'Ensures incident priorities are objective and predictable rather than guessed by a non-deterministic AI.',
    limits: 'Evaluates fixed numerical thresholds and does not infer business criticality outside configured rules.',
    docsHref: '/app/settings',
    status: 'built',
  },
  gate2: {
    id: 'gate2',
    title: 'Human Approval Gate',
    summary: 'Requires explicit engineer review and sign-off before any ticket, comment, or notification is published.',
    whyItMatters: 'Guarantees that nothing is published without human oversight, preserving developer trust and ticket hygiene.',
    limits: 'Automated auto-dispatch can be enabled for verified P1 criticals if desired.',
    docsHref: '/app/runs',
    status: 'built',
  },
  publisher: {
    id: 'publisher',
    title: 'GitHub Issue Publisher',
    summary: 'Drafts structured GitHub issues containing evidence, suspect commit diffs, suggested assignees, and verification checklists.',
    whyItMatters: 'Turns raw production errors into complete, ready-to-solve GitHub issues in seconds.',
    limits: 'Requires GitHub App installation or fine-grained personal access token with issue creation permissions.',
    docsHref: '/developers/integrations',
    status: 'built',
  },
  replay: {
    id: 'replay',
    title: 'Offline Replay CLI',
    summary: 'Allows engineers to replay and evaluate triage runs locally against recorded incident fixtures without network access.',
    whyItMatters: 'Enables deterministic evaluation, test automation, and offline debugging directly in CI/CD pipelines.',
    limits: 'Replays use captured JSON error fixtures and do not trigger live external webhooks.',
    docsHref: '/docs/quickstart',
    status: 'built',
  },
  postmortem: {
    id: 'postmortem',
    title: 'Post-Mortem Synthesis',
    summary: 'Automates drafting of incident timelines, suspect commit diffs, and remediation retrospectives.',
    whyItMatters: 'Reduces hours spent manually compiling incident timelines after resolving production outages.',
    limits: 'Currently on product roadmap.',
    docsHref: '/developers/changelog',
    status: 'planned',
  },
  codingAgent: {
    id: 'codingAgent',
    title: 'Coding Agent Handoff',
    summary: 'Directly transmits triage evidence, suspect diffs, and verification checklists to local coding agents.',
    whyItMatters: 'Accelerates hotfix creation by passing structured context straight to your IDE or coding agent.',
    limits: 'Currently on product roadmap.',
    docsHref: '/developers/changelog',
    status: 'planned',
  },
};
