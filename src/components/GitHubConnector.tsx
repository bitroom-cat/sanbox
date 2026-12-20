'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Github,
  ExternalLink,
  RefreshCw,
  Search,
  Lock,
  Globe,
  GitBranch,
  AlertTriangle,
  CheckCircle2,
  Unlink,
  ArrowRightLeft,
} from 'lucide-react';
import { api, Project, GitHubRepo, GitHubWorkspaceStatus } from '@/lib/api';
import { useWorkspace } from '@/context/WorkspaceContext';

const PENDING_KEY = 'pending_github_project_id';
const OAUTH_RESULT_KEY = 'meridian_github_oauth_result';
const PENDING_TTL_MS = 15 * 60 * 1000;
const OAUTH_COOLDOWN_MS = 10 * 1000;

const _inFlightOAuthCallbacks = new Map<string, Promise<void>>();
const _recentOAuthCallbacks = new Map<string, number>();

export function runOAuthCallbackOnce(
  projectId: string,
  installationId: string,
  fn: () => Promise<void>
): Promise<void> {
  const key = `${projectId}:${installationId}`;
  clearPendingGitHubProject();
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(OAUTH_RESULT_KEY);
    } catch {
      // ignore
    }
  }
  const existing = _inFlightOAuthCallbacks.get(key);
  if (existing) return existing;

  const lastDone = _recentOAuthCallbacks.get(key);
  if (lastDone && Date.now() - lastDone < OAUTH_COOLDOWN_MS) {
    return Promise.resolve();
  }

  const p = fn().finally(() => {
    _inFlightOAuthCallbacks.delete(key);
    _recentOAuthCallbacks.set(key, Date.now());
  });
  _inFlightOAuthCallbacks.set(key, p);
  return p;
}

export function savePendingGitHubProject(projectId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      PENDING_KEY,
      JSON.stringify({ projectId, expiresAt: Date.now() + PENDING_TTL_MS })
    );
  } catch {
    // ignore storage errors
  }
}

export function readPendingGitHubProject(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    if (raw.startsWith('{')) {
      const parsed = JSON.parse(raw);
      if (!parsed?.projectId || (parsed.expiresAt && Date.now() > Number(parsed.expiresAt))) {
        localStorage.removeItem(PENDING_KEY);
        return null;
      }
      return String(parsed.projectId);
    }
    return raw;
  } catch {
    return null;
  }
}

export function clearPendingGitHubProject(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch {
    // ignore
  }
}

interface GitHubConnectorProps {
  project: Project;
  onUpdated?: (updatedProject: Project) => void | Promise<void>;
  compact?: boolean;
}

