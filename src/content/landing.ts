export interface LandingStep {
  step: string;
  title: string;
  description: string;
  docsHref: string;
}

export interface TrustCard {
  iconName: 'ShieldCheck' | 'UserCheck' | 'EyeOff' | 'Code';
  title: string;
  subtitle: string;
  description: string;
  badge: string;
}

export interface IntegrationPartner {
  name: string;
  category: string;
  status: 'active' | 'soon';
  description: string;
}

export interface AiModelPartner {
  name: string;
  badge: string;
  role: string;
}

export const LANDING_CONTENT = {
  hero: {

    headline: 'Every incident leaves footprints. Meridian follows them.',
    subtext: 'Turns millions of  production error into an evidence-backed GitHub issue, with your approval.',
    ctaPrimary: 'Open dashboard',
    ctaSecondary: 'See how it works',
    reassurance: 'Get from 3 a.m. production alarms to the exact suspect line in seconds.',
  },
  aiEcosystem: {
    label: 'Plug into your choice of bounded AI reasoning models',
    sublabel: 'Deterministic git blame gathers facts. LLMs only hypothesize.',
    models: [
      { name: 'Google Gemini 1.5 Pro', badge: 'Active', role: 'Default Reasoning Engine' },
      { name: 'xAI Grok 2', badge: 'Active', role: 'Fast Incident Synthesis' },
      { name: 'OpenRouter', badge: 'Active', role: 'Universal Model Gateway' },
      { name: 'OpenAI GPT-4o', badge: 'Active', role: 'Hypothesis Generator' },
      { name: 'Anthropic Claude 3.5', badge: 'Active', role: 'Deep Traceback Analysis' },
      { name: 'Meridian Local Runner', badge: 'Deterministic', role: 'Zero-AI Core Pipeline' },
    ] as AiModelPartner[],
  },
  howItWorks: {
    tag: 'Workflow',
    title: 'From runtime crash to verified fix in three steps',
    subtitle: 'No endless log digging or chasing who wrote the breaking change.',
    steps: [
      {
        step: '01',
        title: 'An error arrives from your app',
        description: 'Captured seamlessly via Sentry-compatible webhook, OpenTelemetry, or our lightweight SDK.',
        docsHref: '/docs/quickstart',
      },
      {
        step: '02',
        title: 'Meridian finds the commit behind the failing line',
        description: 'Traces the exact failing frame to release commit history and retrieves the minimal diff context.',
        docsHref: '/docs/how-it-works',
      },
      {
        step: '03',
        title: 'You review and approve the GitHub issue',
        description: 'A bounded AI model synthesizes a 2-sentence explanation and 3 verification checks. An engineer approves before publication.',
        docsHref: '/docs/architecture',
      },
    ] as LandingStep[],
  },
  productPreview: {
    tag: 'Example Triage',
    title: 'A cockpit designed for engineers on call',
    subtitle: 'Every fact verified. Every suggestion inspectable. Zero auto-merging or rogue code edits.',
    mockIncident: {
      exception: "KeyError: 'stripe_token'",
      file: 'services/payment.py:84',
      service: 'checkout-service',
      author: '@alex-chen',
      commitSha: '904c9d5',
      commitDate: '14 minutes ago',
      commitMsg: 'refactor(payment): streamline direct payload access',
      severity: 'P1-Critical',
      affectedUsers: 63,
      hypothesis: "KeyError occurs when request payload lacks 'stripe_token'. Direct dictionary indexing replaced safe fallback .get('token'), throwing unhandled exception on legacy API callers.",
      checks: [
        'Inspect checkout payload format from client versions < 2.4.0',
        "Verify whether payment webhook provides 'token' or 'stripe_token'",
        'Check database logs for partial charge transactions created during spike',
      ],
      diffSnippet: [
        { type: 'context', line: '@@ -82,3 +82,4 @@ def charge_card(order_data):' },
        { type: 'delete', line: '-    token = payload.get("stripe_token") or payload.get("token")' },
        { type: 'add', line: '+    token = payload["stripe_token"]' },
        { type: 'context', line: '     return stripe.Charge.create(amount=order_data["amount"], source=token)' },
      ],
    },
  },
  trust: {
    tag: 'Security & Control',
    title: 'Designed with zero blind trust',
    subtitle: 'Engineered for sensitive codebases that require strict isolation and auditability.',
    cards: [
      {
        iconName: 'Code',
        title: 'Read-only access',
        subtitle: 'Zero push permissions',
        description: 'Meridian only inspects commit history and diffs. It never writes branches or pushes code.',
        badge: 'Enforced',
      },
      {
        iconName: 'UserCheck',
        title: 'Human approval required',
        subtitle: 'Mandatory sign-off',
        description: 'Issues remain in a private draft state until an on-call engineer reviews and approves.',
        badge: 'Gate 2',
      },
      {
        iconName: 'EyeOff',
        title: 'Secrets scrubbed',
        subtitle: 'Sub-millisecond DLP',
        description: 'High-entropy API keys, JWTs, and bearer tokens are stripped before reasoning runs.',
        badge: '< 0.1ms',
      },
      {
        iconName: 'ShieldCheck',
        title: 'Open source core',
        subtitle: 'MIT Licensed',
        description: 'Every pipeline rule is public, auditable, and ready to self-host in your own cloud.',
        badge: 'Self-Hostable',
      },
    ] as TrustCard[],
  },
  integrations: {
    tag: 'Ecosystem',
    title: 'Fits right into your developer stack',
    subtitle: 'Stream errors in, trace through git history, and publish directly to your issue tracker.',
    active: [
      {
        name: 'GitHub',
        category: 'Version Control & Issues',
        status: 'active',
        description: 'GraphQL blame queries, unified diff extraction, and draft issue publication.',
      },
      {
        name: 'Sentry',
        category: 'Crash Telemetry',
        status: 'active',
        description: 'Direct envelope webhook receiver compatible with standard sentry-sdk clients.',
      },
      {
        name: 'Slack',
        category: 'Alert Dispatch',
        status: 'active',
        description: 'Instant notification cards dispatched with one-click approval links.',
      },
    ] as IntegrationPartner[],
    upcoming: [
      {
        name: 'GitLab',
        category: 'Git Provider',
        status: 'soon',
        description: 'Blame correlation and issue creation for self-managed and GitLab.com.',
      },
      {
        name: 'Bitbucket',
        category: 'Git Provider',
        status: 'soon',
        description: 'Atlassian Bitbucket repository and workspace issue tracking support.',
      },
      {
        name: 'Datadog',
        category: 'APM & Logs',
        status: 'soon',
        description: 'Synthetic monitor alerts and APM error trace ingestion.',
      },
    ] as IntegrationPartner[],
  },
  cta: {
    headline: 'Stop guessing. Start tracing.',
    subtext: 'Get from 3 a.m. production alarms to the exact suspect line in seconds.',
    primaryBtn: 'Open dashboard',
    secondaryBtn: 'Read the docs',
  },
};
