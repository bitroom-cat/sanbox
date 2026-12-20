/**
 * Offline Sandbox Mock Store for Meridian UI/UX Redesign Sandbox.
 * Zero network calls, zero secrets, realistic multi-state dataset.
 */

export type SandboxMode = 'populated' | 'empty' | 'loading' | 'error';

const SANDBOX_MODE_KEY = 'meridian_sandbox_mode';

export function getSandboxMode(): SandboxMode {
  if (typeof window === 'undefined') return 'populated';
  try {
    const raw = localStorage.getItem(SANDBOX_MODE_KEY);
    if (raw === 'empty' || raw === 'loading' || raw === 'error' || raw === 'populated') {
      return raw;
    }
  } catch {
    // ignore
  }
  return 'populated';
}

export function setSandboxMode(mode: SandboxMode): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SANDBOX_MODE_KEY, mode);
    window.dispatchEvent(new CustomEvent('meridian_sandbox_mode_changed', { detail: { mode } }));
  } catch {
    // ignore
  }
}

export async function simulateDelay(ms = 120): Promise<void> {
  const mode = getSandboxMode();
  if (mode === 'loading') {
    await new Promise((r) => setTimeout(r, 1500));
    return;
  }
  if (mode === 'error') {
    await new Promise((r) => setTimeout(r, ms));
    throw new Error('Simulated Sandbox Error: Upstream telemetry service temporarily unavailable (503).');
  }
  await new Promise((r) => setTimeout(r, ms));
}

export const MOCK_USER = {
  uid: 'usr_alex_rivera_01',
  email: 'demo@meridian.example.com',
  displayName: 'Alex Rivera',
  photoURL: null,
};

export const MOCK_WORKSPACES = [
  { workspace_id: 'ws_meridian_core', name: 'Meridian Core', owner_id: 'usr_alex_rivera_01', created_at: 1710000000 },
  { workspace_id: 'ws_platform_staging', name: 'Platform Staging', owner_id: 'usr_alex_rivera_01', created_at: 1712000000 },
];

export const MOCK_MEMBERS = [
  { user_id: 'usr_alex_rivera_01', role: 'owner' as const, created_at: 1710000000, email: 'demo@meridian.example.com', display_name: 'Alex Rivera' },
  { user_id: 'usr_jordan_lee_02', role: 'admin' as const, created_at: 1710500000, email: 'jordan@meridian.example.com', display_name: 'Jordan Lee' },
  { user_id: 'usr_sam_patel_03', role: 'editor' as const, created_at: 1711000000, email: 'sam@meridian.example.com', display_name: 'Sam Patel' },
  { user_id: 'usr_casey_kim_04', role: 'viewer' as const, created_at: 1711500000, email: 'casey@meridian.example.com', display_name: 'Casey Kim' },
];

export const MOCK_GITHUB_REPOS = [
  { id: 101, name: 'checkout-api', full_name: 'acme-demo/checkout-api', private: true, html_url: 'https://github.com/acme-demo/checkout-api', description: 'Core payment & cart orchestration API', default_branch: 'main', owner: 'acme-demo' },
  { id: 102, name: 'billing-worker', full_name: 'acme-demo/billing-worker', private: true, html_url: 'https://github.com/acme-demo/billing-worker', description: 'Async invoice & subscription settlement worker', default_branch: 'main', owner: 'acme-demo' },
  { id: 103, name: 'auth-edge', full_name: 'acme-demo/auth-edge', private: true, html_url: 'https://github.com/acme-demo/auth-edge', description: 'Edge JWT verification & rate limiter', default_branch: 'main', owner: 'acme-demo' },
  { id: 104, name: 'search-indexer', full_name: 'acme-demo/search-indexer', private: false, html_url: 'https://github.com/acme-demo/search-indexer', description: 'Full-text catalog indexing pipeline', default_branch: 'main', owner: 'acme-demo' },
  { id: 105, name: 'notification-relay', full_name: 'acme-demo/notification-relay', private: true, html_url: 'https://github.com/acme-demo/notification-relay', description: 'Slack, Jira, and email dispatch relay', default_branch: 'main', owner: 'acme-demo' },
  { id: 106, name: 'sample-service', full_name: 'acme-demo/sample-service', private: false, html_url: 'https://github.com/acme-demo/sample-service', description: 'Reference starter microservice', default_branch: 'main', owner: 'acme-demo' },
];

