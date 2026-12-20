'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  api,
  IncidentCluster,
  ClusterMember,
  Project,
  RunItem,
  getSelectedProjectId,
  setSelectedProjectId,
} from '@/lib/api';
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Button,
  EmptyState,
  Skeleton,
} from '@/components/primitives';
import {
  Network,
  GitCommit,
  GitMerge,
  Split,
  Trash2,
  Search,
  RefreshCw,
  ExternalLink,
  Users,
  Layers,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  Info,
  ChevronRight,
  Copy,
  Check,
  Flame,
  X,
} from 'lucide-react';

interface ClustersCockpitViewProps {
  scopedProjectId?: string;
  hideHeader?: boolean;
  hidePipelineBanner?: boolean;
  initialMergeRunId?: string;
  onClearInitialMergeRunId?: () => void;
}

function formatClusterOccurrence(ts?: number | null): { relative: string; exact: string } | null {
  if (!ts || !Number.isFinite(ts) || ts <= 0) return null;
  const ms = ts < 1e12 ? ts * 1000 : ts;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return null;

  const diffMs = Math.max(0, Date.now() - ms);
  const mins = Math.floor(diffMs / 60000);
  let relative = 'just now';
  if (mins >= 1 && mins < 60) {
    relative = `${mins}m ago`;
  } else if (mins >= 60) {
    const hours = Math.floor(mins / 60);
    if (hours < 24) {
      relative = `${hours}h ago`;
    } else {
      const days = Math.floor(hours / 24);
      relative = `${days}d ago`;
    }
  }

  return {
    relative,
    exact: date.toLocaleString(),
  };
}

