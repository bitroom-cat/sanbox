/**
 * Docs navigation structure.
 * Each group has a label and a list of items with slug + title.
 * The slug must match a file under (docs)/docs/[slug]/page.tsx or the
 * catch-all [slug]/page.tsx.  Update here whenever a new page is added.
 */

export interface DocNavItem {
  title: string;
  slug: string;
}

export interface DocNavGroup {
  label: string;
  items: DocNavItem[];
}

export const DOC_NAV: DocNavGroup[] = [
  {
    label: 'Getting Started',
    items: [
      { title: 'Quickstart', slug: 'quickstart' },
      { title: 'How It Works', slug: 'how-it-works' },
      { title: 'Architecture & Security Zones', slug: 'architecture' },
    ],
  },
  {
    label: 'Ingestion & Connectors',
    items: [
      { title: 'Telemetry Webhooks & DSN', slug: 'connect-sentry' },
      { title: 'GitHub App & PAT Integration', slug: 'github-token' },
      { title: 'Slack & Outbound Webhooks', slug: 'slack-webhooks' },
    ],
  },
  {
    label: 'Platform & Operations',
    items: [
      { title: 'Dual-Gate Triage & Policies', slug: 'triage-policies' },
      { title: 'Multi-Tenant Workspaces & Fleet', slug: 'workspaces-fleet' },
      { title: 'Team RBAC & Access Control', slug: 'team-rbac' },
    ],
  },
  {
    label: 'Reference & Testing',
    items: [
      { title: 'Configuration & Environment', slug: 'configuration' },
      { title: 'Offline Replay & Benchmarks', slug: 'offline-replay' },
      { title: 'API Reference', slug: 'api-reference' },
    ],
  },
];

/** Flat list of all slugs, in sidebar order. */
export const ALL_DOC_SLUGS: string[] = DOC_NAV.flatMap((g) =>
  g.items.map((i) => i.slug)
);

export function getPrevNext(slug: string): {
  prev: DocNavItem | null;
  next: DocNavItem | null;
} {
  const idx = ALL_DOC_SLUGS.indexOf(slug);
  const flat = DOC_NAV.flatMap((g) => g.items);
  return {
    prev: idx > 0 ? flat[idx - 1] : null,
    next: idx < flat.length - 1 ? flat[idx + 1] : null,
  };
}
