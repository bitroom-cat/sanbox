'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, RunItem, getSelectedProjectId, setSelectedProjectId, IncidentCluster } from '@/lib/api';
import { ClustersCockpitView } from '@/components/clusters/ClustersCockpitView';
import {
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  GitCommit,
  RotateCcw,
  Sparkles,
  Info,
  ChevronRight,
  ExternalLink,
  Plus,
  Play,
  X,
  Radio,
  FileCode,
  ShieldAlert,
  ArrowRight,
  Check,
  Send,
  Slash,
  Sliders,
  Cpu,
  Trash2,
  Network,
  GitMerge,
  Layers,
  Code2,
  Users,
  RefreshCw,
} from 'lucide-react';
import { RunStatusBadge, SeverityBadge } from '@/components/primitives/Badge';
import { GitHubIssueBadge } from '@/components/IncidentActionBanner';
import { Skeleton } from '@/components/primitives';

function formatTimeAgo(dateStr?: string) {
  if (!dateStr) return 'just now';
  try {
    const diff = Date.now() - new Date(dateStr).getTime();
    if (isNaN(diff)) return 'just now';
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return mins + 'm ago';
    const hours = Math.floor(mins / 60);
    if (hours < 24) return hours + 'h ago';
    const days = Math.floor(hours / 24);
    return days + 'd ago';
  } catch {
    return 'just now';
  }
}