export function createInitialMockState() {
  const nowSec = Math.floor(Date.now() / 1000);
  const nowIso = new Date().toISOString();

  const githubStatus = {
    connected: true,
    installation_id: '884210',
    account_login: 'acme-demo',
    repository_selection: 'selected',
    manage_url: 'https://github.com/settings/installations/884210',
    accessible_repo_count: 6,
  };

  const projects = [
    {
      project_id: 'checkout-api',
      numeric_id: 1,
      name: 'Checkout API',
      description: 'Payment intent & order confirmation service',
      public_key: 'pk_sandbox_checkout_11a2b3c4',
      secret_key: 'sk_sandbox_••••8f2a',
      rate_limit_min: 180,
      environment: 'production',
      github_installation_id: '884210',
      github_repo: 'acme-demo/checkout-api',
      github_repo_override: 'acme-demo/checkout-api',
      fallback_assignee: 'alexrivera',
      path_prefix_strip: '/app/',
      window_hours: 24,
      automation_mode_override: 'semi_autonomous',
      llm_provider_override: 'groq',
      is_active: true,
      created_at: nowSec - 86400 * 30,
      updated_at: nowSec - 1200,
    },
    {
      project_id: 'billing-worker',
      numeric_id: 2,
      name: 'Billing Worker',
      description: 'Async invoice generation & webhook settlement',
      public_key: 'pk_sandbox_billing_55d6e7f8',
      secret_key: 'sk_sandbox_••••4c19',
      rate_limit_min: 120,
      environment: 'production',
      github_installation_id: '884210',
      github_repo: 'acme-demo/billing-worker',
      github_repo_override: 'acme-demo/billing-worker',
      fallback_assignee: 'jordanlee',
      path_prefix_strip: 'src/',
      window_hours: 48,
      automation_mode_override: 'autonomous',
      llm_provider_override: 'gemini',
      is_active: true,
      created_at: nowSec - 86400 * 21,
      updated_at: nowSec - 3600,
    },
    {
      project_id: 'auth-edge',
      numeric_id: 3,
      name: 'Auth Edge',
      description: 'Staging session validator (Dry Run enabled — repo unbound)',
      public_key: 'pk_sandbox_auth_99g0h1i2',
      secret_key: 'sk_sandbox_••••9e0b',
      rate_limit_min: 240,
      environment: 'staging',
      github_installation_id: '884210',
      github_repo: null as string | null,
      github_repo_override: null as string | null,
      fallback_assignee: null as string | null,
      path_prefix_strip: 'src/',
      window_hours: 24,
      automation_mode_override: 'semi_autonomous',
      llm_provider_override: 'groq',
      is_active: true,
      created_at: nowSec - 86400 * 7,
      updated_at: nowSec - 7200,
    },
    {
      project_id: 'search-indexer',
      numeric_id: 4,
      name: 'Search Indexer',
      description: 'Catalog embedding & incremental index sync',
      public_key: 'pk_sandbox_search_33j4k5l6',
      secret_key: 'sk_sandbox_••••2a7d',
      rate_limit_min: 90,
      environment: 'production',
      github_installation_id: '884210',
      github_repo: 'acme-demo/search-indexer',
      github_repo_override: 'acme-demo/search-indexer',
      fallback_assignee: 'sampatel',
      path_prefix_strip: 'src/',
      window_hours: 24,
      automation_mode_override: 'manual',
      llm_provider_override: 'openrouter',
      is_active: true,
      created_at: nowSec - 86400 * 14,
      updated_at: nowSec - 5400,
    },
  ];

  const runs = [
    {
      id: 'run_g1_01',
      status: 'staged_raw',
      severity: 'P1-Critical',
      fingerprint: 'fp_checkout_null_intent',
      is_regression: true,
      issue_url: null,
      project_id: 'checkout-api',
      environment: 'production',
      ai_status: 'pending',
      ai_lock_reason: null,
      cluster_id: 'clu_checkout_p1',
      is_primary: true,
      incident: {
        incident_id: 'inc_101',
        exception_type: 'TypeError',
        error_message: "Cannot read properties of undefined (reading 'client_secret') in confirmPaymentIntent",
        file_path: 'src/payments/intent_service.ts',
        line_number: 142,
        stack_excerpt: 'TypeError: Cannot read properties of undefined (reading "client_secret")\n  at confirmPaymentIntent (src/payments/intent_service.ts:142:28)\n  at handleCheckoutSubmit (src/routes/checkout.ts:89:15)\n  at processTicksAndRejections (node:internal/process/task_queues:95:5)',
        release_sha: 'a8f31c9',
        environment: 'production',
        event_count: 148,
        occurred_at: nowIso,
      },
      culprit: {
        commit_sha: 'a8f31c9d2e4f',
        author_name: 'Alex Rivera',
        author_email: 'demo@meridian.example.com',
        commit_message: 'refactor(checkout): skip redundant intent hydration on retry',
        committed_at: new Date(Date.now() - 3600_000 * 3).toISOString(),
        confidence: '94%',
        diff_excerpt: '@@ -138,7 +138,6 @@ export async function confirmPaymentIntent(orderId: string) {\n-  const intent = await stripe.paymentIntents.retrieve(order.intentId);\n+  const intent = order.cachedIntent;\n   return { clientSecret: intent.client_secret };\n }',
        pr_number: 412,
      },
      explanation: null,
      draft_title: null,
      draft_body: null,
      logs: [
        { timestamp: nowIso, level: 'INFO', message: 'Edge Gateway ingested 148 events for fp_checkout_null_intent' },
        { timestamp: nowIso, level: 'INFO', message: 'Staged at Gate 1 awaiting operator approval' },
      ],
    },
    {
      id: 'run_g2_02',
      status: 'staged_draft',
      severity: 'P1-Critical',
      fingerprint: 'fp_billing_timeout',
      is_regression: false,
      issue_url: null,
      project_id: 'billing-worker',
      environment: 'production',
      ai_status: 'analyzed',
      ai_lock_reason: null,
      cluster_id: 'clu_billing_p1',
      is_primary: true,
      incident: {
        incident_id: 'inc_102',
        exception_type: 'DeadlockError',
        error_message: 'Postgres deadlock detected on table "invoice_ledger" during batch settlement',
        file_path: 'src/workers/settlement.py',
        line_number: 214,
        stack_excerpt: 'DeadlockError: deadlock detected\n  File "src/workers/settlement.py", line 214, in settle_batch\n    conn.execute("UPDATE invoice_ledger SET status = %s WHERE id = ANY(%s)")\n  File "src/workers/runner.py", line 64, in run_job',
        release_sha: 'c41d09b',
        environment: 'production',
        event_count: 42,
        occurred_at: nowIso,
      },
      culprit: {
        commit_sha: 'c41d09b77a12',
        author_name: 'Jordan Lee',
        author_email: 'jordan@meridian.example.com',
        commit_message: 'feat(billing): parallelize invoice batch settlement workers',
        committed_at: new Date(Date.now() - 3600_000 * 6).toISOString(),
        confidence: '81%',
        diff_excerpt: '@@ -210,4 +210,5 @@ def settle_batch(invoice_ids):\n-    for inv_id in invoice_ids:\n+    for inv_id in unsorted_ids:\n         update_ledger(inv_id)',
        pr_number: 189,
      },
      explanation: {
        root_cause_hypothesis: 'Concurrent settlement workers acquire row locks on `invoice_ledger` in inconsistent ID order after `c41d09b77a12` removed deterministic sorting.',
        fix_suggestion: 'Sort `invoice_ids` ascending before issuing the batch `UPDATE` and add bounded retry with jitter on SQLSTATE `40P01`.',
        confidence_notes: '81% confidence based on stack frame match and recent diff on settlement.py',
        provider_used: 'groq',
        model_used: 'llama-3.3-70b-versatile',
      },
      draft_title: '[P1] DeadlockError in settle_batch (invoice_ledger) after c41d09b',
      draft_body: '## Root Cause\nConcurrent settlement workers acquire row locks on `invoice_ledger` in non-deterministic order.\n\n## Suggested Fix\nSort `invoice_ids` before `UPDATE` and retry on deadlock (`40P01`).',
      logs: [
        { timestamp: nowIso, level: 'INFO', message: 'Gate 1 approved by operator' },
        { timestamp: nowIso, level: 'INFO', message: 'AI RCA completed via groq/llama-3.3-70b-versatile' },
        { timestamp: nowIso, level: 'INFO', message: 'Draft issue staged at Gate 2 for human sign-off' },
      ],
    },
    {
      id: 'run_pub_03',
      status: 'published',
      severity: 'P2-High',
      fingerprint: 'fp_auth_jwks_cache',
      is_regression: false,
      issue_url: 'https://github.com/acme-demo/auth-edge/issues/74',
      project_id: 'auth-edge',
      environment: 'staging',
      ai_status: 'analyzed',
      ai_lock_reason: null,
      cluster_id: 'clu_auth_p2',
      is_primary: true,
      incident: {
        incident_id: 'inc_103',
        exception_type: 'JWTVerificationError',
        error_message: 'Key ID "k_2026_rot2" not found in cached JWKS set',
        file_path: 'src/edge/verify_token.ts',
        line_number: 58,
        stack_excerpt: 'JWTVerificationError: Key ID "k_2026_rot2" not found\n  at verifyJwt (src/edge/verify_token.ts:58:11)',
        release_sha: '99e12ab',
        environment: 'staging',
        event_count: 19,
        occurred_at: new Date(Date.now() - 3600_000 * 5).toISOString(),
      },
      culprit: {
        commit_sha: '99e12ab11f03',
        author_name: 'Sam Patel',
        author_email: 'sam@meridian.example.com',
        commit_message: 'perf(auth): increase JWKS TTL to 24h',
        confidence: '94%',
      },
      explanation: {
        root_cause_hypothesis: '24h JWKS cache TTL prevented refreshing rotated signing keys on unknown `kid`.',
        fix_suggestion: 'Trigger an on-demand JWKS refresh (rate-limited to 1/min) when an unknown `kid` is encountered.',
      },
      draft_title: '[P2] JWTVerificationError on rotated kid due to 24h JWKS cache',
      draft_body: 'Trigger bounded JWKS refresh on unknown `kid`.',
      logs: [{ timestamp: nowIso, level: 'INFO', message: 'Published GitHub issue #74' }],
    },
    {
      id: 'run_running_04',
      status: 'analyzing',
      severity: 'P2-High',
      fingerprint: 'fp_search_oom',
      is_regression: false,
      issue_url: null,
      project_id: 'search-indexer',
      environment: 'production',
      ai_status: 'pending',
      ai_lock_reason: null,
      cluster_id: 'clu_search_p2',
      is_primary: true,
      incident: {
        incident_id: 'inc_104',
        exception_type: 'MemoryError',
        error_message: 'Worker exceeded 1024MB heap limit while batching 50k vector embeddings',
        file_path: 'src/indexer/embed_batch.py',
        line_number: 94,
        stack_excerpt: 'MemoryError: Unable to allocate 512. MiB for array\n  File "src/indexer/embed_batch.py", line 94, in encode_chunks',
        release_sha: '71b04cc',
        environment: 'production',
        event_count: 11,
        occurred_at: new Date(Date.now() - 600_000).toISOString(),
      },
      culprit: null,
      explanation: null,
      logs: [{ timestamp: nowIso, level: 'INFO', message: 'Running Git blame & AI root cause analysis...' }],
    },
    {
      id: 'run_failed_05',
      status: 'staged_raw',
      severity: 'P3-Medium',
      fingerprint: 'fp_checkout_currency',
      is_regression: false,
      issue_url: null,
      project_id: 'checkout-api',
      environment: 'production',
      ai_status: 'locked',
      ai_lock_reason: 'provider_rate_limit',
      cluster_id: 'clu_checkout_p3',
      is_primary: true,
      incident: {
        incident_id: 'inc_105',
        exception_type: 'ValidationError',
        error_message: 'Unsupported zero-decimal currency rounding for JPY in formatSubtotal',
        file_path: 'src/pricing/currency.ts',
        line_number: 31,
        stack_excerpt: 'ValidationError: Invalid minor unit amount 1500.5 for JPY\n  at formatSubtotal (src/pricing/currency.ts:31:9)',
        release_sha: 'a8f31c9',
        environment: 'production',
        event_count: 8,
        occurred_at: new Date(Date.now() - 7200_000).toISOString(),
      },
      culprit: null,
      explanation: null,
      logs: [{ timestamp: nowIso, level: 'ERROR', message: 'AI analysis locked: provider_rate_limit (retry or switch provider)' }],
    },
    {
      id: 'run_rej_06',
      status: 'rejected',
      severity: 'P3-Medium',
      fingerprint: 'fp_billing_csv_noise',
      is_regression: false,
      issue_url: null,
      project_id: 'billing-worker',
      environment: 'production',
      ai_status: 'analyzed',
      ai_lock_reason: null,
      cluster_id: 'clu_billing_p3',
      is_primary: true,
      incident: {
        incident_id: 'inc_106',
        exception_type: 'ClientAbortException',
        error_message: 'Client closed connection while streaming monthly CSV export',
        file_path: 'src/exports/csv_stream.py',
        line_number: 77,
        stack_excerpt: 'ClientAbortException: Broken pipe',
        release_sha: 'c41d09b',
        environment: 'production',
        event_count: 5,
        occurred_at: new Date(Date.now() - 86400_000).toISOString(),
      },
      culprit: null,
      explanation: { root_cause_hypothesis: 'Transient client disconnect; non-actionable.' },
      logs: [{ timestamp: nowIso, level: 'INFO', message: 'Rejected at Gate 2 as client disconnect noise' }],
    },
  ];

  const clusters = [
    {
      id: 'clu_checkout_p1',
      workspace_id: 'ws_meridian_core',
      project_id: 'checkout-api',
      primary_run_id: 'run_g1_01',
      github_issue_number: null as number | null,
      culprit_sha: 'a8f31c9d2e4f',
      culprit_commit: 'a8f31c9d2e4f',
      cluster_title: 'TypeError: Cannot read properties of undefined (client_secret)',
      title: 'TypeError: Cannot read properties of undefined (client_secret)',
      total_occurrences: 148,
      occurrence_count: 148,
      unique_users_count: 64,
      status: 'ACTIVE',
      severity: 'P1-Critical',
      created_at: nowSec - 7200,
      updated_at: nowSec - 120,
      member_incident_ids: ['run_g1_01'],
      members: [{ run_id: 'run_g1_01', fingerprint: 'fp_checkout_null_intent', occurrences_at_merge: 148, merged_at: nowSec - 7200, merged_by: 'system', status: 'active' }],
    },
    {
      id: 'clu_billing_p1',
      workspace_id: 'ws_meridian_core',
      project_id: 'billing-worker',
      primary_run_id: 'run_g2_02',
      github_issue_number: null as number | null,
      culprit_sha: 'c41d09b77a12',
      culprit_commit: 'c41d09b77a12',
      cluster_title: 'DeadlockError on invoice_ledger during batch settlement',
      title: 'DeadlockError on invoice_ledger during batch settlement',
      total_occurrences: 42,
      occurrence_count: 42,
      unique_users_count: 19,
      status: 'ACTIVE',
      severity: 'P1-Critical',
      created_at: nowSec - 14400,
      updated_at: nowSec - 600,
      member_incident_ids: ['run_g2_02'],
      members: [{ run_id: 'run_g2_02', fingerprint: 'fp_billing_timeout', occurrences_at_merge: 42, merged_at: nowSec - 14400, merged_by: 'system', status: 'active' }],
    },
    {
      id: 'clu_auth_p2',
      workspace_id: 'ws_meridian_core',
      project_id: 'auth-edge',
      primary_run_id: 'run_pub_03',
      github_issue_number: 74,
      culprit_sha: '99e12ab11f03',
      culprit_commit: '99e12ab11f03',
      cluster_title: 'JWTVerificationError: Key ID "k_2026_rot2" missing in JWKS',
      title: 'JWTVerificationError: Key ID "k_2026_rot2" missing in JWKS',
      total_occurrences: 19,
      occurrence_count: 19,
      unique_users_count: 12,
      status: 'RESOLVED',
      severity: 'P2-High',
      created_at: nowSec - 18000,
      updated_at: nowSec - 3600,
      member_incident_ids: ['run_pub_03'],
      members: [{ run_id: 'run_pub_03', fingerprint: 'fp_auth_jwks_cache', occurrences_at_merge: 19, merged_at: nowSec - 18000, merged_by: 'system', status: 'active' }],
    },
    {
      id: 'clu_search_p2',
      workspace_id: 'ws_meridian_core',
      project_id: 'search-indexer',
      primary_run_id: 'run_running_04',
      github_issue_number: null as number | null,
      culprit_sha: '71b04cc88e11',
      culprit_commit: '71b04cc88e11',
      cluster_title: 'MemoryError: Worker exceeded 1024MB heap limit',
      title: 'MemoryError: Worker exceeded 1024MB heap limit',
      total_occurrences: 11,
      occurrence_count: 11,
      unique_users_count: 4,
      status: 'ACTIVE',
      severity: 'P2-High',
      created_at: nowSec - 3600,
      updated_at: nowSec - 300,
      member_incident_ids: ['run_running_04'],
      members: [{ run_id: 'run_running_04', fingerprint: 'fp_search_oom', occurrences_at_merge: 11, merged_at: nowSec - 3600, merged_by: 'system', status: 'active' }],
    },
    {
      id: 'clu_checkout_p3',
      workspace_id: 'ws_meridian_core',
      project_id: 'checkout-api',
      primary_run_id: 'run_failed_05',
      github_issue_number: null as number | null,
      culprit_sha: 'a8f31c9d2e4f',
      culprit_commit: 'a8f31c9d2e4f',
      cluster_title: 'ValidationError: Zero-decimal currency rounding for JPY',
      title: 'ValidationError: Zero-decimal currency rounding for JPY',
      total_occurrences: 8,
      occurrence_count: 8,
      unique_users_count: 5,
      status: 'REGRESSED',
      severity: 'P3-Medium',
      created_at: nowSec - 28800,
      updated_at: nowSec - 7200,
      member_incident_ids: ['run_failed_05'],
      members: [{ run_id: 'run_failed_05', fingerprint: 'fp_checkout_currency', occurrences_at_merge: 8, merged_at: nowSec - 28800, merged_by: 'system', status: 'active' }],
    },
    {
      id: 'clu_billing_p3',
      workspace_id: 'ws_meridian_core',
      project_id: 'billing-worker',
      primary_run_id: 'run_rej_06',
      github_issue_number: null as number | null,
      culprit_sha: 'c41d09b77a12',
      culprit_commit: 'c41d09b77a12',
      cluster_title: 'ClientAbortException: Broken pipe on CSV stream',
      title: 'ClientAbortException: Broken pipe on CSV stream',
      total_occurrences: 5,
      occurrence_count: 5,
      unique_users_count: 3,
      status: 'RESOLVED',
      severity: 'P3-Medium',
      created_at: nowSec - 86400,
      updated_at: nowSec - 43200,
      member_incident_ids: ['run_rej_06'],
      members: [{ run_id: 'run_rej_06', fingerprint: 'fp_billing_csv_noise', occurrences_at_merge: 5, merged_at: nowSec - 86400, merged_by: 'system', status: 'active' }],
    },
    {
      id: 'clu_checkout_p2_pool',
      workspace_id: 'ws_meridian_core',
      project_id: 'checkout-api',
      primary_run_id: 'run_g1_01',
      github_issue_number: 405,
      culprit_sha: '5e2a11b0c9d1',
      culprit_commit: '5e2a11b0c9d1',
      cluster_title: 'PoolTimeoutError: Exhausted pgBouncer checkout connections',
      title: 'PoolTimeoutError: Exhausted pgBouncer checkout connections',
      total_occurrences: 27,
      occurrence_count: 27,
      unique_users_count: 21,
      status: 'RESOLVED',
      severity: 'P2-High',
      created_at: nowSec - 172800,
      updated_at: nowSec - 64800,
      member_incident_ids: ['run_g1_01'],
      members: [],
    },
    {
      id: 'clu_auth_p3_cors',
      workspace_id: 'ws_meridian_core',
      project_id: 'auth-edge',
      primary_run_id: 'run_pub_03',
      github_issue_number: null as number | null,
      culprit_sha: '3b9c44e201f7',
      culprit_commit: '3b9c44e201f7',
      cluster_title: 'OriginDeniedError: Missing preflight header on mobile webview',
      title: 'OriginDeniedError: Missing preflight header on mobile webview',
      total_occurrences: 14,
      occurrence_count: 14,
      unique_users_count: 9,
      status: 'ACTIVE',
      severity: 'P3-Medium',
      created_at: nowSec - 43200,
      updated_at: nowSec - 10800,
      member_incident_ids: ['run_pub_03'],
      members: [],
    },
  ];

  const settings = {
    automation_mode: 'semi_autonomous',
    dry_run: false,
    p1_users_threshold: 50,
    p1_events_threshold: 250,
    p2_users_threshold: 10,
    p2_events_threshold: 50,
    github_repo: 'acme-demo/checkout-api',
    fallback_assignee: 'alexrivera',
    path_prefix_strip: '/app/',
    window_hours: 24,
    slack_webhook_url: 'https://hooks.slack.example.com/services/SANDBOX',
    email_enabled: true,
    jira_enabled: true,
    llm_provider: 'groq',
    llm_fallback_chain: ['groq', 'gemini', 'openrouter'],
    byok_keys: [
      { provider: 'groq', masked_key: 'gsk_••••8f2a', status: 'active' },
      { provider: 'gemini', masked_key: 'gm_••••4c19', status: 'active' },
      { provider: 'openrouter', masked_key: 'or_••••9e0b', status: 'standby' },
    ],
  };

  const policies = [
    {
      id: 'pol_default_p1',
      name: 'P1 Critical Auto-Triage',
      is_active: true,
      rule: { severity: 'P1-Critical', gate1: 'auto', gate2: 'human_signoff' },
      rule_json: JSON.stringify({ severity: 'P1-Critical', gate1: 'auto', gate2: 'human_signoff' }),
      created_at: nowSec - 86400 * 10,
      updated_at: nowSec - 86400 * 2,
    },
    {
      id: 'pol_staging_dry',
      name: 'Staging Dry-Run Guard',
      is_active: true,
      rule: { environment: 'staging', dry_run: true },
      rule_json: JSON.stringify({ environment: 'staging', dry_run: true }),
      created_at: nowSec - 86400 * 5,
      updated_at: nowSec - 86400,
    },
  ];

  const connectorsByProject: Record<string, any[]> = {
    'checkout-api': [
      { id: 'conn_jira_1', project_id: 'checkout-api', provider: 'jira', is_enabled: true, has_secret: true, config: { base_url: 'https://acme-demo.atlassian.net', email: 'demo@meridian.example.com', project_key: 'CHK' } },
      { id: 'conn_slack_1', project_id: 'checkout-api', provider: 'slack', is_enabled: true, has_secret: true, config: { channel: '#checkout-alerts' } },
    ],
    'billing-worker': [
      { id: 'conn_slack_2', project_id: 'billing-worker', provider: 'slack', is_enabled: true, has_secret: true, config: { channel: '#billing-oncall' } },
    ],
  };

  const outboxItems = [
    { id: 'out_01', aggregate_id: 'run_pub_03', project_id: 'auth-edge', action_type: 'github_issue', status: 'completed', retry_count: 0, max_retries: 5, created_at: nowSec - 18000, updated_at: nowSec - 17990 },
    { id: 'out_02', aggregate_id: 'run_g2_02', project_id: 'billing-worker', action_type: 'slack_alert', status: 'pending', retry_count: 1, max_retries: 5, created_at: nowSec - 600, updated_at: nowSec - 300 },
  ];

  return {
    githubStatus,
    projects,
    runs,
    clusters,
    settings,
    policies,
    connectorsByProject,
    outboxItems,
  };
}

export const sandboxStore = createInitialMockState();
