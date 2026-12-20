export type IntegrationStatus = 'ready' | 'soon';
export type OrbitLayer = 'inner' | 'middle' | 'outer';

export interface IntegrationConnector {
  id: string;
  name: string;
  category: string;
  status: IntegrationStatus;
  description: string;
  orbit: OrbitLayer;
  angleDeg: number;
  type: 'dev' | 'ai';
}

export interface IntegrationsContent {
  heading: string;
  subtext: string;
  linkText: string;
  linkHref: string;
  ready: IntegrationConnector[];
  ai: IntegrationConnector[];
  soon: IntegrationConnector[];
}

export const INTEGRATIONS_CONTENT: IntegrationsContent = {
  heading: 'Fits right into your developer stack',
  subtext:
    'Stream errors in, trace through git history, synthesize with bounded AI models, and publish directly to your issue tracker.',
  linkText: 'Explore all webhook & integration specifications',
  linkHref: '/developers/integrations',
  ready: [
    {
      id: 'github',
      name: 'GitHub',
      category: 'Version control & issues',
      status: 'ready',
      description:
        'GraphQL blame queries, unified diff extraction, and draft issue publication.',
      orbit: 'inner',
      angleDeg: 0,
      type: 'dev',
    },
    {
      id: 'sentry',
      name: 'Sentry',
      category: 'Crash telemetry',
      status: 'ready',
      description:
        'Direct envelope webhook receiver compatible with standard sentry-sdk clients.',
      orbit: 'inner',
      angleDeg: 120,
      type: 'dev',
    },
    {
      id: 'slack',
      name: 'Slack',
      category: 'Alert dispatch',
      status: 'ready',
      description:
        'Instant notification cards dispatched with one-click approval links.',
      orbit: 'inner',
      angleDeg: 240,
      type: 'dev',
    },
  ],
  ai: [
    {
      id: 'gemini',
      name: 'Google Gemini',
      category: 'Multimodal reasoning',
      status: 'ready',
      description:
        'Default high-context reasoning engine for deep traceback analysis and release commit diffs.',
      orbit: 'middle',
      angleDeg: 36,
      type: 'ai',
    },
    {
      id: 'grok',
      name: 'xAI Grok',
      category: 'Fast incident synthesis',
      status: 'ready',
      description:
        'High-velocity hypothesis generation with direct correlation to runtime log signals.',
      orbit: 'middle',
      angleDeg: 108,
      type: 'ai',
    },
    {
      id: 'openai',
      name: 'OpenAI',
      category: 'Hypothesis generator',
      status: 'ready',
      description:
        'GPT-4o reasoning for root-cause synthesis and bounded investigation checklists.',
      orbit: 'middle',
      angleDeg: 180,
      type: 'ai',
    },
    {
      id: 'openrouter',
      name: 'OpenRouter',
      category: 'Universal model gateway',
      status: 'ready',
      description:
        'Dynamic multi-provider routing supporting 200+ open-weights models and private endpoints.',
      orbit: 'middle',
      angleDeg: 252,
      type: 'ai',
    },
    {
      id: 'pollinations',
      name: 'Pollinations.ai',
      category: 'Open inference mesh',
      status: 'ready',
      description:
        'Decentralized generative AI inference with zero-friction, rate-limit resilient execution.',
      orbit: 'middle',
      angleDeg: 324,
      type: 'ai',
    },
  ],
  soon: [
    {
      id: 'gitlab',
      name: 'GitLab',
      category: 'Git provider',
      status: 'soon',
      description:
        'Blame correlation and issue creation for self-managed and GitLab.com.',
      orbit: 'outer',
      angleDeg: 0,
      type: 'dev',
    },
    {
      id: 'bitbucket',
      name: 'Bitbucket',
      category: 'Git provider',
      status: 'soon',
      description:
        'Atlassian Bitbucket repository and workspace issue tracking support.',
      orbit: 'outer',
      angleDeg: 120,
      type: 'dev',
    },
    {
      id: 'datadog',
      name: 'Datadog',
      category: 'APM & logs',
      status: 'soon',
      description:
        'Synthetic monitor alerts and APM error trace ingestion.',
      orbit: 'outer',
      angleDeg: 240,
      type: 'dev',
    },
  ],
};