export default function RunsListPage() {
  const router = useRouter();
  const [runs, setRuns] = useState<RunItem[]>([]);
  const [gate1PrimaryRuns, setGate1PrimaryRuns] = useState<RunItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [clusters, setClusters] = useState<IncidentCluster[]>([]);
  const [activeTab, setActiveTab] = useState<'gate0' | 'gate1' | 'gate2' | 'published' | 'dismissed_rejected' | 'all'>('gate0');
  const [replayModalOpen, setReplayModalOpen] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const [replayMode, setReplayMode] = useState<'auto' | 'gate1_manual'>('auto');
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectIdState] = useState<string>('all');
  const [projectResolved, setProjectResolved] = useState(false);
  const [deleteModalRun, setDeleteModalRun] = useState<RunItem | null>(null);
  const [bulkDeleteModalOpen, setBulkDeleteModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletingBulk, setDeletingBulk] = useState(false);
  const [pendingMergeRunId, setPendingMergeRunId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{ type: 'error' | 'warning' | 'success'; message: string } | null>(null);
  const fetchSeqRef = useRef(0);
  const clusterDetailCacheRef = useRef<Map<string, IncidentCluster>>(new Map());
  const inFlightClusterRef = useRef<Map<string, Promise<IncidentCluster | null>>>(new Map());

  const handleInitiateMerge = (runId: string) => {
    setPendingMergeRunId(runId);
    setActiveTab('gate0');
  };

  const getClusterDetailsCached = async (cluster: IncidentCluster): Promise<IncidentCluster> => {
    const cid = (cluster.id || '').trim().toLowerCase();
    if (!cid) return cluster;

    const cached = clusterDetailCacheRef.current.get(cid);
    if (
      cached &&
      cached.occurrence_count === cluster.occurrence_count &&
      cached.updated_at === cluster.updated_at &&
      (cached.members?.length || 0) > 0
    ) {
      return { ...cluster, ...cached, members: cached.members || [] };
    }

    let pending = inFlightClusterRef.current.get(cid);
    if (!pending) {
      pending = api
        .getClusterById(cluster.id)
        .catch(() => null)
        .finally(() => {
          inFlightClusterRef.current.delete(cid);
        });
      inFlightClusterRef.current.set(cid, pending);
    }

    const detail = await pending;
    if (detail) {
      const merged = { ...cluster, ...detail, members: detail.members || [] };
      if ((merged.members?.length || 0) > 0) {
        clusterDetailCacheRef.current.set(cid, merged);
      }
      return merged;
    }
    return cluster;
  };

  const fetchRuns = async (projId?: string) => {
    const seq = ++fetchSeqRef.current;
    setLoading(true);
    try {
      const pid = projId !== undefined ? projId : getSelectedProjectId();
      const [runsData, gate1Data, clustersData] = await Promise.all([
        api.getRuns(pid),
        api.getRuns(pid, { primaryOnly: true }),
        api.getClusters(pid),
      ]);
      if (seq !== fetchSeqRef.current) return;
      const hasGate1Runs = runsData.some(
        (r) => r.status === 'staged_raw' || r.status === 'received'
      );
      const enrichedClusters = hasGate1Runs
        ? await Promise.all(
            clustersData.map((c) => {
              if ((c.members && c.members.length > 0) || (c.occurrence_count || 1) <= 1) {
                return Promise.resolve(c);
              }
              return getClusterDetailsCached(c);
            })
          )
        : clustersData;
      if (seq !== fetchSeqRef.current) return;
      setRuns(runsData);
      setGate1PrimaryRuns(gate1Data);
      setClusters(enrichedClusters);
    } finally {
      if (seq === fetchSeqRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const urlProject =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('project') : null;
    const initialPid = urlProject || getSelectedProjectId();
    setSelectedProjectIdState(initialPid);
    setProjectResolved(true);
    fetchRuns(initialPid);

    const onProjectChanged = () => {
      const updatedPid = getSelectedProjectId();
      setSelectedProjectIdState(updatedPid);
      fetchRuns(updatedPid);
    };

    window.addEventListener('project_changed', onProjectChanged);
    return () => window.removeEventListener('project_changed', onProjectChanged);
  }, []);

  const triggerReplay = async (fixture: 'payment_npe' | 'auth_jwt' | 'db_leak') => {
    setReplaying(true);
    try {
      const projId = selectedProjectId !== 'all' ? selectedProjectId : undefined;
      const newRun = await api.replaySavedFixture(fixture, projId);
      // If user selected manual Gate 1 staging simulation, drop it into staged_raw
      if (replayMode === 'gate1_manual') {
        const stagedRun = {
          ...newRun,
          status: 'staged_raw',
          culprit: null,
          explanation: null,
        };
        // update locally
        setRuns((prev) => [stagedRun, ...prev.filter((r) => r.id !== newRun.id)]);
        setReplayModalOpen(false);
        router.push(`/app/runs/${newRun.id}`);
        return;
      }
      setReplayModalOpen(false);
      router.push(`/app/runs/${newRun.id}`);
    } finally {
      setReplaying(false);
    }
  };

  // Quick inline actions for Gate 1 and Gate 2
  const handleGate1Approve = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setActionLoadingId(id);
    setActionFeedback(null);
    try {
      const updated = await api.gate1Approve(id, { reviewer: 'operator', notes: 'Approved from Control Center queue' });
      setRuns((prev) => prev.map((r) => (r.id === id ? updated : r)));
      setGate1PrimaryRuns((prev) => (prev ? prev.map((r) => (r.id === id ? updated : r)) : prev));
      if (updated.ai_status === 'locked') {
        setActionFeedback({
          type: 'warning',
          message: `Analysis locked (${updated.ai_lock_reason || 'locked'}) for ${id}. Check workspace credits or BYOK key.`,
        });
      } else if (updated.ai_status === 'provider_unavailable') {
        setActionFeedback({
          type: 'error',
          message: `AI provider unavailable for ${id}. Please retry shortly.`,
        });
      } else if (updated.ai_status === 'analyzed') {
        setActionFeedback({
          type: 'success',
          message: `Root cause analysis completed for ${id}.`,
        });
      }
    } catch (err: any) {
      setActionFeedback({
        type: 'error',
        message: err?.message || `Failed to approve and analyze ${id}`,
      });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleGate1Dismiss = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setActionLoadingId(id);
    try {
      const updated = await api.gate1Dismiss(id, { reviewer: 'operator', reason: 'Dismissed as noise' });
      setRuns((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleGate2Approve = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setActionLoadingId(id);
    try {
      const updated = await api.gate2Approve(id, { reviewer: 'operator', notes: 'Quick published from queue' });
      setRuns((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleGate2Reject = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    setActionLoadingId(id);
    try {
      const updated = await api.gate2Reject(id, { reviewer: 'operator', reason: 'Discarded by reviewer' });
      setRuns((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteRun = (e: React.MouseEvent, runItem: RunItem) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteModalRun(runItem);
  };

  const confirmDeleteRun = async () => {
    if (!deleteModalRun) return;
    setDeletingId(deleteModalRun.id);
    try {
      await api.deleteRun(deleteModalRun.id);
      setRuns((prev) => prev.filter((r) => r.id !== deleteModalRun.id));
      setDeleteModalRun(null);
    } catch (err: any) {
      alert(err?.message || 'Error deleting incident');
    } finally {
      setDeletingId(null);
    }
  };

  const confirmBulkDelete = async () => {
    setDeletingBulk(true);
    try {
      const projId = selectedProjectId !== 'all' ? selectedProjectId : undefined;
      await api.deleteRunsBulk(undefined, projId);
      await fetchRuns(selectedProjectId);
      setBulkDeleteModalOpen(false);
    } catch (err: any) {
      alert(err?.message || 'Error clearing incidents');
    } finally {
      setDeletingBulk(false);
    }
  };

  // Bucket runs by Server B stages
  const gate1Runs = (gate1PrimaryRuns ?? runs).filter((r) => r.status === 'staged_raw' || r.status === 'received');
  const gate2Runs = runs.filter(
    (r) => r.status === 'staged_draft' || r.status === 'draft_ready' || r.status === 'pending_approval'
  );
  const publishedRuns = runs.filter((r) => r.status === 'approved' || r.status === 'published');
  const dismissedOrRejectedRuns = runs.filter((r) => r.status === 'rejected' || r.status === 'dismissed');

  const normId = (value?: string | null) => (value || '').trim().toLowerCase();

  const { clusterById, runToClusterMap } = useMemo(() => {
    const byId = new Map<string, IncidentCluster>();
    const byRun = new Map<string, IncidentCluster>();
    for (const cluster of clusters) {
      const cid = normId(cluster.id);
      if (cid) byId.set(cid, cluster);
      const primaryId = normId(cluster.primary_run_id);
      if (primaryId) {
        byRun.set(primaryId, cluster);
      }
      for (const member of cluster.members || []) {
        const memberRunId = normId(member.run_id);
        if (memberRunId && member.status !== 'unmerged' && !byRun.has(memberRunId)) {
          byRun.set(memberRunId, cluster);
        }
      }
    }
    return { clusterById: byId, runToClusterMap: byRun };
  }, [clusters]);

  // Gate 1 primary-only deduplication: keep 1 deterministic primary per cluster + all unclustered items
  const { gate1VisibleRunIds, gate1HiddenByClusterId, gate1HiddenTotal } = useMemo(() => {
    const visibleIds = new Set<string>();
    const hiddenByCluster = new Map<string, number>();
    const grouped = new Map<string, RunItem[]>();

    for (const run of gate1Runs) {
      const rid = normId(run?.id);
      if (!rid) continue;
      const runClusterId = normId(run.cluster_id);
      const resolvedCluster =
        (runClusterId ? clusterById.get(runClusterId) : undefined) ||
        runToClusterMap.get(rid);
      const effectiveClusterId = runClusterId || normId(resolvedCluster?.id);

      if (!effectiveClusterId) {
        visibleIds.add(rid);
        continue;
      }

      const list = grouped.get(effectiveClusterId) || [];
      list.push(run);
      grouped.set(effectiveClusterId, list);
    }

    let hiddenTotal = 0;
    for (const [clusterId, group] of Array.from(grouped.entries())) {
      const cluster = clusterById.get(clusterId);
      const clusterPrimaryId = normId(cluster?.primary_run_id);
      const hasPrimaryRule = Boolean(clusterPrimaryId) || group.some((r: RunItem) => r.is_primary === true);

      const primaryRun = hasPrimaryRule
        ? group.find(
            (r: RunItem) =>
              r.is_primary === true ||
              (clusterPrimaryId ? normId(r.id) === clusterPrimaryId : false)
          )
        : group[0];

      if (primaryRun?.id) {
        visibleIds.add(normId(primaryRun.id));
      }
      const hiddenCount = Math.max(0, group.length - (primaryRun ? 1 : 0));
      if (hiddenCount > 0) {
        hiddenByCluster.set(clusterId, hiddenCount);
        hiddenTotal += hiddenCount;
      }
    }

    return {
      gate1VisibleRunIds: visibleIds,
      gate1HiddenByClusterId: hiddenByCluster,
      gate1HiddenTotal: hiddenTotal,
    };
  }, [gate1Runs, clusterById, runToClusterMap]);

  const gate1VisibleCount = gate1VisibleRunIds.size;

  useEffect(() => {
    if (loading) return;
    window.dispatchEvent(
      new CustomEvent('gate1_visible_count_changed', {
        detail: { projectId: selectedProjectId, count: gate1VisibleCount },
      })
    );
  }, [loading, selectedProjectId, gate1VisibleCount]);

  const filteredRuns = runs.filter((run) => {
    const rid = normId(run?.id);
    if (!rid) return false;

    // Filter by tab
    if (activeTab === 'gate1') {
      if (run.status !== 'staged_raw' && run.status !== 'received') {
        return false;
      }
      if (!gate1VisibleRunIds.has(rid)) {
        return false;
      }
    }
    if (
      activeTab === 'gate2' &&
      run.status !== 'staged_draft' &&
      run.status !== 'draft_ready' &&
      run.status !== 'pending_approval'
    ) {
      return false;
    }
    if (activeTab === 'published' && run.status !== 'approved' && run.status !== 'published') {
      return false;
    }
    if (activeTab === 'dismissed_rejected' && run.status !== 'rejected' && run.status !== 'dismissed') {
      return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchMsg = (run.culprit?.message || '').toLowerCase().includes(q);
      const matchErr = (run.incident?.error_message || '').toLowerCase().includes(q);
      const matchType = (run.incident?.exception_type || '').toLowerCase().includes(q);
      const matchSha = (run.culprit?.sha || '').toLowerCase().includes(q);
      const matchAuthor = (run.culprit?.author_login || '').toLowerCase().includes(q);
      const matchFile = (run.incident?.file_path || '').toLowerCase().includes(q);
      if (!matchMsg && !matchErr && !matchType && !matchSha && !matchAuthor && !matchFile) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="space-y-5 animate-in fade-in duration-200">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary tracking-tight">Incidents &amp; Triage</h1>
        </div>

        <div className="flex items-center gap-2">
          {runs.length > 0 && (
            <button
              onClick={() => setBulkDeleteModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/15 text-rose-600 dark:text-rose-400 text-xs font-medium transition-colors"
              title="Delete all incidents in current view"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear Incidents</span>
            </button>
          )}

          <button
            onClick={() => fetchRuns()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border-subtle bg-surface hover:bg-hover text-text-secondary hover:text-text-primary text-xs font-medium transition-colors"
            title="Refresh deploys"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            onClick={() => setReplayModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Trigger Webhook</span>
          </button>
        </div>
      </div>

      {/* Search & Tabs Filter Row */}
      {selectedProjectId !== 'all' && (
        <div className="flex items-center justify-between p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-xs text-purple-600 dark:text-purple-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
            <span>
              Filtered by Project: <strong className="font-mono">{selectedProjectId}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedProjectIdState('all');
              setSelectedProjectId('all');
            }}
            className="text-xs font-medium underline hover:text-purple-700 dark:hover:text-purple-300"
          >
            Show All Projects
          </button>
        </div>
      )}

      <div className="border-b border-border-subtle flex flex-col md:flex-row md:items-center justify-between gap-2 pb-0">
        {/* Render Tabs */}
        <div className="flex items-center gap-0.5 overflow-x-auto text-xs min-w-0 flex-1">
          <button
            onClick={() => setActiveTab('gate0')}
            className={`px-2.5 py-2 border-b-2 font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'gate0'
              ? 'border-cyan-500 text-cyan-500 dark:text-cyan-400 font-semibold'
              : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
          >
            <Network className="w-3.5 h-3.5 text-cyan-400" />
            <span>Gate 0 : Incident cluster</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-cyan-100 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 font-semibold">
              {clusters.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('gate1')}
            className={`px-2.5 py-2 border-b-2 font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'gate1'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400 font-semibold'
              : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
          >
            <span>Gate 1: Ingest Queue</span>
            {gate1VisibleCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 font-semibold">
                {gate1VisibleCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('gate2')}
            className={`px-2.5 py-2 border-b-2 font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'gate2'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400 font-semibold'
              : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
          >
            <span>Gate 2: Draft Queue</span>
            {gate2Runs.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-semibold">
                {gate2Runs.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('published')}
            className={`px-2.5 py-2 border-b-2 font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'published'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400 font-semibold'
              : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
          >
            <span>Published</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-canvas border border-border-subtle text-text-muted">
              {publishedRuns.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('dismissed_rejected')}
            className={`px-2.5 py-2 border-b-2 font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'dismissed_rejected'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400 font-semibold'
              : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
          >
            <span>Dismissed / Rejected</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-canvas border border-border-subtle text-text-muted">
              {dismissedOrRejectedRuns.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('all')}
            className={`px-2.5 py-2 border-b-2 font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap ${activeTab === 'all'
              ? 'border-purple-600 text-purple-600 dark:text-purple-400 font-semibold'
              : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
          >
            <span>All Incidents</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-canvas border border-border-subtle text-text-muted">
              {runs.length}
            </span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative mb-2 md:mb-0 w-full md:w-56 lg:w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search commits, files, authors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-canvas border border-border-subtle rounded-md text-xs text-text-primary placeholder-text-muted focus:outline-none focus:border-purple-600"
          />
        </div>
      </div>

      {/* Deploys List Stream or Gate 0 Clusters View */}
      {activeTab === 'gate0' ? (
        <div className="pt-1">
          {projectResolved ? (
            <ClustersCockpitView
              scopedProjectId={selectedProjectId !== 'all' ? selectedProjectId : undefined}
              hidePipelineBanner={true}
              hideHeader={true}
              initialMergeRunId={pendingMergeRunId || undefined}
              onClearInitialMergeRunId={() => setPendingMergeRunId(null)}
            />
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          {activeTab === 'gate1' && gate1HiddenTotal > 0 && (
            <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/5 px-3.5 py-2 text-xs text-cyan-300 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>
                  Showing primary errors only —{' '}
                  <strong className="font-semibold">
                    {gate1HiddenTotal} merged {gate1HiddenTotal === 1 ? 'run' : 'runs'}
                  </strong>{' '}
                  hidden for represented clusters.
                </span>
              </div>
            </div>
          )}
          {actionFeedback && (
            <div
              className={`rounded-lg border px-3.5 py-2.5 text-xs font-medium flex items-center justify-between gap-2 ${actionFeedback.type === 'error'
                ? 'border-red-500/40 bg-red-500/10 text-red-400'
                : actionFeedback.type === 'warning'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-400'
                  : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                }`}
            >
              <span>{actionFeedback.message}</span>
              <button type="button" onClick={() => setActionFeedback(null)} className="underline text-[11px]">
                Dismiss
              </button>
            </div>
          )}
          {loading ? (
            <div className="space-y-3">
              {/* Calibration Banner */}
              <div className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-purple-950/30 border border-purple-500/20 text-purple-300 text-xs font-mono animate-pulse">
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-purple-400 shrink-0" />
                  <span>Calibrating incident pipeline &amp; synchronizing telemetry runs...</span>
                </div>
                <span className="text-[10px] text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20 font-semibold uppercase">
                  CALIBRATING
                </span>
              </div>

              {/* Skeleton Cards */}
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="rounded-xl border border-border-subtle bg-surface shadow-xs overflow-hidden animate-pulse"
                >
                  {/* Header Skeleton */}
                  <div className="p-3.5 pb-2.5 flex items-center justify-between gap-2 border-b border-border-subtle/50 bg-canvas/30">
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-5 w-20 bg-surface-sunken rounded-md" />
                      <Skeleton className="h-4 w-48 bg-surface-sunken rounded" />
                      <Skeleton className="h-4 w-28 bg-surface-sunken rounded" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-5 w-20 bg-surface-sunken rounded-full" />
                      <Skeleton className="h-3 w-12 bg-surface-sunken rounded" />
                    </div>
                  </div>

                  {/* Body Skeleton */}
                  <div className="p-3.5 space-y-2.5">
                    <Skeleton className="h-10 w-full bg-surface-sunken/80 rounded" />
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-28 bg-surface-sunken rounded" />
                        <Skeleton className="h-4 w-32 bg-surface-sunken rounded" />
                      </div>
                      <Skeleton className="h-7 w-24 bg-surface-sunken rounded-md" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredRuns.length === 0 ? (
            <div className="py-16 text-center space-y-3 rounded-lg border border-border-subtle bg-surface">
              <div className="w-10 h-10 rounded-full bg-purple-50 dark:bg-purple-950/40 text-purple-600 mx-auto flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text-primary">No incidents match this filter</p>
                <p className="text-xs text-text-muted mt-1">
                  Try triggering a Sentry incident webhook or switching filters.
                </p>
              </div>
              <button
                onClick={() => setReplayModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-purple-600 text-white text-xs font-medium hover:bg-purple-700 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Simulate Webhook</span>
              </button>
            </div>
          ) : (
            filteredRuns.map((run) => {
              const shortSha = run.culprit?.sha ? run.culprit.sha.slice(0, 7) : 'pending';
              const isGate1 = run.status === 'staged_raw' || run.status === 'received';
              const isGate2 = run.status === 'staged_draft' || run.status === 'draft_ready' || run.status === 'pending_approval';
              const isApproved = run.status === 'approved' || run.status === 'published';
              const isDismissed = run.status === 'dismissed';
              const isRejected = run.status === 'rejected';
              const assignedCluster =
                (run.cluster_id ? clusterById.get(normId(run.cluster_id)) : undefined) ||
                runToClusterMap.get(normId(run.id));
              const clusterIdDisplay = run.cluster_id || assignedCluster?.id;
              const hiddenMergedCount =
                isGate1 && clusterIdDisplay
                  ? gate1HiddenByClusterId.get(normId(clusterIdDisplay)) || 0
                  : 0;

              const displayTitle = run.incident?.exception_type || run.draft_title || run.culprit?.message || 'Incoming Telemetry Incident';
              const displayMessage = run.incident?.error_message || run.draft_title || run.culprit?.message || 'Awaiting automated root cause and git blame analysis.';

              return (
                <div
                  key={run.id}
                  className="rounded-xl border border-border-subtle bg-surface hover:border-purple-400 dark:hover:border-purple-600/60 transition-all shadow-xs overflow-hidden"
                >
                  {/* Header: Severity, Exception, Cluster Badge, Status & Time */}
                  <div className="p-3.5 pb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle/50 bg-canvas/30">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <SeverityBadge severity={run.severity} />
                      <Link
                        href={`/app/runs/${run.id}`}
                        className="font-bold text-xs sm:text-sm text-text-primary hover:text-purple-400 transition-colors tracking-tight truncate"
                      >
                        {displayTitle}
                      </Link>
                      {(run.ai_status === 'locked' || run.ai_status === 'provider_unavailable') && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                          {run.ai_status === 'locked' ? `AI Locked: ${run.ai_lock_reason || 'locked'}` : 'AI Unavailable'}
                        </span>
                      )}

                      {run.is_regression && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-500 border border-rose-500/30">
                          REGRESSION
                        </span>
                      )}

                      {clusterIdDisplay ? (
                        <>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
                            <Layers className="w-3 h-3" />
                            <span>Cluster: {clusterIdDisplay}</span>
                          </span>
                          {hiddenMergedCount > 0 && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-purple-500/10 text-purple-300 border border-purple-500/25">
                              Primary · {hiddenMergedCount} merged {hiddenMergedCount === 1 ? 'run' : 'runs'}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono text-text-muted bg-surface border border-border-subtle">
                          <span>Unclustered</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <RunStatusBadge status={run.status} />
                      <span className="text-[11px] text-text-muted font-mono">
                        {formatTimeAgo(run.created_at)}
                      </span>
                    </div>
                  </div>

                  {/* Body: Error Message & Metadata Chips */}
                  <div className="p-3.5 space-y-2.5">
                    <Link href={`/app/runs/${run.id}`} className="group/body block">
                      <p className="text-xs text-text-secondary leading-relaxed font-mono group-hover/body:text-purple-300 transition-colors bg-canvas/40 p-2 rounded border border-border-subtle/40 line-clamp-2">
                        {displayMessage}
                      </p>
                    </Link>

                    {/* Metadata Chips Row: File, Environment, Culprit, Impact, Run ID */}
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                      {run.incident?.file_path && (
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-canvas border border-border-subtle text-purple-400">
                          <Code2 className="w-3 h-3 text-text-muted" />
                          <span>{run.incident.file_path}:{run.incident.line_number}</span>
                        </div>
                      )}

                      {run.incident?.environment && (
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-canvas border border-border-subtle text-emerald-500">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span>{run.incident.environment}</span>
                        </div>
                      )}

                      {!isGate1 && run.culprit?.sha && run.culprit.sha !== 'unknown' && run.culprit.sha !== 'pending' && (
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-canvas border border-border-subtle text-text-secondary">
                          <GitCommit className="w-3 h-3 text-cyan-400" />
                          <span>{shortSha}</span>
                          {run.culprit?.author_login && (
                            <span className="text-text-muted">(@{run.culprit.author_login})</span>
                          )}
                        </div>
                      )}

                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-canvas border border-border-subtle text-text-muted">
                        <Users className="w-3 h-3" />
                        <span>
                          {run.incident?.users_affected || 0}{' '}
                          {(run.incident?.users_affected || 0) === 1 ? 'user' : 'users'}
                        </span>
                        <span>•</span>
                        <span>
                          {run.incident?.event_count || 1}{' '}
                          {(run.incident?.event_count || 1) === 1 ? 'event' : 'events'}
                        </span>
                      </div>

                      <div className="text-[10px] text-text-muted ml-auto font-mono hidden sm:block">
                        ID: <span className="text-text-secondary">{run.id.slice(0, 16)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Footer: Explicit, Clearly Labeled Actions */}
                  <div className="px-3.5 py-2.5 bg-canvas/50 border-t border-border-subtle flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      {/* Merge with Cluster Button */}
                      <button
                        onClick={() => handleInitiateMerge(run.id)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-cyan-500/30 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-medium transition-colors"
                        title="Merge this incident into an existing root cause cluster"
                      >
                        <GitMerge className="w-3.5 h-3.5" />
                        <span>Merge with Cluster</span>
                      </button>

                      {/* Delete Run */}
                      <button
                        onClick={(e) => handleDeleteRun(e, run)}
                        disabled={actionLoadingId === run.id || deletingId === run.id}
                        className="p-1 rounded text-text-muted hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                        title="Delete this incident"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Stage-Specific Gate Actions */}
                    <div className="flex items-center gap-2">
                      {isGate1 && (
                        <>
                          <button
                            onClick={(e) => handleGate1Dismiss(e, run.id)}
                            disabled={actionLoadingId === run.id}
                            className="px-2.5 py-1 rounded border border-border-subtle bg-surface hover:bg-hover text-text-muted hover:text-text-primary text-xs font-medium transition-colors"
                            title="Dismiss as spam/noise (zero AI token spend)"
                          >
                            Dismiss (Noise)
                          </button>
                          <button
                            onClick={(e) => handleGate1Approve(e, run.id)}
                            disabled={actionLoadingId === run.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-xs transition-colors"
                            title="Trigger AI Root Cause Analysis and Git Blame"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Dispatch to AI</span>
                          </button>
                        </>
                      )}

                      {isGate2 && (
                        <>
                          <button
                            onClick={(e) => handleGate2Reject(e, run.id)}
                            disabled={actionLoadingId === run.id}
                            className="px-2.5 py-1 rounded border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-medium transition-colors"
                            title="Reject and discard draft"
                          >
                            Reject
                          </button>
                          <Link
                            href={`/app/runs/${run.id}`}
                            className="px-2.5 py-1 rounded border border-purple-500/30 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 text-xs font-medium transition-colors"
                          >
                            Review Draft
                          </Link>
                          <button
                            onClick={(e) => handleGate2Approve(e, run.id)}
                            disabled={actionLoadingId === run.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors"
                            title="Sign off incident draft and dispatch atomically to Jira, Slack, and GitHub"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Sign Off &amp; Dispatch</span>
                          </button>
                        </>
                      )}

                      <GitHubIssueBadge run={run} />

                      <Link
                        href={`/app/runs/${run.id}`}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-text-muted hover:text-purple-400 transition-colors font-medium text-xs"
                      >
                        <span>Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Sentry Webhook Simulation Modal */}
      {replayModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md rounded-xl border border-border-subtle bg-surface p-5 shadow-popover space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded bg-purple-600 text-white flex items-center justify-center">
                  <Play className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-text-primary">Trigger Ingestion Webhook</h3>
                  <p className="text-[11px] text-text-muted">Simulate Sentry error event arrival at Gate 1</p>
                </div>
              </div>
              <button
                onClick={() => setReplayModalOpen(false)}
                className="p-1 rounded text-text-muted hover:text-text-primary hover:bg-hover"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Ingestion Mode Choice */}
            <div className="space-y-1.5 p-3 rounded-lg bg-canvas border border-border-subtle text-xs">
              <span className="font-semibold text-text-primary block">Ingestion Mode:</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setReplayMode('auto')}
                  className={`p-2 rounded border text-left transition-colors ${replayMode === 'auto'
                    ? 'border-purple-600 bg-purple-50 dark:bg-purple-950/40 text-purple-600 font-semibold'
                    : 'border-border-subtle text-text-secondary hover:bg-surface'
                    }`}
                >
                  <div className="font-medium">Auto-Dispatch</div>
                  <div className="text-[10px] text-text-muted">Advances to AI pipeline</div>
                </button>
                <button
                  type="button"
                  onClick={() => setReplayMode('gate1_manual')}
                  className={`p-2 rounded border text-left transition-colors ${replayMode === 'gate1_manual'
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-600 font-semibold'
                    : 'border-border-subtle text-text-secondary hover:bg-surface'
                    }`}
                >
                  <div className="font-medium">Gate 1 Manual</div>
                  <div className="text-[10px] text-text-muted">Holds in staged_raw</div>
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-1 text-xs">
              <button
                onClick={() => triggerReplay('payment_npe')}
                disabled={replaying}
                className="w-full text-left p-3 rounded-lg border border-border-subtle bg-canvas hover:border-purple-600 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 transition-all flex items-start justify-between group"
              >
                <div className="space-y-0.5">
                  <div className="font-semibold text-text-primary group-hover:text-purple-600">
                    Payment Gateway KeyError
                  </div>
                  <div className="text-[11px] text-text-muted font-mono">
                    KeyError: stripe_customer_id in payment_gateway.py
                  </div>
                  <div className="text-[10px] text-purple-600 dark:text-purple-400 font-mono">
                    Suspect: d3e5f60 • P1-Critical
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-purple-600 mt-1" />
              </button>

              <button
                onClick={() => triggerReplay('auth_jwt')}
                disabled={replaying}
                className="w-full text-left p-3 rounded-lg border border-border-subtle bg-canvas hover:border-purple-600 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 transition-all flex items-start justify-between group"
              >
                <div className="space-y-0.5">
                  <div className="font-semibold text-text-primary group-hover:text-purple-600">
                    Cart Checkout AttributeError
                  </div>
                  <div className="text-[11px] text-text-muted font-mono">
                    AttributeError: NoneType has no calculate_tax
                  </div>
                  <div className="text-[10px] text-purple-600 dark:text-purple-400 font-mono">
                    Suspect: 7a8b9c0 • P2-High
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-purple-600 mt-1" />
              </button>

              <button
                onClick={() => triggerReplay('db_leak')}
                disabled={replaying}
                className="w-full text-left p-3 rounded-lg border border-border-subtle bg-canvas hover:border-purple-600 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 transition-all flex items-start justify-between group"
              >
                <div className="space-y-0.5">
                  <div className="font-semibold text-text-primary group-hover:text-purple-600">
                    Edge Library Frame Last
                  </div>
                  <div className="text-[11px] text-text-muted font-mono">
                    RuntimeError in urllib3 connection pool
                  </div>
                  <div className="text-[10px] text-purple-600 dark:text-purple-400 font-mono">
                    In-app frame detection heuristic • P3-Medium
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-purple-600 mt-1" />
              </button>
            </div>

            {replaying && (
              <div className="text-center text-xs text-purple-600 dark:text-purple-400 font-medium py-1 animate-pulse">
                Staging incident into Server B queue...
              </div>
            )}
          </div>
        </div>
      )}

      {/* Single Incident Delete Confirmation Modal */}
      {deleteModalRun && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-xl border border-border-subtle bg-surface p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2 rounded-lg bg-rose-500/10">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-text-primary">Delete Incident</h3>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Are you sure you want to permanently delete incident <code className="font-mono text-purple-600 font-semibold">{deleteModalRun.id}</code>?
              This will remove all associated AI triage reports and audit logs.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setDeleteModalRun(null)}
                disabled={Boolean(deletingId)}
                className="px-3.5 py-1.5 rounded-lg border border-border-subtle bg-surface hover:bg-hover text-xs font-medium text-text-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteRun}
                disabled={Boolean(deletingId)}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                {deletingId ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Delete / Clear Incidents Modal */}
      {bulkDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-xl border border-border-subtle bg-surface p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2 rounded-lg bg-rose-500/10">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-text-primary">Clear Incidents</h3>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Are you sure you want to delete {selectedProjectId !== 'all' ? <>all incidents for project <strong className="font-mono text-purple-600">{selectedProjectId}</strong></> : 'all incidents across all projects'}?
              This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setBulkDeleteModalOpen(false)}
                disabled={deletingBulk}
                className="px-3.5 py-1.5 rounded-lg border border-border-subtle bg-surface hover:bg-hover text-xs font-medium text-text-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmBulkDelete}
                disabled={deletingBulk}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                {deletingBulk ? 'Clearing...' : 'Clear All Incidents'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