export function ClustersCockpitView({
  scopedProjectId,
  hideHeader = false,
  hidePipelineBanner = false,
  initialMergeRunId,
  onClearInitialMergeRunId,
}: ClustersCockpitViewProps) {
  const router = useRouter();

  // State
  const [clusters, setClusters] = useState<IncidentCluster[]>([]);
  const [runs, setRuns] = useState<RunItem[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>(scopedProjectId || 'all');
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(true);
  const loadSeqRef = useRef(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'all' | 'P1' | 'P2' | 'P3'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'ACTIVE' | 'RESOLVED' | 'REGRESSED'>('all');

  // Modals state
  const [inspectCluster, setInspectCluster] = useState<IncidentCluster | null>(null);
  const [loadingInspect, setLoadingInspect] = useState(false);
  const [deleteClusterTarget, setDeleteClusterTarget] = useState<IncidentCluster | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Merge modal state
  const [mergeModalOpen, setMergeModalOpen] = useState(false);
  const [mergeChildRunId, setMergeChildRunId] = useState('');
  const [mergeTargetClusterId, setMergeTargetClusterId] = useState('');
  const [merging, setMerging] = useState(false);
  const [mergeError, setMergeError] = useState<string | null>(null);

  // Unmerge state
  const [unmergingRunId, setUnmergingRunId] = useState<string | null>(null);

  // Auto-open merge modal if initialMergeRunId passed from outside
  useEffect(() => {
    if (initialMergeRunId) {
      setMergeChildRunId(initialMergeRunId);
      setMergeModalOpen(true);
      if (clusters.length > 0 && !mergeTargetClusterId) {
        setMergeTargetClusterId(clusters[0].id);
      }
      if (onClearInitialMergeRunId) {
        onClearInitialMergeRunId();
      }
    }
  }, [initialMergeRunId, clusters]);

  // Copy feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Fetch data
  const loadData = async () => {
    const seq = ++loadSeqRef.current;
    setLoading(true);
    try {
      const projId = scopedProjectId || (selectedProject !== 'all' ? selectedProject : undefined);
      const [clustersData, projectsData, runsData] = await Promise.all([
        api.getClusters(projId),
        scopedProjectId ? Promise.resolve([]) : api.getProjects(),
        api.getRuns(projId),
      ]);
      if (seq !== loadSeqRef.current) return;
      setClusters(clustersData);
      if (!scopedProjectId) {
        setProjects(projectsData);
      }
      setRuns(runsData);
    } catch (err) {
      if (seq === loadSeqRef.current) {
        console.error('Failed to load clusters:', err);
      }
    } finally {
      if (seq === loadSeqRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (scopedProjectId) {
      setSelectedProject(scopedProjectId);
    } else {
      const stored = getSelectedProjectId();
      setSelectedProject(stored);
    }
    setInitialized(true);
  }, [scopedProjectId]);

  useEffect(() => {
    if (scopedProjectId) return;
    const onProjectChanged = () => {
      setSelectedProject(getSelectedProjectId());
    };
    window.addEventListener('project_changed', onProjectChanged);
    return () => window.removeEventListener('project_changed', onProjectChanged);
  }, [scopedProjectId]);

  useEffect(() => {
    if (!initialized) return;
    loadData();
  }, [selectedProject, scopedProjectId, initialized]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Inspect cluster details
  const handleInspect = async (cluster: IncidentCluster) => {
    setInspectCluster(cluster);
    setLoadingInspect(true);
    try {
      const details = await api.getClusterById(cluster.id);
      if (details) {
        setInspectCluster(details);
      }
    } catch (err) {
      console.error('Failed to get cluster details:', err);
    } finally {
      setLoadingInspect(false);
    }
  };

  // Handle Unmerge
  const handleUnmerge = async (runId: string) => {
    setUnmergingRunId(runId);
    try {
      await api.unmergeIncident(runId);
      // Reload current inspect cluster and fleet list
      if (inspectCluster) {
        const updated = await api.getClusterById(inspectCluster.id);
        if (updated) {
          setInspectCluster(updated);
        }
      }
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to unmerge incident');
    } finally {
      setUnmergingRunId(null);
    }
  };

  // Handle Delete Cluster
  const handleDeleteCluster = async () => {
    if (!deleteClusterTarget) return;
    setDeleting(true);
    try {
      await api.deleteCluster(deleteClusterTarget.id);
      setDeleteClusterTarget(null);
      if (inspectCluster?.id === deleteClusterTarget.id) {
        setInspectCluster(null);
      }
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete cluster');
    } finally {
      setDeleting(false);
    }
  };

  // Handle Merge
  const handleMergeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mergeChildRunId.trim() || !mergeTargetClusterId.trim()) {
      setMergeError('Please provide both the Child Incident Run ID and the Target Cluster ID.');
      return;
    }
    setMerging(true);
    setMergeError(null);
    try {
      await api.mergeIncident(mergeChildRunId.trim(), {
        target_cluster_id: mergeTargetClusterId.trim(),
      });
      setMergeModalOpen(false);
      setMergeChildRunId('');
      setMergeTargetClusterId('');
      await loadData();
    } catch (err: any) {
      setMergeError(err.message || 'Failed to merge incident into cluster');
    } finally {
      setMerging(false);
    }
  };

  // Filtered clusters
  const filteredClusters = useMemo(() => {
    return clusters.filter((c) => {
      // Severity filter
      if (severityFilter !== 'all') {
        const s = (c.severity || '').toUpperCase();
        if (severityFilter === 'P1' && !s.includes('P1') && !s.includes('CRITICAL')) return false;
        if (severityFilter === 'P2' && !s.includes('P2') && !s.includes('HIGH')) return false;
        if (severityFilter === 'P3' && !s.includes('P3') && !s.includes('MEDIUM')) return false;
      }

      // Status filter
      if (statusFilter !== 'all') {
        if ((c.status || '').toUpperCase() !== statusFilter) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = (c.title || '').toLowerCase().includes(q);
        const matchId = (c.id || '').toLowerCase().includes(q);
        const matchCommit = (c.culprit_commit || '').toLowerCase().includes(q);
        const matchAuthor = (c.culprit_author || '').toLowerCase().includes(q);
        const matchFile = (c.culprit_file || '').toLowerCase().includes(q);
        const matchRun = (c.primary_run_id || '').toLowerCase().includes(q);
        if (!matchTitle && !matchId && !matchCommit && !matchAuthor && !matchFile && !matchRun) {
          return false;
        }
      }

      return true;
    });
  }, [clusters, severityFilter, statusFilter, searchQuery]);

  // Aggregate stats
  const totalClusters = clusters.length;
  const totalOccurrences = clusters.reduce((acc, c) => acc + (c.occurrence_count || 1), 0);
  const totalUniqueUsers = clusters.reduce((acc, c) => acc + (c.unique_users_count || 0), 0);
  const noiseReductionRatio =
    totalOccurrences > 0
      ? Math.round(((totalOccurrences - totalClusters) / totalOccurrences) * 100)
      : 0;

  // Helper to format cluster titles cleanly
  const formatClusterTitle = (rawTitle: string) => {
    const cleaned = (rawTitle || '').replace(/^\[Cluster\]\s*/i, '').trim();
    const match = cleaned.match(/^([A-Za-z0-9_.]+(?:Error|Exception|Panic|fault|Timeout)?)(?:\s+in\s+(.+))?$/i);
    if (match) {
      return {
        errorType: match[1],
        location: match[2] || '',
      };
    }
    return {
      errorType: cleaned || 'Incident Cluster',
      location: '',
    };
  };

  // Helper to resolve human-readable service name with fallback
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* ARCHITECTURE PIPELINE BANNER: WHERE CLUSTERS FIT */}
      {!hidePipelineBanner && (
        <div className="rounded-xl border border-cyan-500/30 bg-gradient-to-r from-cyan-500/10 via-surface to-accent/5 p-4.5 text-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-600 text-white flex items-center gap-1">
                <Network className="w-3 h-3" />
                <span>Pre-Gate 1 Semantic Clustering</span>
              </span>
              <span className="text-text-muted">•</span>
              <span className="text-text-secondary font-medium">Shared Culprit &amp; Fingerprint Aggregation</span>
            </div>
            <p className="text-text-muted text-[11px] leading-relaxed max-w-2xl">
              Semantic clustering operates directly before Gate 1 triage. Incoming raw incidents with identical culprit commits
              and stack trace fingerprints are automatically merged into a single parent cluster with cumulative occurrence and user rollups.
            </p>
          </div>

          {/* Visual Pipeline Flow */}
          <div className="flex items-center gap-1.5 flex-wrap font-mono text-[11px]">
            <span className="px-2 py-1 rounded bg-canvas border border-border-subtle flex items-center gap-1 text-text-secondary">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
              <span>Ingress</span>
            </span>
            <ArrowRight className="w-3 h-3 text-text-muted" />
            <span className="px-2.5 py-1 rounded bg-cyan-950/80 border border-cyan-500/50 flex items-center gap-1.5 font-semibold text-cyan-300 shadow-sm shadow-cyan-500/20">
              <Network className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>Semantic Clusters</span>
            </span>
            <ArrowRight className="w-3 h-3 text-text-muted" />
            <span className="px-2 py-1 rounded bg-canvas border border-border-subtle flex items-center gap-1 text-text-secondary">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              <span>Gate 1</span>
            </span>
            <ArrowRight className="w-3 h-3 text-text-muted" />
            <span className="px-2 py-1 rounded bg-canvas border border-border-subtle flex items-center gap-1 text-text-secondary">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
              <span>AI Blame</span>
            </span>
            <ArrowRight className="w-3 h-3 text-text-muted" />
            <span className="px-2 py-1 rounded bg-canvas border border-border-subtle flex items-center gap-1 text-text-secondary">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>GitHub</span>
            </span>
          </div>
        </div>
      </div>
      )}

      {/* PAGE HEADER */}
      {!hideHeader && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
              Semantic Incident Clusters
            </h1>
            <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-bold uppercase">
              v1 Cockpit
            </span>
          </div>
          <p className="text-xs text-text-muted mt-0.5">
            Grouped telemetry incidents sharing culprit commit, blame file, and root-cause stack fingerprints.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            onClick={loadData}
            disabled={loading}
            title="Refresh Clusters"
            className="text-xs transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
            <span>{loading ? 'Calibrating...' : 'Refresh'}</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setMergeChildRunId('');
              setMergeTargetClusterId('');
              setMergeError(null);
              setMergeModalOpen(true);
            }}
            className="text-xs bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold shadow-sm shadow-cyan-500/20"
          >
            <GitMerge className="w-3.5 h-3.5" />
            <span>Merge Incident</span>
          </Button>
        </div>
      </div>
      )}

      {/* CALIBRATION / LOADING STATUS BANNER */}
      {loading && (
        <div className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 text-xs font-mono animate-pulse">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400 shrink-0" />
            <span>Calibrating incident clusters &amp; synchronizing microservice telemetry...</span>
          </div>
          <span className="text-[10px] text-cyan-400/90 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20 uppercase tracking-wider font-semibold">
            Calibrating State
          </span>
        </div>
      )}

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {loading ? (
          [
            { label: 'Active Clusters', icon: Network, color: 'text-cyan-400' },
            { label: 'Grouped Occurrences', icon: Layers, color: 'text-indigo-500' },
            { label: 'Impacted Unique Users', icon: Users, color: 'text-emerald-500' },
            { label: 'Noise Reduction', icon: Sparkles, color: 'text-cyan-500' },
          ].map((item, idx) => (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-xl border border-border-subtle bg-surface/70 backdrop-blur-sm space-y-2 animate-pulse"
            >
              <div className="text-xs font-medium flex items-center justify-between text-text-muted">
                <span>{item.label}</span>
                <item.icon className={`w-3.5 h-3.5 ${item.color} opacity-60`} />
              </div>
              <Skeleton className="h-8 w-20 bg-surface-sunken rounded-md" />
              <Skeleton className="h-3 w-32 bg-surface-sunken/60 rounded" />
            </div>
          ))
        ) : (
          <>
            <div className="p-4 sm:p-5 rounded-xl border border-border-subtle bg-surface/70 backdrop-blur-sm space-y-1">
              <div className="text-text-muted text-xs font-medium flex items-center justify-between">
                <span>Active Clusters</span>
                <Network className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-text-primary">{totalClusters}</div>
              <div className="text-[11px] text-text-muted">Distinct root causes detected</div>
            </div>

            <div className="p-4 sm:p-5 rounded-xl border border-indigo-500/30 bg-indigo-500/5 space-y-1">
              <div className="text-indigo-600 dark:text-indigo-400 text-xs font-medium flex items-center justify-between">
                <span>Grouped Occurrences</span>
                <Layers className="w-3.5 h-3.5 text-indigo-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-indigo-600 dark:text-indigo-400">
                {totalOccurrences}
              </div>
              <div className="text-[11px] text-text-muted">Raw telemetry events consolidated</div>
            </div>

            <div className="p-4 sm:p-5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 space-y-1">
              <div className="text-emerald-600 dark:text-emerald-400 text-xs font-medium flex items-center justify-between">
                <span>Impacted Unique Users</span>
                <Users className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
                {totalUniqueUsers}
              </div>
              <div className="text-[11px] text-text-muted">Distinct accounts protected</div>
            </div>

            <div className="p-4 sm:p-5 rounded-xl border border-cyan-500/30 bg-cyan-500/5 space-y-1">
              <div className="text-cyan-600 dark:text-cyan-400 text-xs font-medium flex items-center justify-between">
                <span>Noise Reduction</span>
                <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-cyan-600 dark:text-cyan-400">
                {noiseReductionRatio}%
              </div>
              <div className="text-[11px] text-text-muted">Duplicate incident noise avoided</div>
            </div>
          </>
        )}
      </div>

      {/* FILTER CONTROLS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-lg border border-border-subtle bg-surface">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1 max-w-md">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search clusters by title, commit SHA, culprit author..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-canvas border border-border-subtle rounded-md text-text-primary placeholder:text-text-muted focus:outline-none focus:border-cyan-500"
            />
          </div>

          {!scopedProjectId && (
            <select
              value={selectedProject}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedProject(val);
                setSelectedProjectId(val);
              }}
              className="px-2.5 py-1.5 text-xs bg-canvas border border-border-subtle rounded-md text-text-secondary focus:outline-none focus:border-cyan-500"
            >
              <option value="all">All Services (Fleet)</option>
              {projects.map((p) => (
                <option key={p.project_id} value={p.project_id}>
                  {p.name || p.project_id}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Severity filter buttons */}
          <div className="flex items-center rounded-md border border-border-subtle bg-canvas p-0.5 text-xs">
            {(['all', 'P1', 'P2', 'P3'] as const).map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                  severityFilter === sev
                    ? 'bg-surface text-cyan-400 font-semibold shadow-xs'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {sev === 'all' ? 'All Severities' : sev}
              </button>
            ))}
          </div>

          {/* Status filter dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-2.5 py-1.5 text-xs bg-canvas border border-border-subtle rounded-md text-text-secondary focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="RESOLVED">RESOLVED</option>
            <option value="REGRESSED">REGRESSED</option>
          </select>
        </div>
      </div>

      {/* CLUSTERS TABLE */}
      {loading ? (
        <Table>
          <TableHeader>
            <tr>
              <TableHead className="w-[38%]">Cluster Summary</TableHead>
              <TableHead className="w-[12%]">Severity / Status</TableHead>
              <TableHead className="w-[20%]">Culprit Attribution</TableHead>
              <TableHead className="w-[15%]">Rollup Impact</TableHead>
              <TableHead className="w-[15%] text-right">Actions</TableHead>
            </tr>
          </TableHeader>
          <TableBody>
            {[1, 2, 3, 4, 5].map((idx) => (
              <TableRow key={idx} className="animate-pulse">
                {/* Summary & Identifiers */}
                <TableCell>
                  <div className="space-y-2 py-1">
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-4 w-44 bg-surface-sunken rounded" />
                      <Skeleton className="h-3.5 w-48 bg-surface-sunken/60 rounded" />
                    </div>
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-4 w-28 bg-surface-sunken rounded-md" />
                      <span className="text-text-muted">•</span>
                      <Skeleton className="h-4 w-32 bg-surface-sunken rounded" />
                      <span className="text-text-muted">•</span>
                      <Skeleton className="h-4 w-24 bg-surface-sunken rounded" />
                    </div>
                  </div>
                </TableCell>

                {/* Severity & Status */}
                <TableCell>
                  <div className="space-y-1.5 py-1">
                    <Skeleton className="h-4 w-20 bg-surface-sunken rounded-md" />
                    <Skeleton className="h-3.5 w-14 bg-surface-sunken rounded-md" />
                  </div>
                </TableCell>

                {/* Culprit Attribution */}
                <TableCell>
                  <div className="space-y-1.5 py-1">
                    <div className="flex items-center gap-1.5">
                      <Skeleton className="w-3.5 h-3.5 rounded-full bg-surface-sunken" />
                      <Skeleton className="h-3.5 w-16 bg-surface-sunken rounded" />
                      <Skeleton className="h-3 w-20 bg-surface-sunken rounded" />
                    </div>
                    <Skeleton className="h-3 w-36 bg-surface-sunken/60 rounded" />
                  </div>
                </TableCell>

                {/* Rollup Impact */}
                <TableCell>
                  <div className="space-y-1.5 py-1">
                    <Skeleton className="h-4 w-24 bg-surface-sunken rounded" />
                    <Skeleton className="h-3 w-20 bg-surface-sunken/60 rounded" />
                  </div>
                </TableCell>

                {/* Actions */}
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    <Skeleton className="h-7 w-16 bg-surface-sunken rounded-md" />
                    <Skeleton className="h-7 w-7 bg-surface-sunken rounded-md" />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : filteredClusters.length === 0 ? (
        <EmptyState
          title="No incident clusters found"
          description={
            searchQuery
              ? 'No clusters match your search query or active filters.'
              : 'When incoming incidents share culprit commits or root-cause fingerprints, they will be clustered here automatically.'
          }
          actionLabel="Reset Filters"
          onAction={() => {
            setSearchQuery('');
            setSeverityFilter('all');
            setStatusFilter('all');
          }}
        />
      ) : (
        <Table>
          <TableHeader>
            <tr>
              <TableHead className="w-[38%]">Cluster Summary</TableHead>
              <TableHead className="w-[13%]">Severity / Status</TableHead>
              <TableHead className="w-[19%]">Culprit Attribution</TableHead>
              <TableHead className="w-[16%]">Impact &amp; Last Seen</TableHead>
              <TableHead className="w-[14%] text-right">Actions</TableHead>
            </tr>
          </TableHeader>
          <TableBody>
            {filteredClusters.map((cluster) => {
              const isP1 = (cluster.severity || '').toUpperCase().includes('P1') || (cluster.severity || '').toLowerCase() === 'high';
              const isP2 = (cluster.severity || '').toUpperCase().includes('P2');
              const isRegressed = cluster.status === 'REGRESSED';
              const isResolved = cluster.status === 'RESOLVED';
              const { errorType, location } = formatClusterTitle(cluster.title);
              const occurrenceTime = formatClusterOccurrence(cluster.updated_at || cluster.created_at);

              return (
                <TableRow
                  key={cluster.id}
                  onClick={() => handleInspect(cluster)}
                  className="group hover:bg-hover/80"
                >
                  {/* Summary & Identifiers */}
                  <TableCell className="align-top">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-text-primary text-xs group-hover:text-cyan-400 transition-colors">
                          {errorType}
                        </span>
                        {location && (
                          <span
                            className="font-mono text-[10px] text-text-muted bg-surface-sunken px-1.5 py-0.5 rounded border border-border-subtle truncate max-w-[260px]"
                            title={location}
                          >
                            in {location}
                          </span>
                        )}
                        {isRegressed && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase tracking-wider whitespace-nowrap">
                            REGRESSED
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 text-[11px] font-mono text-text-muted">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {/* Copyable Cluster ID */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopy(cluster.id, cluster.id);
                            }}
                            className="hover:text-text-primary cursor-pointer inline-flex items-center gap-1 bg-surface-sunken px-1.5 py-0.5 rounded border border-border-subtle whitespace-nowrap"
                            title="Click to copy cluster ID"
                          >
                            {copiedId === cluster.id ? (
                              <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                            ) : (
                              <Copy className="w-3 h-3 text-text-muted shrink-0" />
                            )}
                            <span>ID: {cluster.id}</span>
                          </button>

                          <span className="text-text-muted/60">•</span>

                          {/* Project ID Badge (single, non-duplicated) */}
                          <span className="inline-flex items-center text-[11px] font-mono text-text-secondary bg-surface-sunken/50 px-1.5 py-0.5 rounded border border-border-subtle/60 whitespace-nowrap">
                            {cluster.project_id}
                          </span>
                        </div>

                        <div>
                          <Link
                            href={`/app/runs/${cluster.primary_run_id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="hover:text-cyan-400 inline-flex items-center gap-1 text-text-muted hover:underline whitespace-nowrap"
                            title={`Open primary run ${cluster.primary_run_id}`}
                          >
                            <span>Primary: {(cluster.primary_run_id || '').slice(0, 12)}...</span>
                            <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  {/* Severity & Status */}
                  <TableCell>
                    <div className="space-y-1">
                      {/* Compact Severity Pill */}
                      <div>
                        {isP1 ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border bg-rose-500/10 text-rose-400 border-rose-500/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                            P1 Critical
                          </span>
                        ) : isP2 ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border bg-amber-500/10 text-amber-400 border-amber-500/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                            P2 High
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border bg-sky-500/10 text-sky-400 border-sky-500/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                            {cluster.severity || 'P3 Med'}
                          </span>
                        )}
                      </div>

                      {/* De-cluttered Status */}
                      <div>
                        {isResolved ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-medium text-emerald-400">
                            <Check className="w-2.5 h-2.5" />
                            Resolved
                          </span>
                        ) : isRegressed ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-amber-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                            Regressed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-text-muted">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/70 shrink-0" />
                            Active
                          </span>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  {/* Culprit Attribution */}
                  <TableCell>
                    {(() => {
                      const extra = cluster as IncidentCluster & {
                        file_path?: string;
                        line_number?: number;
                        fingerprint?: string;
                      };
                      const fileLabel =
                        cluster.culprit_file ||
                        (extra.file_path
                          ? `${extra.file_path}${extra.line_number ? `:${extra.line_number}` : ''}`
                          : null);

                      if (cluster.culprit_commit) {
                        return (
                          <div className="space-y-0.5 font-mono text-[11px]">
                            <div className="flex items-center gap-1.5 text-text-primary">
                              <GitCommit className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                              <span className="font-semibold text-cyan-300">
                                {(cluster.culprit_commit || '').slice(0, 7)}
                              </span>
                              {cluster.culprit_author && (
                                <span className="text-text-muted font-normal">
                                  by @{cluster.culprit_author}
                                </span>
                              )}
                            </div>
                            {fileLabel && (
                              <div className="text-[10px] text-text-muted truncate max-w-[200px]" title={fileLabel}>
                                {fileLabel}
                              </div>
                            )}
                          </div>
                        );
                      }

                      if (fileLabel || extra.fingerprint) {
                        return (
                          <div className="space-y-0.5 font-mono text-[11px]">
                            {fileLabel && (
                              <div className="text-[10px] text-text-secondary truncate max-w-[200px]" title={fileLabel}>
                                {fileLabel}
                              </div>
                            )}
                            {extra.fingerprint && (
                              <div className="text-[10px] text-text-muted truncate max-w-[200px]" title={extra.fingerprint}>
                                fp: {extra.fingerprint.slice(0, 10)}
                              </div>
                            )}
                          </div>
                        );
                      }

                      return <span className="text-text-muted text-xs italic">Awaiting culprit analysis</span>;
                    })()}
                  </TableCell>

                  {/* Rollup Impact & Last Seen */}
                  <TableCell className="align-top">
                    <div className="space-y-1 text-xs">
                      <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-surface border border-border-subtle font-mono text-[11px] text-text-primary whitespace-nowrap">
                        <Layers className="w-3 h-3 text-indigo-400 shrink-0" />
                        <span className="font-bold">{cluster.occurrence_count || 1}</span>
                        <span className="text-text-muted">
                          {(cluster.occurrence_count || 1) === 1 ? 'occurrence' : 'occurrences'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 flex-wrap text-[11px] font-mono text-text-muted">
                        <span className="inline-flex items-center gap-1 whitespace-nowrap">
                          <Users className="w-3 h-3 text-emerald-400 shrink-0" />
                          <span>
                            {cluster.unique_users_count || 0}{' '}
                            {(cluster.unique_users_count || 0) === 1 ? 'user' : 'users'}
                          </span>
                        </span>
                        <span
                          className="inline-flex items-center gap-1 whitespace-nowrap"
                          title={occurrenceTime ? `Last seen: ${occurrenceTime.exact}` : 'Timestamp unavailable'}
                          suppressHydrationWarning
                        >
                          <Clock className="w-3 h-3 text-text-muted shrink-0" />
                          <span>{occurrenceTime ? occurrenceTime.relative : '—'}</span>
                        </span>
                      </div>
                    </div>
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="text-right align-top">
                    <div className="inline-flex items-center justify-end gap-1 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleInspect(cluster)}
                        className="text-xs h-7 px-2.5 shrink-0"
                      >
                        <span>Inspect</span>
                        <ChevronRight className="w-3 h-3" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setMergeTargetClusterId(cluster.id);
                          setMergeChildRunId('');
                          setMergeError(null);
                          setMergeModalOpen(true);
                        }}
                        title="Merge incident into this cluster"
                        className="h-7 w-7 p-0 text-text-muted hover:text-cyan-400"
                      >
                        <GitMerge className="w-3.5 h-3.5" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteClusterTarget(cluster)}
                        title="Delete cluster"
                        className="h-7 w-7 p-0 text-text-muted hover:text-danger"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {/* INSPECT CLUSTER DIALOG / DRAWER */}
      <Dialog
        open={!!inspectCluster}
        onOpenChange={(open) => {
          if (!open) setInspectCluster(null);
        }}
        title={`Cluster Inspection: ${inspectCluster?.id || ''}`}
        description="Detailed view of root cause, members, and incident rollup audit trail."
        className="max-w-3xl"
      >
        {inspectCluster && (() => {
          const inspectTime = formatClusterOccurrence(inspectCluster.updated_at || inspectCluster.created_at);
          return (
          <div className="space-y-5 text-xs">
            {/* Header / Summary Card */}
            <div className="p-4 rounded-lg border border-border-subtle bg-surface-sunken space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-text-primary">
                      {formatClusterTitle(inspectCluster.title).errorType}
                    </h3>
                    {formatClusterTitle(inspectCluster.title).location && (
                      <span className="font-mono text-[10px] text-text-muted bg-canvas px-1.5 py-0.5 rounded border border-border-subtle max-w-full truncate" title={formatClusterTitle(inspectCluster.title).location || undefined}>
                        in {formatClusterTitle(inspectCluster.title).location}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-text-muted flex-wrap">
                    <span className="bg-canvas px-1.5 py-0.5 rounded border border-border-subtle break-all">
                      ID: {inspectCluster.id}
                    </span>
                    <span className="text-text-muted/60">•</span>
                    <span className="inline-flex items-center font-mono text-text-secondary bg-canvas px-2 py-0.5 rounded border border-border-subtle whitespace-nowrap">
                      {inspectCluster.project_id}
                    </span>
                    <span
                      className="inline-flex items-center gap-1 text-[10px] text-text-muted"
                      title={inspectTime ? `Last seen: ${inspectTime.exact}` : 'Timestamp unavailable'}
                      suppressHydrationWarning
                    >
                      <Clock className="w-3 h-3 shrink-0" />
                      <span>{inspectTime ? inspectTime.relative : '—'}</span>
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  {/* Compact Severity Pill */}
                  {(inspectCluster.severity || '').toUpperCase().includes('P1') ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded border bg-rose-500/10 text-rose-400 border-rose-500/30 whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                      P1 Critical
                    </span>
                  ) : (inspectCluster.severity || '').toUpperCase().includes('P2') ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded border bg-amber-500/10 text-amber-400 border-amber-500/30 whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      P2 High
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded border bg-sky-500/10 text-sky-400 border-sky-500/30 whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                      {inspectCluster.severity || 'P3-Medium'}
                    </span>
                  )}

                  {/* Status Indicator */}
                  {inspectCluster.status === 'RESOLVED' ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 whitespace-nowrap">
                      <Check className="w-3 h-3" />
                      Resolved
                    </span>
                  ) : inspectCluster.status === 'REGRESSED' ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30 whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
                      Regressed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-text-secondary px-2 py-0.5 rounded bg-canvas border border-border-subtle whitespace-nowrap">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80 shrink-0" />
                      Active
                    </span>
                  )}
                </div>
              </div>

              {/* Attribution and Rollup Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2.5 border-t border-border-subtle">
                <div className="rounded-md border border-border-subtle bg-canvas/70 px-3 py-2.5 flex flex-col justify-between min-h-[58px]">
                  <div className="text-[10px] uppercase tracking-wider font-mono text-text-muted">Culprit Commit</div>
                  {inspectCluster.culprit_commit ? (
                    <div className="font-mono font-semibold text-cyan-300 mt-1 truncate">
                      {inspectCluster.culprit_commit.slice(0, 8)}
                    </div>
                  ) : (
                    <div className="font-mono text-text-muted mt-1">None</div>
                  )}
                </div>
                <div className="rounded-md border border-border-subtle bg-canvas/70 px-3 py-2.5 flex flex-col justify-between min-h-[58px]">
                  <div className="text-[10px] uppercase tracking-wider font-mono text-text-muted">Culprit Author</div>
                  {inspectCluster.culprit_author ? (
                    <div className="font-medium text-text-primary mt-1 truncate">
                      @{inspectCluster.culprit_author}
                    </div>
                  ) : (
                    <div className="font-mono text-text-muted mt-1">—</div>
                  )}
                </div>
                <div className="rounded-md border border-border-subtle bg-canvas/70 px-3 py-2.5 flex flex-col justify-between min-h-[58px]">
                  <div className="text-[10px] uppercase tracking-wider font-mono text-text-muted">Total Events</div>
                  <div className="font-mono font-bold text-indigo-400 mt-1">
                    {inspectCluster.occurrence_count || 1}
                  </div>
                </div>
                <div className="rounded-md border border-border-subtle bg-canvas/70 px-3 py-2.5 flex flex-col justify-between min-h-[58px]">
                  <div className="text-[10px] uppercase tracking-wider font-mono text-text-muted">Unique Users</div>
                  <div className="font-mono font-bold text-emerald-400 mt-1">
                    {inspectCluster.unique_users_count || 0}
                  </div>
                </div>
              </div>

              {inspectCluster.culprit_file && (
                <div className="text-[11px] font-mono text-text-muted bg-canvas p-2 rounded border border-border-subtle truncate" title={inspectCluster.culprit_file}>
                  <span className="text-text-secondary font-semibold">Culprit File: </span>
                  {inspectCluster.culprit_file}
                </div>
              )}
            </div>

            {/* Member Incidents Audit Trail */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary">
                    Cluster Members &amp; Audit Trail
                  </h4>
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-surface border border-border-subtle text-text-muted">
                    {(inspectCluster.members || []).length} recorded
                  </span>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setMergeTargetClusterId(inspectCluster.id);
                    setMergeChildRunId('');
                    setMergeError(null);
                    setMergeModalOpen(true);
                  }}
                  className="text-xs h-7 text-cyan-400 shrink-0"
                >
                  <GitMerge className="w-3 h-3 mr-1" />
                  <span>Merge Another Incident</span>
                </Button>
              </div>

              {loadingInspect ? (
                <div className="py-8 text-center text-text-muted">
                  <RefreshCw className="w-4 h-4 animate-spin mx-auto text-cyan-400 mb-1" />
                  <span>Loading cluster members...</span>
                </div>
              ) : (inspectCluster.members || []).length === 0 ? (
                <div className="p-4 rounded-lg border border-dashed border-border-subtle text-center text-text-muted">
                  <span>No child incidents merged yet. The primary run is the founding member.</span>
                </div>
              ) : (
                <div className="border border-border-subtle rounded-lg overflow-hidden bg-canvas">
                  <table className="w-full caption-bottom border-collapse text-left text-xs">
                    <thead className="bg-surface border-b border-border-subtle font-mono text-[10px] uppercase text-text-muted">
                      <tr>
                        <th className="p-2.5 w-[38%]">Incident Run</th>
                        <th className="p-2.5 w-[15%]">Similarity Score</th>
                        <th className="p-2.5 w-[20%]">Merged By</th>
                        <th className="p-2.5 w-[13%]">Status</th>
                        <th className="p-2.5 w-[14%] text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-subtle">
                      {(inspectCluster.members || []).map((m) => {
                        const isPrimary = m.run_id === inspectCluster.primary_run_id;
                        const isUnmerged = m.status === 'unmerged';
                        const scorePct = Math.round((m.similarity_score || 1.0) * 100);

                        return (
                          <tr key={m.id || m.run_id} className="hover:bg-hover">
                            <td className="p-2.5 font-mono align-middle">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <Link
                                  href={`/app/runs/${m.run_id}`}
                                  className="text-cyan-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                                >
                                  <span>{(m.run_id || '').slice(0, 16)}...</span>
                                  <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                                </Link>
                                {isPrimary && (
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold uppercase whitespace-nowrap">
                                    Primary
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="p-2.5 font-mono align-middle whitespace-nowrap">
                              <span
                                className={`font-semibold ${
                                  scorePct >= 95
                                    ? 'text-emerald-400'
                                    : scorePct >= 80
                                    ? 'text-cyan-300'
                                    : 'text-amber-400'
                                }`}
                              >
                                {scorePct}%
                              </span>
                            </td>

                            <td className="p-2.5 font-mono text-text-secondary align-middle">
                              <span className="inline-block px-1.5 py-0.5 rounded bg-surface border border-border-subtle text-[10px] whitespace-nowrap">
                                {m.merged_by}
                              </span>
                            </td>

                            <td className="p-2.5 align-middle">
                              {isUnmerged ? (
                                <span className="font-mono text-[10px] text-text-muted line-through whitespace-nowrap">
                                  unmerged
                                </span>
                              ) : (
                                <span className="inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                                  active
                                </span>
                              )}
                            </td>

                            <td className="p-2.5 text-right align-middle whitespace-nowrap">
                              {!isPrimary && !isUnmerged ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  loading={unmergingRunId === m.run_id}
                                  onClick={() => handleUnmerge(m.run_id)}
                                  className="text-[11px] h-6 px-2 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10"
                                  title="Unmerge incident from this cluster"
                                >
                                  <Split className="w-3 h-3 mr-1" />
                                  <span>Unmerge</span>
                                </Button>
                              ) : (
                                <span className="font-mono text-text-muted">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between gap-3 pt-4 mt-1 border-t border-border-subtle">
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setDeleteClusterTarget(inspectCluster);
                }}
                className="text-xs"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                <span>Delete Cluster</span>
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => setInspectCluster(null)}
                className="text-xs"
              >
                <span>Close</span>
              </Button>
            </div>
          </div>
          );
        })()}
      </Dialog>

      {/* MERGE INCIDENT DIALOG WITH INTERACTIVE DROPDOWN & PREVIEWS */}
      <Dialog
        open={mergeModalOpen}
        onOpenChange={(open) => {
          if (!open) {
            setMergeModalOpen(false);
            setMergeError(null);
          }
        }}
        title="Merge Incident into Cluster"
        description="Select an incident and the target root-cause cluster. No manual IDs needed."
        className="max-w-xl"
      >
        <form onSubmit={handleMergeSubmit} className="space-y-4 text-xs">
          {mergeError && (
            <div className="p-3 rounded-lg border border-danger/30 bg-danger/10 text-danger text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{mergeError}</span>
            </div>
          )}

          {/* 1. Incident Selection Dropdown */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-text-primary block">
                Select Incident to Merge <span className="text-danger">*</span>
              </label>
              <span className="text-[10px] text-text-muted font-mono">{runs.length} incidents in queue</span>
            </div>

            <select
              required
              value={mergeChildRunId}
              onChange={(e) => setMergeChildRunId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-canvas border border-border-subtle rounded-md text-text-primary focus:outline-none focus:border-cyan-500 font-mono"
            >
              <option value="">-- Choose an Incident from Queue --</option>
              {runs.map((r) => {
                const exc = r.incident?.exception_type || r.draft_title || 'Incident';
                const file = r.incident?.file_path ? ` (${r.incident.file_path.split('/').pop()}:${r.incident.line_number})` : '';
                const sev = r.severity ? `[${r.severity}] ` : '';
                return (
                  <option key={r.id} value={r.id}>
                    {sev}{exc}{file} • ID: {r.id.slice(0, 12)}
                  </option>
                );
              })}
            </select>

            {/* Selected Incident Preview Card */}
            {(() => {
              const selectedInc = runs.find((r) => r.id === mergeChildRunId);
              if (!selectedInc) return null;
              return (
                <div className="p-3 rounded-lg border border-border-subtle bg-canvas/80 space-y-1.5 mt-2 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-text-primary">
                      {selectedInc.incident?.exception_type || 'Incident Details'}
                    </span>
                    <Badge
                      variant={
                        selectedInc.severity?.includes('P1')
                          ? 'danger'
                          : selectedInc.severity?.includes('P2')
                          ? 'warning'
                          : 'default'
                      }
                      size="sm"
                    >
                      {selectedInc.severity || 'P2-High'}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-text-secondary leading-snug">
                    {selectedInc.incident?.error_message || 'No error message provided'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-text-muted font-mono pt-0.5">
                    {selectedInc.incident?.file_path && (
                      <span className="text-purple-400">
                        {selectedInc.incident.file_path}:{selectedInc.incident.line_number}
                      </span>
                    )}
                    <span>•</span>
                    <span>{selectedInc.incident?.users_affected || 0} users</span>
                    <span>•</span>
                    <span>{selectedInc.incident?.event_count || 1} events</span>
                    {selectedInc.culprit?.sha && (
                      <>
                        <span>•</span>
                        <span className="text-cyan-400">commit: {selectedInc.culprit.sha.slice(0, 7)}</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* 2. Target Cluster Dropdown */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-text-primary block">
                Target Cluster <span className="text-danger">*</span>
              </label>
              <span className="text-[10px] text-text-muted font-mono">{clusters.length} clusters active</span>
            </div>

            <select
              required
              value={mergeTargetClusterId}
              onChange={(e) => setMergeTargetClusterId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-canvas border border-border-subtle rounded-md text-text-primary focus:outline-none focus:border-cyan-500 font-mono"
            >
              <option value="">-- Choose Target Root Cause Cluster --</option>
              {clusters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title || c.id} • {c.occurrence_count} events ({c.id})
                </option>
              ))}
            </select>

            {/* Selected Cluster Preview Card */}
            {(() => {
              const selectedCl = clusters.find((c) => c.id === mergeTargetClusterId);
              if (!selectedCl) return null;
              return (
                <div className="p-3 rounded-lg border border-cyan-500/30 bg-cyan-950/20 space-y-1.5 mt-2 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-cyan-300">
                      {selectedCl.title}
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded font-semibold bg-cyan-500/20 text-cyan-400">
                      {selectedCl.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-text-muted font-mono">
                    <span>ID: {selectedCl.id}</span>
                    <span>•</span>
                    <span>{selectedCl.occurrence_count} occurrences</span>
                    <span>•</span>
                    <span>{selectedCl.unique_users_count} users</span>
                    {selectedCl.culprit_commit && (
                      <>
                        <span>•</span>
                        <span className="text-cyan-400">commit: {selectedCl.culprit_commit.slice(0, 7)}</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="p-3 rounded-lg border border-cyan-500/20 bg-cyan-500/5 text-text-muted text-[11px] space-y-1">
            <div className="font-semibold text-cyan-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>SRE Cockpit Merge Override</span>
            </div>
            <p>
              Merging silences the child incident from independent triage alerts and rolls its event counters and unique users into the parent cluster.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border-subtle">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setMergeModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              loading={merging}
              disabled={!mergeChildRunId || !mergeTargetClusterId}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold"
            >
              <GitMerge className="w-3.5 h-3.5 mr-1" />
              <span>Confirm Merge</span>
            </Button>
          </div>
        </form>
      </Dialog>

      {/* DELETE CLUSTER CONFIRMATION DIALOG */}
      <Dialog
        open={!!deleteClusterTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteClusterTarget(null);
        }}
        title="Delete Incident Cluster"
        description="Are you sure you want to delete this incident cluster?"
        className="max-w-md"
      >
        {deleteClusterTarget && (
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-lg border border-danger/30 bg-danger/10 text-text-primary space-y-2">
              <div className="font-semibold text-danger flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                <span>Confirm Permanent Cluster Deletion</span>
              </div>
              <p className="text-[11px] text-text-secondary leading-relaxed">
                Deleting cluster <strong className="font-mono text-text-primary">{deleteClusterTarget.id}</strong> ({deleteClusterTarget.title}) will dissociate all member incidents and remove the rollup statistics.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setDeleteClusterTarget(null)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                loading={deleting}
                onClick={handleDeleteCluster}
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                <span>Delete Cluster</span>
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
