'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  api,
  SystemSettings,
  PolicyDocument,
  PolicyRule,
  Project,
  ProjectUpdateInput,
  ConnectorConfig,
  TestConnectorResult,
} from '@/lib/api';
import { useWorkspace } from '@/context/WorkspaceContext';
import { Button } from '@/components/primitives/Button';
import {
  Server,
  FolderKanban,
  ShieldCheck,
  Zap,
  Sliders,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowRight,
  Github,
  MessageSquare,
  Key,
  Layers,
  Copy,
  Check,
  ExternalLink,
  Save,
  CreditCard,
  Send,
  Bot,
  HelpCircle,
  Search,
  ChevronDown,
  Ticket,
  Hash,
  Lock,
  Eye,
  EyeOff,
  Circle,
  RefreshCw,
  AlertCircle,
  Plug,
} from 'lucide-react';

function SettingsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { currentWorkspace, projects, refreshProjects, githubStatus, refreshGitHubStatus } = useWorkspace();

  const projectParam = searchParams.get('project');
  const tabParam = searchParams.get('tab');

  // Handle redirects for migrated dedicated pages
  useEffect(() => {
    if (tabParam === 'plan') {
      router.replace('/app/plan');
    } else if (tabParam === 'outbox') {
      router.replace('/app/outbox');
    } else if (tabParam === 'mcp') {
      router.replace('/app/mcp');
    }
  }, [tabParam, router]);

  const initialScope = tabParam === 'connectors' ? 'connectors' : ((projectParam && projectParam !== 'global') || tabParam === 'service' ? 'service' : 'fleet');
  const [activeTab, setActiveTab] = useState<'fleet' | 'service' | 'connectors'>(initialScope);

  // Selected microservice for Service Settings
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    projectParam && projectParam !== 'global'
      ? projectParam
      : (currentWorkspace && currentWorkspace !== 'global' ? currentWorkspace : 'checkout-service')
  );

  // Search & Combobox state for microservices
  const [serviceSearch, setServiceSearch] = useState('');
  const [isServiceDropdownOpen, setIsServiceDropdownOpen] = useState(false);

  // Platform Fleet State
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [policies, setPolicies] = useState<PolicyDocument[]>([]);
  const [activePolicy, setActivePolicy] = useState<PolicyDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedFleet, setSavedFleet] = useState(false);

  // Microservice Settings State (BYOK removed)
  const [serviceForm, setServiceForm] = useState<{
    name: string;
    environment: string;
    github_repo: string;
    fallback_assignee: string;
    path_prefix_strip: string;
    window_hours: number;
    webhook_url: string;
    slack_channel_override: string;
    rate_limit_min: number;
    automation_mode_override: string;
  }>({
    name: '',
    environment: 'production',
    github_repo: '',
    fallback_assignee: '',
    path_prefix_strip: '/app/',
    window_hours: 24,
    webhook_url: '',
    slack_channel_override: '',
    rate_limit_min: 120,
    automation_mode_override: 'inherit',
  });
  const [savingService, setSavingService] = useState(false);
  const [savedService, setSavedService] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // External Connectors State (Zero Webhooks Policy - Pure Bot Token / OAuth)
  const [loadingConnectors, setLoadingConnectors] = useState(false);
  const [jiraConfig, setJiraConfig] = useState<ConnectorConfig | null>(null);
  const [slackConfig, setSlackConfig] = useState<ConnectorConfig | null>(null);

  // Jira Form State
  const [jiraBaseUrl, setJiraBaseUrl] = useState('');
  const [jiraEmail, setJiraEmail] = useState('');
  const [jiraToken, setJiraToken] = useState('');
  const [jiraProjectKey, setJiraProjectKey] = useState('');
  const [jiraEnabled, setJiraEnabled] = useState(true);
  const [showJiraToken, setShowJiraToken] = useState(false);
  const [savingJira, setSavingJira] = useState(false);
  const [testingJira, setTestingJira] = useState(false);
  const [jiraTestResult, setJiraTestResult] = useState<TestConnectorResult | null>(null);

  // Slack Form State
  const [slackToken, setSlackToken] = useState('');
  const [slackChannel, setSlackChannel] = useState('');
  const [slackEnabled, setSlackEnabled] = useState(true);
  const [showSlackToken, setShowSlackToken] = useState(false);
  const [savingSlack, setSavingSlack] = useState(false);
  const [testingSlack, setTestingSlack] = useState(false);
  const [slackTestResult, setSlackTestResult] = useState<TestConnectorResult | null>(null);

  // New rule modal state
  const [showAddRuleModal, setShowAddRuleModal] = useState(false);
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleEnv, setNewRuleEnv] = useState('production');
  const [newRuleSev, setNewRuleSev] = useState('P1-Critical');
  const [newRuleGate1, setNewRuleGate1] = useState<'require_manual' | 'auto_approve' | 'auto_dismiss'>('auto_approve');
  const [newRuleGate2, setNewRuleGate2] = useState<'require_manual' | 'auto_publish'>('require_manual');
  const [newRuleSlack, setNewRuleSlack] = useState(true);

  // Load Platform Fleet Settings
  useEffect(() => {
    const loadFleet = async () => {
      setLoading(true);
      try {
        const [s, pData] = await Promise.all([api.getSettings(), api.getPolicies()]);
        setSettings(s);
        setPolicies(pData.policies || []);
        if (pData.policies && pData.policies.length > 0) {
          setActivePolicy(pData.policies[0]);
        }
      } finally {
        setLoading(false);
      }
    };
    loadFleet();
  }, []);

  // Sync service selection with query params & workspace context
  useEffect(() => {
    if (projectParam && projectParam !== 'global') {
      setActiveTab('service');
      setSelectedServiceId(projectParam);
    }
  }, [projectParam]);

  const defaultFallbackProject: Project = {
    project_id: 'checkout-service',
    name: 'Checkout Service',
    environment: 'production',
    rate_limit_min: 120,
    public_key: 'pk_live_default_demo_key',
    is_active: true,
    created_at: Date.now(),
  };

  const activeProjectsList = useMemo(() => {
    return projects.length > 0 ? projects : [defaultFallbackProject];
  }, [projects]);

  const selectedProject = useMemo(() => {
    return activeProjectsList.find((p) => p.project_id === selectedServiceId) || activeProjectsList[0];
  }, [activeProjectsList, selectedServiceId]);

  const filteredProjects = useMemo(() => {
    if (!serviceSearch.trim()) return activeProjectsList;
    const q = serviceSearch.toLowerCase();
    return activeProjectsList.filter(
      (p) => p.name.toLowerCase().includes(q) || p.project_id.toLowerCase().includes(q)
    );
  }, [activeProjectsList, serviceSearch]);

  useEffect(() => {
    if (selectedProject) {
      setServiceForm({
        name: selectedProject.name || '',
        environment: selectedProject.environment || 'production',
        github_repo: selectedProject.github_repo || selectedProject.github_repo_override || '',
        fallback_assignee: selectedProject.fallback_assignee || '',
        path_prefix_strip: selectedProject.path_prefix_strip || '/app/',
        window_hours: selectedProject.window_hours || 24,
        webhook_url: selectedProject.webhook_url || '',
        slack_channel_override: selectedProject.slack_channel_override || '',
        rate_limit_min: selectedProject.rate_limit_min || 120,
        automation_mode_override: selectedProject.automation_mode_override || 'inherit',
      });
    }
  }, [selectedProject?.project_id, selectedProject]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(label);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSaveFleet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    await api.updateSettings(settings);

    if (activePolicy) {
      await api.upsertPolicy({
        id: activePolicy.id,
        name: activePolicy.name,
        is_active: activePolicy.is_active,
        rule: activePolicy.rule,
      });
    }

    setSavedFleet(true);
    setTimeout(() => setSavedFleet(false), 3000);
  };

  const loadConnectors = async (projectId: string) => {
    setLoadingConnectors(true);
    try {
      const list = await api.getProjectConnectors(projectId);
      const j = list.find((c) => c.connector_type === 'jira');
      const s = list.find((c) => c.connector_type === 'slack');

      setJiraConfig(j || null);
      if (j) {
        setJiraBaseUrl(j.base_url || '');
        setJiraEmail(j.auth_identity || '');
        setJiraProjectKey(j.default_target || '');
        setJiraEnabled(j.is_enabled);
        setJiraToken('');
      } else {
        setJiraBaseUrl('');
        setJiraEmail('');
        setJiraProjectKey('');
        setJiraEnabled(true);
        setJiraToken('');
      }
      setJiraTestResult(null);

      setSlackConfig(s || null);
      if (s) {
        setSlackChannel(s.default_target || '');
        setSlackEnabled(s.is_enabled);
        setSlackToken('');
      } else {
        setSlackChannel('');
        setSlackEnabled(true);
        setSlackToken('');
      }
      setSlackTestResult(null);
    } catch (err) {
      console.error('Failed to load project connectors:', err);
    } finally {
      setLoadingConnectors(false);
    }
  };

  useEffect(() => {
    if (selectedProject?.project_id) {
      loadConnectors(selectedProject.project_id);
    }
  }, [selectedProject?.project_id]);

  const handleSaveJira = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedProject) return;
    setSavingJira(true);
    setJiraTestResult(null);
    try {
      await api.saveProjectConnector(selectedProject.project_id, 'jira', {
        is_enabled: jiraEnabled,
        base_url: jiraBaseUrl.trim() || undefined,
        auth_identity: jiraEmail.trim() || undefined,
        default_target: jiraProjectKey.trim().toUpperCase() || undefined,
        secret: jiraToken.trim() || undefined,
        auth_type: 'bot_token',
      });
      await loadConnectors(selectedProject.project_id);
      setJiraTestResult({ success: true, message: 'Jira configuration saved successfully.' });
      setTimeout(() => setJiraTestResult(null), 4000);
    } catch (err: any) {
      setJiraTestResult({ success: false, error: err.message || 'Failed to save Jira configuration.' });
    } finally {
      setSavingJira(false);
    }
  };

  const handleTestJira = async () => {
    if (!selectedProject) return;
    setTestingJira(true);
    setJiraTestResult(null);
    try {
      const res = await api.testProjectConnector(selectedProject.project_id, 'jira', {
        base_url: jiraBaseUrl.trim() || undefined,
        auth_identity: jiraEmail.trim() || undefined,
        secret: jiraToken.trim() || undefined,
        default_target: jiraProjectKey.trim() || undefined,
      });
      setJiraTestResult(res);
    } catch (err: any) {
      setJiraTestResult({ success: false, error: err.message || 'Connection test failed.' });
    } finally {
      setTestingJira(false);
    }
  };

  const handleDeleteJira = async () => {
    if (!selectedProject || !confirm('Are you sure you want to disconnect Jira Cloud for this project?')) return;
    try {
      await api.deleteProjectConnector(selectedProject.project_id, 'jira');
      await loadConnectors(selectedProject.project_id);
      setJiraTestResult({ success: true, message: 'Jira connector disconnected.' });
      setTimeout(() => setJiraTestResult(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to disconnect Jira connector.');
    }
  };

  const handleSaveSlack = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedProject) return;
    setSavingSlack(true);
    setSlackTestResult(null);
    try {
      await api.saveProjectConnector(selectedProject.project_id, 'slack', {
        is_enabled: slackEnabled,
        default_target: slackChannel.trim() || undefined,
        secret: slackToken.trim() || undefined,
        auth_type: 'bot_token',
      });
      await loadConnectors(selectedProject.project_id);
      setSlackTestResult({ success: true, message: 'Slack configuration saved successfully.' });
      setTimeout(() => setSlackTestResult(null), 4000);
    } catch (err: any) {
      setSlackTestResult({ success: false, error: err.message || 'Failed to save Slack configuration.' });
    } finally {
      setSavingSlack(false);
    }
  };

  const handleTestSlack = async () => {
    if (!selectedProject) return;
    setTestingSlack(true);
    setSlackTestResult(null);
    try {
      const res = await api.testProjectConnector(selectedProject.project_id, 'slack', {
        secret: slackToken.trim() || undefined,
        default_target: slackChannel.trim() || undefined,
      });
      setSlackTestResult(res);
    } catch (err: any) {
      setSlackTestResult({ success: false, error: err.message || 'Slack test failed.' });
    } finally {
      setTestingSlack(false);
    }
  };

  const handleDeleteSlack = async () => {
    if (!selectedProject || !confirm('Are you sure you want to disconnect Slack for this project?')) return;
    try {
      await api.deleteProjectConnector(selectedProject.project_id, 'slack');
      await loadConnectors(selectedProject.project_id);
      setSlackTestResult({ success: true, message: 'Slack connector disconnected.' });
      setTimeout(() => setSlackTestResult(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to disconnect Slack connector.');
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject) return;

    setSavingService(true);
    try {
      const updates: ProjectUpdateInput = {
        name: serviceForm.name,
        environment: serviceForm.environment,
        github_repo: serviceForm.github_repo.trim() || null,
        github_repo_override: serviceForm.github_repo.trim() || null,
        fallback_assignee: serviceForm.fallback_assignee.trim() || null,
        path_prefix_strip: serviceForm.path_prefix_strip.trim() || null,
        window_hours: Number(serviceForm.window_hours) || 24,
        webhook_url: null,
        slack_channel_override: slackChannel.trim() || null,
        rate_limit_min: Number(serviceForm.rate_limit_min) || 120,
        automation_mode_override:
          serviceForm.automation_mode_override === 'inherit' ? null : serviceForm.automation_mode_override,
      };

      await api.updateProject(selectedProject.project_id, updates);
      await refreshProjects();
      setSavedService(true);
      setTimeout(() => setSavedService(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update microservice settings');
    } finally {
      setSavingService(false);
    }
  };

  const handleModeChange = (mode: 'full_manual' | 'semi_autonomous' | 'fully_autonomous') => {
    if (!settings) return;
    setSettings({ ...settings, automation_mode: mode });
    if (activePolicy) {
      setActivePolicy({
        ...activePolicy,
        rule: {
          ...activePolicy.rule,
          default_mode: mode,
        },
      });
    }
  };

  const handleToggleRule = (ruleIndex: number) => {
    if (!activePolicy || !activePolicy.rule.rules) return;
    const updatedRules = [...activePolicy.rule.rules];
    const newRules = updatedRules.filter((_, idx) => idx !== ruleIndex);
    setActivePolicy({
      ...activePolicy,
      rule: { ...activePolicy.rule, rules: newRules },
    });
  };

  const handleAddRule = () => {
    if (!newRuleName.trim() || !activePolicy) return;
    const newRule: PolicyRule = {
      name: newRuleName.trim(),
      condition: {
        environment: newRuleEnv,
        severity: newRuleSev,
      },
      action: {
        gate1: newRuleGate1,
        gate2: newRuleGate2,
        slack_alert: newRuleSlack,
      },
    };
    const existingRules = activePolicy.rule.rules || [];
    setActivePolicy({
      ...activePolicy,
      rule: {
        ...activePolicy.rule,
        rules: [newRule, ...existingRules],
      },
    });
    setNewRuleName('');
    setShowAddRuleModal(false);
  };

  const handleDisconnectWorkspaceGitHub = async () => {
    if (!confirm('Disconnect the GitHub App installation from this workspace?')) return;
    try {
      await api.disconnectWorkspaceGitHub();
      await refreshGitHubStatus();
      setSavedService(true);
      setTimeout(() => setSavedService(false), 3000);
    } catch (err: any) {
      alert(err?.message || 'Failed to disconnect workspace GitHub');
    }
  };

  if (loading || !settings) {
    return (
      <div className="py-20 text-center text-text-muted text-xs">
        Loading settings...
      </div>
    );
  }

  const currentMode = settings.automation_mode || 'semi_autonomous';
  const edgeUrl = process.env.NEXT_PUBLIC_EDGE_GATEWAY_URL || 'https://api.meridian.example.com';
  const dsnPreview = selectedProject
    ? `https://${selectedProject.public_key}@${edgeUrl.replace(/^https?:\/\//, '')}/${selectedProject.numeric_id ?? 1}`
    : '';

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="border-b border-border-subtle pb-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-text-primary flex items-center gap-2">
                {activeTab === 'fleet' ? (
                  <Server className="w-5 h-5 text-purple-600" />
                ) : (
                  <FolderKanban className="w-5 h-5 text-purple-600" />
                )}
                <span>Settings</span>
              </h1>
              <span className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full border ${
                activeTab === 'fleet'
                  ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
                  : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20'
              }`}>
                {activeTab === 'fleet'
                  ? 'Workspace / Fleet Scope'
                  : `Service Scope: ${selectedProject?.name || selectedServiceId}`}
              </span>
            </div>
            <p className="text-xs text-text-muted mt-1">
              {activeTab === 'fleet'
                ? 'Workspace-wide automation baseline, triage rules, and system policies.'
                : 'Service-specific configuration, Sentry/Meridian SDK keys, GitHub OAuth, and Jira/Slack connectors.'}
            </p>
          </div>

          {/* Saved feedback */}
          {savedFleet && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-medium animate-fadeIn">
              <Check className="w-4 h-4" />
              Settings saved
            </div>
          )}
          {savedService && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-medium animate-fadeIn">
              <Check className="w-4 h-4" />
              Service settings saved
            </div>
          )}
        </div>

        {/* Navigation Tabs Bar — Grouped by Scope */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-surface border border-border-subtle p-1 rounded-lg shadow-2xs">
              <span className="px-2 text-[10px] font-semibold uppercase tracking-wider text-text-muted">Workspace</span>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('fleet');
                  router.push('/app/settings');
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  activeTab === 'fleet'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-text-secondary hover:text-text-primary hover:bg-hover'
                }`}
              >
                <Server className="w-3.5 h-3.5" />
                <span>Platform Fleet</span>
              </button>
            </div>

            <div className="flex items-center gap-1 bg-surface border border-border-subtle p-1 rounded-lg shadow-2xs">
              <span className="px-2 text-[10px] font-semibold uppercase tracking-wider text-text-muted">Service</span>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('service');
                  const target = selectedServiceId || (projects[0]?.project_id ?? 'checkout-service');
                  router.push(`/app/settings?project=${target}`);
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  activeTab === 'service'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-text-secondary hover:text-text-primary hover:bg-hover'
                }`}
              >
                <FolderKanban className="w-3.5 h-3.5" />
                <span>Microservices</span>
                <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
                  activeTab === 'service' ? 'bg-white/20 text-white' : 'bg-surface-raised text-text-muted'
                }`}>
                  {projects.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('connectors');
                  const target = selectedServiceId || (projects[0]?.project_id ?? 'checkout-service');
                  router.push(`/app/settings?tab=connectors&project=${target}`);
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  activeTab === 'connectors'
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'text-text-secondary hover:text-text-primary hover:bg-hover'
                }`}
              >
                <Plug className="w-3.5 h-3.5" />
                <span>Connectors (Jira &amp; Slack)</span>
                {(jiraConfig?.has_secret || slackConfig?.has_secret) && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/app/plan"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle bg-surface hover:bg-hover text-xs font-medium text-text-secondary transition-colors"
            >
              <CreditCard className="w-3.5 h-3.5 text-purple-600" />
              <span>Plan &amp; Usage</span>
              <ExternalLink className="w-3 h-3 text-text-muted" />
            </Link>
            <Link
              href="/app/outbox"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle bg-surface hover:bg-hover text-xs font-medium text-text-secondary transition-colors"
            >
              <Send className="w-3.5 h-3.5 text-purple-600" />
              <span>Outbox</span>
              <ExternalLink className="w-3 h-3 text-text-muted" />
            </Link>
            <Link
              href="/app/mcp"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle bg-surface hover:bg-hover text-xs font-medium text-text-secondary transition-colors"
            >
              <Bot className="w-3.5 h-3.5 text-purple-600" />
              <span>MCP Protocol</span>
              <ExternalLink className="w-3 h-3 text-text-muted" />
            </Link>
          </div>
        </div>
      </div>

      {/* VIEW A: MICROSERVICE SETTINGS & CONNECTORS */}
      {(activeTab === 'service' || activeTab === 'connectors') && (
        <div className="space-y-6">
          {/* Microservice Switcher Card */}
          <div className="p-4 rounded-xl border border-border-subtle bg-surface shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-text-secondary font-mono flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-purple-600" />
                <span>Selected Service</span>
              </label>
              <Link
                href="/app/projects"
                className="text-xs text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 font-medium"
              >
                <span>View all in fleet ({activeProjectsList.length})</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {/* Quick access pills + Searchable Dropdown */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {activeProjectsList.slice(0, 3).map((proj) => {
                  const isSelected = proj.project_id === (selectedProject?.project_id || selectedServiceId);
                  return (
                    <button
                      key={proj.project_id}
                      type="button"
                      onClick={() => {
                        setSelectedServiceId(proj.project_id);
                        router.push(`/app/settings?project=${proj.project_id}`);
                      }}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                        isSelected
                          ? 'border-purple-600 bg-purple-500/10 text-purple-700 dark:text-purple-300 font-semibold shadow-xs ring-1 ring-purple-600'
                          : 'border-border-subtle bg-surface-raised hover:bg-hover text-text-secondary'
                      }`}
                    >
                      <FolderKanban className={`w-3 h-3 shrink-0 ${isSelected ? 'text-purple-600' : 'text-text-muted'}`} />
                      <span>{proj.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Combobox Trigger */}
              <div className="relative flex-1">
                <button
                  type="button"
                  onClick={() => setIsServiceDropdownOpen(!isServiceDropdownOpen)}
                  className="w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg border border-border-subtle bg-surface-raised hover:bg-hover text-xs text-text-primary transition-colors text-left"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-text-muted text-[11px]">Active:</span>
                    <span className="font-semibold">{selectedProject?.name || 'Select Service'}</span>
                    <span className="font-mono text-[10px] text-text-muted px-1 rounded bg-surface border border-border-subtle">
                      {selectedProject?.project_id}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-text-muted shrink-0" />
                </button>

                {isServiceDropdownOpen && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 z-30 p-2 rounded-xl border border-border-subtle bg-surface shadow-xl space-y-2 animate-in fade-in zoom-in-95">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-text-muted absolute left-2.5 top-2.5" />
                      <input
                        type="text"
                        value={serviceSearch}
                        onChange={(e) => setServiceSearch(e.target.value)}
                        placeholder="Search services..."
                        className="w-full pl-8 pr-3 py-1.5 bg-canvas border border-border-subtle rounded-md text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-purple-600"
                        autoFocus
                      />
                    </div>

                    <div className="max-h-56 overflow-y-auto space-y-1 divide-y divide-border-subtle/30">
                      {filteredProjects.length === 0 ? (
                        <div className="py-4 text-center text-xs text-text-muted">
                          No services found
                        </div>
                      ) : (
                        filteredProjects.map((proj) => {
                          const isSelected = proj.project_id === (selectedProject?.project_id || selectedServiceId);
                          return (
                            <button
                              key={proj.project_id}
                              type="button"
                              onClick={() => {
                                setSelectedServiceId(proj.project_id);
                                setIsServiceDropdownOpen(false);
                                setServiceSearch('');
                                router.push(`/app/settings?project=${proj.project_id}`);
                              }}
                              className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-xs transition-colors ${
                                isSelected
                                  ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300 font-semibold'
                                  : 'hover:bg-hover text-text-secondary hover:text-text-primary'
                              }`}
                            >
                              <div className="flex items-center gap-2 truncate">
                                <FolderKanban className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-purple-600' : 'text-text-muted'}`} />
                                <span className="truncate">{proj.name}</span>
                                <span className="font-mono text-[10px] text-text-muted">({proj.project_id})</span>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-surface border border-border-subtle text-text-muted">
                                  {proj.environment || 'prod'}
                                </span>
                                {isSelected && <Check className="w-3.5 h-3.5 text-purple-600" />}
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {selectedProject ? (
            <form onSubmit={handleSaveService} className="space-y-6">
              {/* Connectors Scope Banner */}
              {activeTab === 'connectors' && (
                <div className="p-4 rounded-xl border border-purple-500/20 bg-purple-500/5 flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <div className="font-semibold text-text-primary">
                      Multi-Channel Outbox Connectors (Zero-Webhook Policy)
                    </div>
                    <p className="text-text-secondary leading-relaxed">
                      Configure your team&apos;s Jira Cloud and Slack workspaces for service <code className="font-mono text-purple-600 font-bold">{selectedProject.name}</code>.
                      Dispatches only occur after explicit Gate 2 human sign-off. Credentials are encrypted at rest with AES-256-GCM.
                    </p>
                  </div>
                </div>
              )}

              {/* CARD 1: REPOSITORY & GIT BLAME */}
              {activeTab === 'service' && (
                <div className="p-5 sm:p-6 rounded-xl border border-border-subtle bg-surface shadow-xs space-y-4">
                  <div className="border-b border-border-subtle pb-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                        <Github className="w-4 h-4 text-purple-600" />
                        <span>GitHub Repository &amp; Blame</span>
                      </h2>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-lg border border-border-subtle bg-surface-raised p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-semibold text-text-primary">
                          <Github className="w-4 h-4" />
                          <span>Workspace GitHub App</span>
                          {githubStatus?.connected ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                              Connected
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-surface border border-border-subtle text-text-muted">
                              Not Connected
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-text-muted">
                          {githubStatus?.connected ? (
                            <>
                              Connected as{' '}
                              <strong className="text-text-secondary">
                                {githubStatus.account_login ? `@${githubStatus.account_login}` : `Installation #${githubStatus.installation_id}`}
                              </strong>
                              {githubStatus.accessible_repo_count !== null && githubStatus.accessible_repo_count !== undefined
                                ? ` · ${githubStatus.accessible_repo_count} repos accessible`
                                : ''}
                              {githubStatus.manage_url && (
                                <>
                                  {' · '}
                                  <a
                                    href={githubStatus.manage_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-purple-500 hover:underline inline-flex items-center gap-0.5"
                                  >
                                    Manage access on GitHub
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                </>
                              )}
                            </>
                          ) : (
                            'Connect GitHub once in Microservice Settings to bind repositories across all services.'
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          href="/app/projects"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-purple-600 hover:bg-purple-700 text-white font-medium text-xs"
                        >
                          <span>Manage Microservice Repos →</span>
                        </Link>
                        {githubStatus?.connected && (
                          <button
                            type="button"
                            onClick={handleDisconnectWorkspaceGitHub}
                            className="px-2.5 py-1.5 rounded-md border border-rose-500/25 hover:bg-rose-500/10 text-rose-400 text-xs font-medium"
                          >
                            Disconnect
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-text-secondary block mb-1">
                        Bound Repository (owner/repo)
                      </label>
                      <div className="relative">
                        <Github className="w-4 h-4 absolute left-3 top-2.5 text-text-muted" />
                        <input
                          type="text"
                          value={serviceForm.github_repo}
                          onChange={(e) => setServiceForm({ ...serviceForm, github_repo: e.target.value })}
                          placeholder="e.g. acme-corp/checkout-service"
                          className="w-full pl-9 pr-3 py-2 bg-surface-raised border border-border-subtle rounded-md text-xs font-mono text-text-primary focus:outline-none focus:border-purple-600"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-text-secondary block mb-1">
                          Default Fallback Assignee
                        </label>
                        <input
                          type="text"
                          value={serviceForm.fallback_assignee}
                          onChange={(e) => setServiceForm({ ...serviceForm, fallback_assignee: e.target.value })}
                          placeholder="e.g. octocat"
                          className="w-full px-3 py-2 bg-surface-raised border border-border-subtle rounded-md text-xs font-mono text-text-primary focus:outline-none focus:border-purple-600"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-text-secondary block mb-1">
                          Path Prefix Strip
                        </label>
                        <input
                          type="text"
                          value={serviceForm.path_prefix_strip}
                          onChange={(e) => setServiceForm({ ...serviceForm, path_prefix_strip: e.target.value })}
                          placeholder="e.g. /app/ or src/"
                          className="w-full px-3 py-2 bg-surface-raised border border-border-subtle rounded-md text-xs font-mono text-text-primary focus:outline-none focus:border-purple-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-text-secondary block mb-1">
                        Blame Lookback Window (Hours)
                      </label>
                      <input
                        type="number"
                        value={serviceForm.window_hours}
                        onChange={(e) => setServiceForm({ ...serviceForm, window_hours: Number(e.target.value) })}
                        className="w-32 px-3 py-2 bg-surface-raised border border-border-subtle rounded-md text-xs font-mono text-text-primary focus:outline-none focus:border-purple-600"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* CARD 2: JIRA CLOUD INTEGRATION */}
              <div className="p-5 sm:p-6 rounded-xl border border-border-subtle bg-surface shadow-xs space-y-4">
                <div className="border-b border-border-subtle pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
                        <Ticket className="w-4 h-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                          <span>Jira Cloud Integration</span>
                          {jiraConfig?.has_secret ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                              <CheckCircle2 className="w-3 h-3" />
                              {jiraConfig.is_enabled ? 'Connected' : 'Disabled'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-text-muted/10 text-text-muted border border-border-subtle">
                              <Circle className="w-2.5 h-2.5 fill-text-muted/30" />
                              Not Configured
                            </span>
                          )}
                        </h2>
                        <p className="text-xs text-text-muted mt-0.5">
                          Jira Bot Token / OAuth &bull; Automated ADF issue authoring &amp; JQL deduplication (Zero Webhooks)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-auto">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-text-secondary">
                        <input
                          type="checkbox"
                          checked={jiraEnabled}
                          onChange={(e) => setJiraEnabled(e.target.checked)}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-border-subtle"
                        />
                        <span>Enabled</span>
                      </label>
                      {jiraConfig?.has_secret && (
                        <button
                          type="button"
                          onClick={handleDeleteJira}
                          className="text-xs text-rose-500 hover:text-rose-600 flex items-center gap-1 hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Disconnect</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-text-secondary block mb-1">
                        Atlassian Instance URL
                      </label>
                      <input
                        type="url"
                        value={jiraBaseUrl}
                        onChange={(e) => setJiraBaseUrl(e.target.value)}
                        placeholder="https://your-company.atlassian.net"
                        className="w-full px-3 py-2 bg-surface-raised border border-border-subtle rounded-md text-xs font-mono text-text-primary focus:outline-none focus:border-blue-600"
                      />
                      <span className="text-[11px] text-text-muted mt-0.5 block">
                        Base URL of your Atlassian Cloud organization
                      </span>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-text-secondary block mb-1">
                        Service Account / Bot Email
                      </label>
                      <input
                        type="email"
                        value={jiraEmail}
                        onChange={(e) => setJiraEmail(e.target.value)}
                        placeholder="automation-bot@your-company.com"
                        className="w-full px-3 py-2 bg-surface-raised border border-border-subtle rounded-md text-xs font-mono text-text-primary focus:outline-none focus:border-blue-600"
                      />
                      <span className="text-[11px] text-text-muted mt-0.5 block">
                        Account email used for Basic Auth or OAuth identity
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-text-secondary">
                          Jira API Token / Secret
                        </label>
                        {jiraConfig?.has_secret && !jiraToken && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                            <Lock className="w-3 h-3" /> Encrypted in DB
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          type={showJiraToken ? 'text' : 'password'}
                          value={jiraToken}
                          onChange={(e) => setJiraToken(e.target.value)}
                          placeholder={jiraConfig?.has_secret ? '•••••••••••••••• (Leave blank to keep existing)' : 'Atlassian API token'}
                          className="w-full pl-3 pr-10 py-2 bg-surface-raised border border-border-subtle rounded-md text-xs font-mono text-text-primary focus:outline-none focus:border-blue-600"
                        />
                        <button
                          type="button"
                          onClick={() => setShowJiraToken(!showJiraToken)}
                          className="absolute right-2.5 top-2.5 text-text-muted hover:text-text-primary"
                        >
                          {showJiraToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-text-secondary block mb-1">
                        Default Jira Project Key
                      </label>
                      <input
                        type="text"
                        value={jiraProjectKey}
                        onChange={(e) => setJiraProjectKey(e.target.value.toUpperCase())}
                        placeholder="e.g. SRE, OPS, or ENG"
                        className="w-full px-3 py-2 bg-surface-raised border border-border-subtle rounded-md text-xs font-mono uppercase text-text-primary focus:outline-none focus:border-blue-600"
                      />
                      <span className="text-[11px] text-text-muted mt-0.5 block">
                        Target Jira project where Gate 2 approved tickets are dispatched
                      </span>
                    </div>
                  </div>

                  {jiraTestResult && (
                    <div
                      className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 ${
                        jiraTestResult.success
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {jiraTestResult.success ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                      )}
                      <div>
                        <div className="font-semibold">
                          {jiraTestResult.success ? 'Verification Succeeded' : 'Verification Failed'}
                        </div>
                        <div className="text-[11px] mt-0.5 font-mono">
                          {jiraTestResult.message || jiraTestResult.error || JSON.stringify(jiraTestResult)}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle/50">
                    <button
                      type="button"
                      onClick={handleTestJira}
                      disabled={testingJira || (!jiraToken && !jiraConfig?.has_secret)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface border border-border-subtle hover:bg-hover text-xs font-medium text-text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {testingJira ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                      ) : (
                        <Plug className="w-3.5 h-3.5 text-blue-600" />
                      )}
                      <span>{testingJira ? 'Testing Connection...' : 'Test Jira Connection'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveJira}
                      disabled={savingJira}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shadow-xs disabled:opacity-50 transition-colors"
                    >
                      {savingJira ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Save className="w-3.5 h-3.5" />
                      )}
                      <span>{savingJira ? 'Saving Jira...' : 'Save Jira Settings'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* CARD 3: SLACK NOTIFICATIONS INTEGRATION */}
              <div className="p-5 sm:p-6 rounded-xl border border-border-subtle bg-surface shadow-xs space-y-4">
                <div className="border-b border-border-subtle pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                          <span>Slack Notifications Integration</span>
                          {slackConfig?.has_secret ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                              <CheckCircle2 className="w-3 h-3" />
                              {slackConfig.is_enabled ? 'Connected' : 'Disabled'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-text-muted/10 text-text-muted border border-border-subtle">
                              <Circle className="w-2.5 h-2.5 fill-text-muted/30" />
                              Not Configured
                            </span>
                          )}
                        </h2>
                        <p className="text-xs text-text-muted mt-0.5">
                          Slack Bot User OAuth Token &bull; Block Kit notifications &amp; thread replies (Zero Webhooks)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-auto">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-text-secondary">
                        <input
                          type="checkbox"
                          checked={slackEnabled}
                          onChange={(e) => setSlackEnabled(e.target.checked)}
                          className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-border-subtle"
                        />
                        <span>Enabled</span>
                      </label>
                      {slackConfig?.has_secret && (
                        <button
                          type="button"
                          onClick={handleDeleteSlack}
                          className="text-xs text-rose-500 hover:text-rose-600 flex items-center gap-1 hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Disconnect</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-text-secondary">
                          Bot User OAuth Token
                        </label>
                        {slackConfig?.has_secret && !slackToken && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-mono">
                            <Lock className="w-3 h-3" /> Encrypted in DB
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          type={showSlackToken ? 'text' : 'password'}
                          value={slackToken}
                          onChange={(e) => setSlackToken(e.target.value)}
                          placeholder={slackConfig?.has_secret ? '•••••••••••••••• (Leave blank to keep existing)' : 'xoxb-your-bot-token'}
                          className="w-full pl-3 pr-10 py-2 bg-surface-raised border border-border-subtle rounded-md text-xs font-mono text-text-primary focus:outline-none focus:border-emerald-600"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSlackToken(!showSlackToken)}
                          className="absolute right-2.5 top-2.5 text-text-muted hover:text-text-primary"
                        >
                          {showSlackToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      <span className="text-[11px] text-text-muted mt-0.5 block">
                        Must start with <code className="font-mono text-[10px] bg-surface-raised px-1 py-0.5 rounded">xoxb-</code> with scopes: <code className="font-mono text-[10px]">chat:write</code>, <code className="font-mono text-[10px]">channels:read</code>
                      </span>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-text-secondary block mb-1">
                        Default Alert Channel
                      </label>
                      <div className="relative">
                        <Hash className="w-4 h-4 absolute left-3 top-2.5 text-text-muted" />
                        <input
                          type="text"
                          value={slackChannel}
                          onChange={(e) => {
                            setSlackChannel(e.target.value);
                            setServiceForm({ ...serviceForm, slack_channel_override: e.target.value });
                          }}
                          placeholder="#alerts-checkout or C0812345678"
                          className="w-full pl-9 pr-3 py-2 bg-surface-raised border border-border-subtle rounded-md text-xs font-mono text-text-primary focus:outline-none focus:border-emerald-600"
                        />
                      </div>
                      <span className="text-[11px] text-text-muted mt-0.5 block">
                        Channel name or Slack Channel ID where incident alerts post
                      </span>
                    </div>
                  </div>

                  {slackTestResult && (
                    <div
                      className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 ${
                        slackTestResult.success
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {slackTestResult.success ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                      )}
                      <div>
                        <div className="font-semibold">
                          {slackTestResult.success ? 'Ping Succeeded' : 'Ping Failed'}
                        </div>
                        <div className="text-[11px] mt-0.5 font-mono">
                          {slackTestResult.message || slackTestResult.error || JSON.stringify(slackTestResult)}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-subtle/50">
                    <button
                      type="button"
                      onClick={handleTestSlack}
                      disabled={testingSlack || (!slackToken && !slackConfig?.has_secret)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface border border-border-subtle hover:bg-hover text-xs font-medium text-text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {testingSlack ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                      ) : (
                        <Send className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                      <span>{testingSlack ? 'Pinging Slack...' : 'Send Test Slack Ping'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveSlack}
                      disabled={savingSlack}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium shadow-xs disabled:opacity-50 transition-colors"
                    >
                      {savingSlack ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Save className="w-3.5 h-3.5" />
                      )}
                      <span>{savingSlack ? 'Saving Slack...' : 'Save Slack Settings'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* CARD 4: TELEMETRY KEYS & DSN (Service Tab Only) */}
              {activeTab === 'service' && (
                <>
                  <div className="p-5 sm:p-6 rounded-xl border border-border-subtle bg-surface shadow-xs space-y-4">
                    <div className="border-b border-border-subtle pb-3">
                      <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                        <Key className="w-4 h-4 text-purple-600" />
                        <span>Telemetry Ingestion DSN</span>
                      </h2>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-semibold text-text-secondary block mb-1">
                          Sentry SDK Compatible DSN
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            readOnly
                            value={dsnPreview}
                            className="w-full px-3 py-2 bg-surface-raised border border-border-subtle rounded-md text-xs font-mono text-text-muted select-all"
                          />
                          <button
                            type="button"
                            onClick={() => handleCopy(dsnPreview, 'dsn')}
                            className="px-3 py-2 rounded-md bg-surface border border-border-subtle hover:bg-hover text-xs font-medium flex items-center gap-1.5 shrink-0"
                          >
                            {copiedKey === 'dsn' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-text-muted" />}
                            <span>{copiedKey === 'dsn' ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-semibold text-text-secondary block mb-1">
                            Environment
                          </label>
                          <select
                            value={serviceForm.environment}
                            onChange={(e) => setServiceForm({ ...serviceForm, environment: e.target.value })}
                            className="w-full px-3 py-2 bg-surface-raised border border-border-subtle rounded-md text-xs text-text-primary focus:outline-none focus:border-purple-600"
                          >
                            <option value="production">production</option>
                            <option value="staging">staging</option>
                            <option value="development">development</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-text-secondary block mb-1">
                            Rate Limit (Events / Minute)
                          </label>
                          <input
                            type="number"
                            value={serviceForm.rate_limit_min}
                            onChange={(e) => setServiceForm({ ...serviceForm, rate_limit_min: Number(e.target.value) })}
                            className="w-full px-3 py-2 bg-surface-raised border border-border-subtle rounded-md text-xs font-mono text-text-primary focus:outline-none focus:border-purple-600"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-text-secondary block mb-1">
                          Triage Policy
                        </label>
                        <select
                          value={serviceForm.automation_mode_override}
                          onChange={(e) => setServiceForm({ ...serviceForm, automation_mode_override: e.target.value })}
                          className="w-full sm:w-80 px-3 py-2 bg-surface-raised border border-border-subtle rounded-md text-xs text-text-primary focus:outline-none focus:border-purple-600"
                        >
                          <option value="inherit">Inherit Fleet Default ({currentMode})</option>
                          <option value="full_manual">Manual Approval (Require human review for all gates)</option>
                          <option value="semi_autonomous">Semi-Autonomous (Auto AI analysis, human review before publish)</option>
                          <option value="fully_autonomous">Fully Autonomous (Auto publish verified critical issues)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Submit */}
                  <div className="flex justify-end pt-2">
                    <Button type="submit" variant="primary" disabled={savingService} className="gap-2 shadow-xs">
                      <Save className="w-4 h-4" />
                      <span>{savingService ? 'Saving...' : 'Save Settings'}</span>
                    </Button>
                  </div>
                </>
              )}
            </form>
          ) : (
            <div className="p-8 text-center text-text-muted border border-border-subtle rounded-xl bg-surface">
              No microservice selected.
            </div>
          )}
        </div>
      )}

      {/* VIEW B: PLATFORM FLEET SETTINGS */}
      {activeTab === 'fleet' && (
        <form onSubmit={handleSaveFleet} className="space-y-6">
          {/* SECTION 1: TRIAGE POLICY */}
          <div className="p-5 sm:p-6 rounded-xl border border-border-subtle bg-surface shadow-xs space-y-4">
            <div className="border-b border-border-subtle pb-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-purple-600" />
                  <span>Autonomous Dual-Gate Triage Policy</span>
                </h2>
                <span className="font-mono text-[10px] font-bold text-purple-600 uppercase px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/20">
                  Fleet Default
                </span>
              </div>
              <p className="text-xs text-text-muted mt-0.5">
                Controls how incoming errors advance through Gate 1 (AI Analysis) and Gate 2 (Issue Publishing).
              </p>
            </div>

            {/* 3 Modes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div
                onClick={() => handleModeChange('full_manual')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  currentMode === 'full_manual'
                    ? 'border-purple-600 bg-surface shadow-xs ring-2 ring-purple-600'
                    : 'border-border-subtle bg-surface-raised hover:bg-hover'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-xs text-text-primary">Manual Approval</span>
                  {currentMode === 'full_manual' && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-600 text-white font-mono uppercase">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-text-muted leading-relaxed">
                  Holds crashes at Gate 1. Requires manual operator approval before AI analysis and publication.
                </p>
              </div>

              <div
                onClick={() => handleModeChange('semi_autonomous')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  currentMode === 'semi_autonomous'
                    ? 'border-purple-600 bg-surface shadow-xs ring-2 ring-purple-600'
                    : 'border-border-subtle bg-surface-raised hover:bg-hover'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-xs text-text-primary">Auto-AI Analysis</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-purple-600 text-white font-mono uppercase">
                      Recommended
                    </span>
                  </div>
                  {currentMode === 'semi_autonomous' && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-600 text-white font-mono uppercase">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-text-muted leading-relaxed">
                  Automatically dispatches AI root-cause analysis. Drafted issues pause at Gate 2 for human review before publishing.
                </p>
              </div>

              <div
                onClick={() => handleModeChange('fully_autonomous')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  currentMode === 'fully_autonomous'
                    ? 'border-purple-600 bg-surface shadow-xs ring-2 ring-purple-600'
                    : 'border-border-subtle bg-surface-raised hover:bg-hover'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-xs text-text-primary">Fully Autonomous</span>
                  {currentMode === 'fully_autonomous' && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-purple-600 text-white font-mono uppercase">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-text-muted leading-relaxed">
                  Auto-dispatches AI analysis. High-confidence regressions (&ge;90%) auto-publish directly to GitHub.
                </p>
              </div>
            </div>

            {/* Custom Auto-Dispatch Rules */}
            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold text-text-primary flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    <span>Auto-Dispatch Override Rules</span>
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAddRuleModal(true)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded border border-border-subtle bg-surface hover:bg-hover text-xs font-medium text-text-primary transition-colors shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Rule</span>
                </button>
              </div>

              <div className="space-y-2">
                {activePolicy?.rule.rules && activePolicy.rule.rules.length > 0 ? (
                  activePolicy.rule.rules.map((rule, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg border border-border-subtle bg-surface-raised/40 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-text-primary truncate">{rule.name}</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-surface border border-border-subtle text-text-secondary">
                            {rule.condition.environment || 'any env'} • {rule.condition.severity || 'any sev'}
                          </span>
                        </div>
                        <div className="text-[11px] text-text-muted font-mono flex items-center gap-2">
                          <span>Gate 1: <strong>{rule.action.gate1 || 'auto_approve'}</strong></span>
                          <span>•</span>
                          <span>Gate 2: <strong>{rule.action.gate2 || 'require_manual'}</strong></span>
                          {rule.action.slack_alert && (
                            <>
                              <span>•</span>
                              <span className="text-emerald-600 font-medium">Slack Alert</span>
                            </>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleRule(idx)}
                        className="p-1 rounded text-text-muted hover:text-red-500 transition-colors"
                        title="Remove rule"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="p-3 rounded-lg border border-border-subtle text-center text-xs text-text-muted bg-surface-raised/20">
                    No custom rules configured. Using default policy.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 2: DETERMINISTIC SEVERITY RULES */}
          <div className="p-5 sm:p-6 rounded-xl border border-border-subtle bg-surface shadow-xs space-y-4">
            <div className="border-b border-border-subtle pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-purple-600" />
                    <span>Deterministic Severity Rules</span>
                  </h2>
                  <Link
                    href="/docs"
                    target="_blank"
                    rel="noreferrer"
                    title="View documentation"
                    className="text-text-muted hover:text-purple-600 transition-colors inline-flex items-center gap-1 text-[11px]"
                  >
                    <HelpCircle className="w-4 h-4" />
                  </Link>
                </div>
              </div>
              <p className="text-xs text-text-muted mt-0.5">
                Thresholds for automated P1 and P2 priority classification.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-surface-raised/40 border border-border-subtle rounded-lg space-y-1">
                <span className="font-semibold text-red-500 block">P1 Users Threshold</span>
                <input
                  type="number"
                  value={settings.p1_users}
                  onChange={(e) => setSettings({ ...settings, p1_users: Number(e.target.value) })}
                  className="w-full bg-surface border border-border-subtle rounded px-2.5 py-1.5 text-text-primary font-mono text-xs focus:outline-none focus:border-purple-500"
                />
                <span className="text-[10px] text-text-muted block">&ge; 50 users</span>
              </div>

              <div className="p-3 bg-surface-raised/40 border border-border-subtle rounded-lg space-y-1">
                <span className="font-semibold text-red-500 block">P1 Events Threshold</span>
                <input
                  type="number"
                  value={settings.p1_events}
                  onChange={(e) => setSettings({ ...settings, p1_events: Number(e.target.value) })}
                  className="w-full bg-surface border border-border-subtle rounded px-2.5 py-1.5 text-text-primary font-mono text-xs focus:outline-none focus:border-purple-500"
                />
                <span className="text-[10px] text-text-muted block">&ge; 100 events</span>
              </div>

              <div className="p-3 bg-surface-raised/40 border border-border-subtle rounded-lg space-y-1">
                <span className="font-semibold text-amber-500 block">P2 Users Threshold</span>
                <input
                  type="number"
                  value={settings.p2_users}
                  onChange={(e) => setSettings({ ...settings, p2_users: Number(e.target.value) })}
                  className="w-full bg-surface border border-border-subtle rounded px-2.5 py-1.5 text-text-primary font-mono text-xs focus:outline-none focus:border-purple-500"
                />
                <span className="text-[10px] text-text-muted block">&ge; 10 users</span>
              </div>

              <div className="p-3 bg-surface-raised/40 border border-border-subtle rounded-lg space-y-1">
                <span className="font-semibold text-amber-500 block">P2 Events Threshold</span>
                <input
                  type="number"
                  value={settings.p2_events}
                  onChange={(e) => setSettings({ ...settings, p2_events: Number(e.target.value) })}
                  className="w-full bg-surface border border-border-subtle rounded px-2.5 py-1.5 text-text-primary font-mono text-xs focus:outline-none focus:border-purple-500"
                />
                <span className="text-[10px] text-text-muted block">&ge; 20 events</span>
              </div>
            </div>
          </div>

          {/* Save Bar */}
          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" className="gap-2 shadow-xs">
              <Save className="w-4 h-4" />
              <span>Save Fleet Settings</span>
            </Button>
          </div>
        </form>
      )}

      {/* Add Rule Modal */}
      {showAddRuleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md rounded-xl border border-border-subtle bg-surface p-5 shadow-2xl space-y-4">
            <div className="border-b border-border-subtle pb-3">
              <h3 className="font-semibold text-sm text-text-primary">Add Auto-Dispatch Rule</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-text-secondary block mb-1">Rule Name</label>
                <input
                  type="text"
                  value={newRuleName}
                  onChange={(e) => setNewRuleName(e.target.value)}
                  placeholder="e.g. Critical Payments Escalation"
                  className="w-full px-3 py-1.5 bg-surface-raised border border-border-subtle rounded-md text-text-primary focus:outline-none focus:border-purple-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-text-secondary block mb-1">Environment</label>
                  <select
                    value={newRuleEnv}
                    onChange={(e) => setNewRuleEnv(e.target.value)}
                    className="w-full px-3 py-1.5 bg-surface-raised border border-border-subtle rounded-md text-text-primary focus:outline-none focus:border-purple-600"
                  >
                    <option value="production">production</option>
                    <option value="staging">staging</option>
                    <option value="development">development</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-text-secondary block mb-1">Severity</label>
                  <select
                    value={newRuleSev}
                    onChange={(e) => setNewRuleSev(e.target.value)}
                    className="w-full px-3 py-1.5 bg-surface-raised border border-border-subtle rounded-md text-text-primary focus:outline-none focus:border-purple-600"
                  >
                    <option value="P1-Critical">P1-Critical</option>
                    <option value="P2-High">P2-High</option>
                    <option value="P3-Medium">P3-Medium</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-text-secondary block mb-1">Gate 1 (Ingest)</label>
                  <select
                    value={newRuleGate1}
                    onChange={(e) => setNewRuleGate1(e.target.value as any)}
                    className="w-full px-3 py-1.5 bg-surface-raised border border-border-subtle rounded-md text-text-primary focus:outline-none focus:border-purple-600"
                  >
                    <option value="auto_approve">auto_approve</option>
                    <option value="require_manual">require_manual</option>
                    <option value="auto_dismiss">auto_dismiss</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-text-secondary block mb-1">Gate 2 (Draft)</label>
                  <select
                    value={newRuleGate2}
                    onChange={(e) => setNewRuleGate2(e.target.value as any)}
                    className="w-full px-3 py-1.5 bg-surface-raised border border-border-subtle rounded-md text-text-primary focus:outline-none focus:border-purple-600"
                  >
                    <option value="require_manual">require_manual</option>
                    <option value="auto_publish">auto_publish</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={newRuleSlack}
                  onChange={(e) => setNewRuleSlack(e.target.checked)}
                  className="rounded border-border-subtle text-purple-600"
                />
                <span className="text-text-secondary">Dispatch Slack notification alert</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-border-subtle">
              <button
                type="button"
                onClick={() => setShowAddRuleModal(false)}
                className="px-3 py-1.5 rounded-md border border-border-subtle text-xs text-text-muted hover:text-text-primary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddRule}
                disabled={!newRuleName.trim()}
                className="px-3.5 py-1.5 rounded-md bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-xs"
              >
                Add Rule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-text-muted text-xs">
          Loading settings...
        </div>
      }
    >
      <SettingsContent />
    </Suspense>
  );
}