export function GitHubConnector({ project, onUpdated, compact = false }: GitHubConnectorProps) {
  const { githubStatus, refreshGitHubStatus, refreshProjects } = useWorkspace();

  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [liveStatus, setLiveStatus] = useState<GitHubWorkspaceStatus | null>(null);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [bindingRepo, setBindingRepo] = useState<string | null>(null);
  const [unbinding, setUnbinding] = useState(false);
  const [startingOAuth, setStartingOAuth] = useState(false);
  const [changingRepo, setChangingRepo] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [errorState, setErrorState] = useState<{
    message: string;
    code?: string;
  } | null>(null);

  const effectiveStatus = liveStatus || githubStatus;
  const effectiveInstallationId =
    project.github_installation_id || effectiveStatus?.installation_id || null;
  const isWorkspaceConnected = Boolean(effectiveStatus?.connected || effectiveInstallationId);
  const isRepoBound = Boolean(project.github_repo);
  const manageUrl =
    effectiveStatus?.manage_url ||
    (effectiveInstallationId ? `https://github.com/settings/installations/${effectiveInstallationId}` : null);

  const fetchRepos = useCallback(
    async (instIdOverride?: string) => {
      setLoadingRepos(true);
      setErrorState(null);
      try {
        const res = await api.getGitHubRepos(
          project.project_id,
          instIdOverride || effectiveInstallationId || undefined
        );
        setRepos(res.repositories);
        setTotalCount(res.totalCount);
        if (res.installation) {
          setLiveStatus({
            connected: true,
            installation_id: res.installation.installation_id,
            account_login: res.installation.account_login,
            repository_selection: res.installation.repository_selection,
            manage_url: res.installation.manage_url,
            accessible_repo_count: res.installation.accessible_repo_count,
          });
        }
        await refreshGitHubStatus();
      } catch (err: any) {
        setErrorState({
          message: err?.message || 'Could not fetch accessible repositories from GitHub.',
          code: err?.code,
        });
      } finally {
        setLoadingRepos(false);
      }
    },
    [project.project_id, effectiveInstallationId, refreshGitHubStatus]
  );

  // Auto-load repo list when workspace is connected and repo is unbound (or user clicked Change Repo)
  useEffect(() => {
    if (isWorkspaceConnected && (!isRepoBound || changingRepo) && repos.length === 0 && !loadingRepos && !errorState) {
      fetchRepos();
    }
  }, [isWorkspaceConnected, isRepoBound, changingRepo, repos.length, loadingRepos, errorState, fetchRepos]);

  const handleBindRepo = async (repo: GitHubRepo) => {
    const instId = effectiveInstallationId;
    if (!instId) {
      setErrorState({ message: 'No GitHub installation found. Please connect GitHub first.' });
      return;
    }
    setBindingRepo(repo.full_name);
    setErrorState(null);
    try {
      const updated = await api.connectGitHubRepo(
        project.project_id,
        instId,
        repo.full_name,
        repo.owner || project.fallback_assignee || ''
      );
      setChangingRepo(false);
      await Promise.all([refreshProjects(), refreshGitHubStatus()]);
      if (onUpdated) await onUpdated(updated);
    } catch (err: any) {
      setErrorState({
        message: err?.message || `Failed to bind ${repo.full_name}`,
        code: err?.code,
      });
    } finally {
      setBindingRepo(null);
    }
  };

  const handleUnbindRepo = async () => {
    setUnbinding(true);
    setErrorState(null);
    try {
      const updated = await api.disconnectGitHubRepo(project.project_id);
      setChangingRepo(false);
      await refreshProjects();
      if (onUpdated) await onUpdated(updated);
    } catch (err: any) {
      setErrorState({ message: err?.message || 'Failed to unbind repository' });
    } finally {
      setUnbinding(false);
    }
  };

  const handleStartOAuth = async () => {
    setStartingOAuth(true);
    setErrorState(null);
    try {
      savePendingGitHubProject(project.project_id);
      const data = await api.getGitHubInstallUrl(project.project_id);
      if (!data?.install_url) {
        throw new Error('No install URL returned by backend');
      }
      const popup = window.open(
        data.install_url,
        'github-oauth',
        'popup,width=640,height=760,menubar=no,toolbar=no,status=no'
      );
      if (!popup) {
        window.location.href = data.install_url;
      } else {
        setStartingOAuth(false);
      }
    } catch (err: any) {
      setErrorState({ message: err?.message || 'Failed to start GitHub App authorization' });
      setStartingOAuth(false);
    }
  };

  // Listen for popup completion targeted at this project
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleComplete = async (targetProjectId: string, installationId: string) => {
      if (targetProjectId !== project.project_id) return;
      await runOAuthCallbackOnce(targetProjectId, installationId, async () => {
        setStartingOAuth(false);
        await fetchRepos(installationId);
      });
    };

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (data?.type === 'meridian-github-oauth' && data.installationId && data.projectId) {
        handleComplete(String(data.projectId), String(data.installationId));
      }
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key !== OAUTH_RESULT_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue);
        if (parsed?.installationId && parsed?.projectId) {
          localStorage.removeItem(OAUTH_RESULT_KEY);
          handleComplete(String(parsed.projectId), String(parsed.installationId));
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener('message', onMessage);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('storage', onStorage);
    };
  }, [project.project_id, fetchRepos]);

  const boundRepoMeta = useMemo(
    () => repos.find((r) => r.full_name === project.github_repo) || null,
    [repos, project.github_repo]
  );

  const filteredRepos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return repos;
    return repos.filter(
      (r) =>
        r.full_name.toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q)
    );
  }, [repos, searchQuery]);

  const displayCount = totalCount ?? effectiveStatus?.accessible_repo_count ?? repos.length;
  const accountLabel = effectiveStatus?.account_login
    ? `@${effectiveStatus.account_login}`
    : effectiveInstallationId
      ? `Installation #${effectiveInstallationId}`
      : 'GitHub App';

  // STATE 4: Error / Revoked / 502 recovery banner
  if (errorState) {
    return (
      <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5 space-y-2.5 text-xs">
        <div className="flex items-start gap-2 text-rose-400">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="font-semibold">
              {errorState.code === 'github_installation_revoked'
                ? 'GitHub App installation was revoked or is no longer accessible'
                : 'GitHub connection error'}
            </div>
            <div className="text-rose-300/90 text-[11px]">{errorState.message}</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => fetchRepos()}
            disabled={loadingRepos}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-surface border border-border-strong hover:bg-hover text-text-primary font-medium"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingRepos ? 'animate-spin' : ''}`} />
            Retry
          </button>
          {manageUrl && (
            <a
              href={manageUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-surface border border-border-subtle hover:bg-hover text-text-secondary"
            >
              Manage access on GitHub
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <button
            type="button"
            onClick={handleStartOAuth}
            disabled={startingOAuth}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-purple-600 hover:bg-purple-700 text-white font-medium"
          >
            <Github className="w-3.5 h-3.5" />
            Reconnect GitHub
          </button>
        </div>
      </div>
    );
  }

  // STATE 1: Not Connected
  if (!isWorkspaceConnected) {
    return (
      <div className={`rounded-lg border border-border-subtle bg-surface-raised ${compact ? 'p-3' : 'p-4'} space-y-2.5 text-xs`}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Github className="w-4 h-4 text-text-primary" />
            <div>
              <div className="font-semibold text-text-primary">GitHub Repository</div>
              <div className="text-[11px] text-text-muted">
                Connect your GitHub App once for this workspace, then bind any microservice in 1 click.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleStartOAuth}
            disabled={startingOAuth}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-purple-600 hover:bg-purple-700 text-white font-medium shrink-0 disabled:opacity-50"
          >
            <Github className="w-3.5 h-3.5" />
            {startingOAuth ? 'Opening GitHub...' : 'Connect GitHub'}
          </button>
        </div>
      </div>
    );
  }

  // STATE 3: Connected — Repo Bound (and not currently changing repo)
  if (isRepoBound && !changingRepo) {
    return (
      <div className={`rounded-lg border border-emerald-500/25 bg-emerald-500/5 ${compact ? 'p-3' : 'p-3.5'} space-y-2.5 text-xs`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-mono font-semibold text-text-primary truncate">{project.github_repo}</span>
            {boundRepoMeta && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-surface border border-border-subtle text-text-secondary">
                {boundRepoMeta.private ? <Lock className="w-2.5 h-2.5" /> : <Globe className="w-2.5 h-2.5" />}
                {boundRepoMeta.private ? 'Private' : 'Public'}
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-surface border border-border-subtle text-text-muted font-mono">
              <GitBranch className="w-2.5 h-2.5" />
              {boundRepoMeta?.default_branch || 'main'}
            </span>
          </div>
          <span className="text-[11px] text-text-muted">
            Connected as <strong className="text-text-secondary">{accountLabel}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => {
              setChangingRepo(true);
              if (repos.length === 0) fetchRepos();
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface border border-border-subtle hover:bg-hover text-text-primary font-medium"
          >
            <ArrowRightLeft className="w-3 h-3" />
            Change Repo
          </button>
          {manageUrl && (
            <a
              href={manageUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface border border-border-subtle hover:bg-hover text-text-secondary"
            >
              Manage access on GitHub
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <button
            type="button"
            onClick={handleUnbindRepo}
            disabled={unbinding}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-rose-500/25 hover:bg-rose-500/10 text-rose-400 font-medium disabled:opacity-50"
          >
            <Unlink className="w-3 h-3" />
            {unbinding ? 'Unbinding...' : 'Unbind'}
          </button>
        </div>
      </div>
    );
  }

  // STATE 2: Connected — Repo Not Bound (or changing repo)
  return (
    <div className={`rounded-lg border border-border-subtle bg-surface-raised ${compact ? 'p-3' : 'p-3.5'} space-y-2.5 text-xs`}>
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border-subtle">
        <div className="flex items-center gap-1.5 text-[11px] text-text-secondary">
          <Github className="w-3.5 h-3.5 text-emerald-400" />
          <span>
            Connected as <strong className="text-text-primary">{accountLabel}</strong>
            {displayCount !== null && displayCount !== undefined ? ` · ${displayCount} repos accessible` : ''}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {manageUrl && (
            <a
              href={manageUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-purple-400 hover:underline"
            >
              Manage access on GitHub
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
          <button
            type="button"
            onClick={() => fetchRepos()}
            disabled={loadingRepos}
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-border-subtle bg-surface hover:bg-hover text-[11px] text-text-secondary"
            title="Refresh repository list"
          >
            <RefreshCw className={`w-3 h-3 ${loadingRepos ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          {changingRepo && (
            <button
              type="button"
              onClick={() => setChangingRepo(false)}
              className="text-[11px] text-text-muted hover:text-text-primary"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="relative">
        <Search className="w-3.5 h-3.5 text-text-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search accessible repositories (owner/repo)..."
          className="w-full pl-8 pr-3 py-1.5 rounded-md border border-border-subtle bg-surface text-text-primary text-xs focus:outline-none focus:border-purple-500"
        />
      </div>

      {loadingRepos ? (
        <div className="py-4 text-center text-[11px] text-text-muted">Loading repositories from GitHub...</div>
      ) : filteredRepos.length === 0 ? (
        <div className="py-4 text-center text-[11px] text-text-muted space-y-1.5">
          <div>No matching repositories found.</div>
          {manageUrl && (
            <a
              href={manageUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-purple-400 hover:underline"
            >
              Grant repository access on GitHub
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      ) : (
        <div className="max-h-48 overflow-y-auto divide-y divide-border-subtle rounded-md border border-border-subtle bg-surface">
          {filteredRepos.map((repo) => (
            <div
              key={repo.id}
              className="flex items-center justify-between gap-2 px-2.5 py-2 hover:bg-hover/60"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono font-medium text-text-primary truncate">{repo.full_name}</span>
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[10px] bg-surface-raised border border-border-subtle text-text-muted">
                    {repo.private ? <Lock className="w-2.5 h-2.5" /> : <Globe className="w-2.5 h-2.5" />}
                    {repo.private ? 'Private' : 'Public'}
                  </span>
                </div>
                {repo.description && (
                  <div className="text-[10px] text-text-muted truncate">{repo.description}</div>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleBindRepo(repo)}
                disabled={bindingRepo !== null}
                className="px-2.5 py-1 rounded-md bg-purple-600 hover:bg-purple-700 text-white font-medium text-[11px] shrink-0 disabled:opacity-50"
              >
                {bindingRepo === repo.full_name ? 'Binding...' : 'Bind'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
