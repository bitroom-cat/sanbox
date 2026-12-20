# Meridian UI/UX Redesign Sandbox — Design Brief & Structural Map

This is an isolated, offline, mock-powered UI/UX redesign workspace for **Meridian**.
All APIs, authentication, and telemetry streams are backed by `src/lib/sandbox-mock-data.ts` and `src/lib/api.ts`.

---

## 1. Route Inventory

### Marketing & Public Pages
- `/` — `src/app/(marketing)/page.tsx` (Landing page)
- `/pricing` — `src/app/(marketing)/pricing/page.tsx`
- `/solutions` — `src/app/(marketing)/solutions/page.tsx`
- `/solutions/[slug]` — `src/app/(marketing)/solutions/[slug]/page.tsx`
- `/developers` — `src/app/(marketing)/developers/page.tsx`
- `/developers/changelog` — `src/app/(marketing)/developers/changelog/page.tsx`
- `/developers/integrations` — `src/app/(marketing)/developers/integrations/page.tsx`
- `/developers/status` — `src/app/(marketing)/developers/status/page.tsx`
- `/pitch` — `src/app/(marketing)/pitch/page.tsx`
- `/feedback` — `src/app/(marketing)/feedback/page.tsx`
- `/styleguide` — `src/app/styleguide/page.tsx`

### Documentation & Auth Pages
- `/docs` — `src/app/(docs)/docs/page.tsx`
- `/docs/[slug]` — `src/app/(docs)/docs/[slug]/page.tsx`
- `/login` — `src/app/(auth)/login/page.tsx`

### Dashboard (`/app/*`)
- `/app` — `src/app/app/page.tsx` (Entry / redirect)
- `/app/overview` — `src/app/app/overview/page.tsx` (KPI overview & observability charts)
- `/app/dashboard` — `src/app/app/dashboard/page.tsx`
- `/app/runs` — `src/app/app/runs/page.tsx` (Gate 0 Clusters, Gate 1 Triage, Gate 2 Approval, Published, Dismissed)
- `/app/runs/[id]` — `src/app/app/runs/[id]/page.tsx` (Run detail inspector, stack trace, culprit diff, Gate 1 & Gate 2 actions)
- `/app/clusters` — `src/app/app/clusters/page.tsx` (Fleet-wide semantic cluster cockpit)
- `/app/projects` — `src/app/app/projects/page.tsx` (Microservices registry, SDK setup, onboarding, and primary GitHub connector)
- `/app/projects/[projectId]` — `src/app/app/projects/[projectId]/page.tsx`
- `/app/projects/[projectId]/clusters` — `src/app/app/projects/[projectId]/clusters/page.tsx`
- `/app/settings` — `src/app/app/settings/page.tsx` (Workspace/Fleet baseline, service settings, Jira & Slack connectors)
- `/app/connections` — `src/app/app/connections/page.tsx`
- `/app/outbox` — `src/app/app/outbox/page.tsx`
- `/app/plan` — `src/app/app/plan/page.tsx`
- `/app/mcp` — `src/app/app/mcp/page.tsx`

---

## 2. Key Workflows & Component Map
- **Navigation & Workspace State:** `src/components/Sidebar.tsx`, `src/components/Header.tsx`, `src/components/ProjectSwitcher.tsx`, `src/context/WorkspaceContext.tsx`.
- **Gate 0 / Gate 1 / Gate 2 Pipeline:** `src/app/app/runs/page.tsx`, `src/app/app/runs/[id]/page.tsx`, `src/components/IssuePreview.tsx`, `src/components/IncidentActionBanner.tsx`.
- **Cluster Inspector:** `src/components/clusters/ClustersCockpitView.tsx`.
- **Project & GitHub Connector:** `src/components/GitHubConnector.tsx`, `src/components/MicroserviceSetupModal.tsx`, `src/app/app/projects/page.tsx`.
- **Settings Panels:** `src/app/app/settings/page.tsx` (Workspace/Fleet vs. Service & Connectors).
- **Sandbox State Switcher:** `src/components/SandboxStateToggle.tsx` (bottom-right pill toggling `Populated | Empty | Loading | Error`).

---

## 3. Redesign Guardrails (Must Preserve)
1. **Preserve all existing routes** (`/app/*`, `/docs/*`, `/login`, marketing routes).
2. **Preserve the Gate 0 → Gate 1 → Gate 2 workflow** and all interactive data fields (`ai_status`, `ai_lock_reason`, `culprit`, `explanation`, `draft_title`, `draft_body`, `issue_url`).
3. **Preserve `src/lib/sandbox-mock-data.ts` and `src/lib/api.ts` mock wiring** so every interactive state transition remains functional offline.
