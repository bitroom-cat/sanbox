'use client';

export const runtime = 'edge';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ClustersCockpitView } from '@/components/clusters/ClustersCockpitView';
import { ArrowLeft, FolderKanban } from 'lucide-react';

export default function ProjectClustersPage() {
  const params = useParams();
  const projectId = (params?.projectId as string) || '';

  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation back to Service Hub */}
      <div className="flex items-center justify-between border-b border-border-subtle pb-4">
        <Link
          href={`/app/projects/${projectId}`}
          className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors font-medium group"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to {projectId} Service Hub</span>
        </Link>

        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold text-xs shrink-0 border border-purple-500/20">
            <FolderKanban className="w-3.5 h-3.5" />
          </div>
          <span className="font-mono text-xs text-text-secondary font-semibold">
            {projectId}
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            Project Scoped
          </span>
        </div>
      </div>

      {/* Scoped Cockpit */}
      <ClustersCockpitView scopedProjectId={projectId} />
    </div>
  );
}

