'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { RunItem } from '@/lib/api';
import { Lock, Sparkles, KeyRound, Coins, ArrowUpRight, Github, ExternalLink } from 'lucide-react';

export function GitHubIssueBadge({ run }: { run: Partial<RunItem> }) {
  const url = run.github_issue_url || run.issue_url;
  if (url) {
    const labelNum = run.github_issue_number ? `#${run.github_issue_number}` : url.split('/').pop();
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 text-xs font-mono font-semibold transition-colors"
      >
        <Github className="w-3.5 h-3.5" />
        <span>Issue {labelNum || ''}</span>
        <ExternalLink className="w-3 h-3" />
      </a>
    );
  }

  if (run.github_issue_state === 'draft_pending_approval') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-purple-500/30 bg-purple-500/10 text-purple-400 text-[11px] font-mono">
        <Github className="w-3 h-3" />
        <span>Draft Pending Approval</span>
      </span>
    );
  }

  if (run.github_issue_state === 'skipped_locked') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-amber-500/30 bg-amber-500/10 text-amber-400 text-[11px] font-mono">
        <Lock className="w-3 h-3" />
        <span>GitHub Dispatch Locked</span>
      </span>
    );
  }

  return null;
}

export function IncidentActionBanner({
  run,
  onAnalyzeNow,
}: {
  run: RunItem;
  onAnalyzeNow?: () => Promise<void>;
}) {
  const [analyzing, setAnalyzing] = useState(false);

  const aiStatus = run.ai_status;
  const reason = run.ai_lock_reason;
  if (!aiStatus || aiStatus === 'analyzed') {
    return null;
  }

  const handleAnalyze = async () => {
    if (!onAnalyzeNow) return;
    setAnalyzing(true);
    try {
      await onAnalyzeNow();
    } finally {
      setAnalyzing(false);
    }
  };

  if (aiStatus === 'locked') {
    let title = 'AI Investigation Locked';
    let desc = 'Top up credits or upgrade to unlock full root-cause analysis, GitHub issue dispatch, and MCP Tools 2-4.';
    let ctaLabel = 'Upgrade to Team ($29/mo)';
    let ctaHref = '/app/plan';
    let IconComp = ArrowUpRight;

    if (reason === 'out_of_credits') {
      title = 'AI Credits Exhausted — Top Up PAYG or Upgrade';
      desc = 'Included credits and Prepaid PAYG wallet are empty. Purchase a $10 / $25 / $50 PAYG credit pack or upgrade.';
      ctaLabel = 'Top Up PAYG Credits';
      ctaHref = '/app/plan';
      IconComp = Coins;
    } else if (reason === 'quota_reached') {
      title = 'Free Tier BYOK Limit Reached — Upgrade to Team ($29)';
      desc = 'Daily or monthly BYOK limit (10/day, 150/mo) reached. Upgrade to Team ($29/mo) for 1,500 managed credits & 14-day hot retention.';
      ctaLabel = 'Upgrade to $29';
      ctaHref = '/app/plan';
      IconComp = ArrowUpRight;
    } else if (reason === 'byok_invalid') {
      title = 'Invalid BYOK API Key — Action Required';
      desc = 'Your configured customer BYOK API key was rejected by the upstream provider. Update your key in Workspace Settings.';
      ctaLabel = 'Fix BYOK Key';
      ctaHref = '/app/settings';
      IconComp = KeyRound;
    }

    return (
      <div className="p-4 sm:p-5 rounded-xl border border-rose-500/35 bg-rose-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-rose-400" />
            <span className="text-sm font-bold text-text-primary">{title}</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-rose-500/20 text-rose-300 border border-rose-500/30">
              {reason || 'locked'}
            </span>
          </div>
          <p className="text-xs text-text-muted">{desc}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
          >
            <IconComp className="w-3.5 h-3.5" />
            <span>{ctaLabel}</span>
          </Link>
          {onAnalyzeNow && (
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={analyzing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border-subtle bg-surface hover:bg-hover text-xs font-medium text-text-primary transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>{analyzing ? 'Analyzing...' : 'Analyze Now'}</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="space-y-0.5">
        <div className="text-xs font-semibold text-text-primary">
          {aiStatus === 'provider_unavailable'
            ? 'AI Provider Temporarily Unavailable'
            : 'Pending AI Root-Cause Analysis'}
        </div>
        <p className="text-xs text-text-muted">
          Trigger bounded investigation via Pipeline Engine (:8001) to generate RCA, blame correlation, and draft issues.
        </p>
      </div>
      {onAnalyzeNow && (
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={analyzing}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold transition-colors shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{analyzing ? 'Analyzing...' : 'Analyze Now'}</span>
        </button>
      )}
    </div>
  );
}
