'use client';

import React, { useState, useEffect } from 'react';
import { SlidersHorizontal, ChevronDown, ChevronUp } from 'lucide-react';
import { getSandboxMode, setSandboxMode, type SandboxMode } from '@/lib/sandbox-mock-data';
import { useWorkspace } from '@/context/WorkspaceContext';

const MODES: { id: SandboxMode; label: string }[] = [
  { id: 'populated', label: 'Populated' },
  { id: 'empty', label: 'Empty' },
  { id: 'loading', label: 'Loading' },
  { id: 'error', label: 'Error' },
];

export function SandboxStateToggle() {
  const { refreshProjects, refreshMetrics, refreshGitHubStatus } = useWorkspace();
  const [mode, setMode] = useState<SandboxMode>('populated');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setMode(getSandboxMode());
  }, []);

  const handleSelect = (nextMode: SandboxMode) => {
    setMode(nextMode);
    setSandboxMode(nextMode);
    void Promise.all([refreshProjects(), refreshMetrics(), refreshGitHubStatus()]);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 text-xs">
      <div className="rounded-lg border border-border-strong bg-surface/95 backdrop-blur-xs shadow-lg overflow-hidden">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex items-center gap-2 px-3 py-1.5 text-text-primary hover:bg-hover font-medium"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-purple-500" />
          <span>Sandbox:</span>
          <span className="font-mono text-purple-400 capitalize">{mode}</span>
          {open ? <ChevronDown className="w-3.5 h-3.5 text-text-muted" /> : <ChevronUp className="w-3.5 h-3.5 text-text-muted" />}
        </button>

        {open && (
          <div className="border-t border-border-subtle p-1.5 flex items-center gap-1 bg-surface-raised">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelect(m.id)}
                className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                  mode === m.id
                    ? 'bg-purple-600 text-white'
                    : 'text-text-secondary hover:bg-hover hover:text-text-primary'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
