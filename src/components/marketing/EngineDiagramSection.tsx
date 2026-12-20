'use client';

import * as React from 'react';
import { Check, X, ShieldAlert, Cpu, UserCheck, AlertTriangle, ArrowRight, CornerDownRight } from 'lucide-react';

export function EngineDiagramSection() {
  return (
    <section id="how-it-works" className="py-16 sm:py-24 border-b border-border-subtle bg-canvas">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-accent-subtle text-accent font-mono text-caption font-medium border border-accent/20">
            <span>Investigation Engine Architecture</span>
          </div>
          <h2 className="text-title-1 font-semibold text-primary tracking-tight">
            Three bands of authority. No autonomous decisions.
          </h2>
          <p className="text-body text-text-secondary leading-relaxed">
            Deterministic code finds the facts. A bounded LLM only synthesizes the evidence. A human engineer retains final authority before anything is published.
          </p>
        </div>

        {/* The Three Bands Container */}
        <div className="space-y-6">
          {/* BAND 1: EVIDENCE (Deterministic Code) */}
          <div className="p-6 sm:p-7 rounded-xl bg-surface border border-border-subtle space-y-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border-subtle pb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-accent" />
                <h3 className="text-subhead font-mono uppercase tracking-wider font-semibold text-primary">
                  Band 1: Evidence (Deterministic Code)
                </h3>
              </div>
              <span className="text-[11px] font-mono text-text-muted">100% Deterministic • Zero LLM Calls</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { name: 'Receive', desc: 'HMAC-SHA256 signature verification' },
                { name: 'Dedupe', desc: 'SHA-256 crash grouping' },
                { name: 'Release Blame', desc: 'GraphQL blame @ deployed commit' },
                { name: 'Diff Context', desc: 'Commit diff bounded to ~6 KB' },
                { name: 'Severity', desc: 'Deterministic P1/P2/P3 rules' },
                { name: 'Redaction', desc: 'Regex token scrubbing (<0.1ms)' },
              ].map((mod) => (
                <div key={mod.name} className="p-3.5 rounded-md bg-canvas border border-border-subtle space-y-1">
                  <div className="text-dense font-mono font-semibold text-primary">{mod.name}</div>
                  <p className="text-[11px] text-text-muted leading-snug">{mod.desc}</p>
                </div>
              ))}
            </div>

            {/* Failure branch for Blame */}
            <div className="p-3.5 rounded-md bg-canvas/70 border border-dashed border-border-strong flex flex-col sm:flex-row sm:items-center gap-2.5 text-caption font-mono text-text-muted">
              <span className="text-warning flex items-center gap-1 shrink-0 font-semibold">
                <CornerDownRight className="w-3.5 h-3.5" />
                <span>Fallback Branch:</span>
              </span>
              <span>
                If blame is inconclusive or file was squash-merged, Meridian emits the <strong>last 3 commits</strong> on the file with <code className="text-warning">confidence: low</code>. It never invents an author.
              </span>
            </div>
          </div>

          {/* BAND 2: REASONING (Bounded AI) */}
          <div className="p-6 sm:p-7 rounded-xl bg-surface border border-border-strong space-y-6 shadow-xs relative">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border-subtle pb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-info" />
                <h3 className="text-subhead font-mono uppercase tracking-wider font-semibold text-primary">
                  Band 2: Reasoning (Bounded AI)
                </h3>
              </div>
              <span className="text-[11px] font-mono text-text-muted">Single Bounded Prompt Budget • Zero Write Access</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Allowed Output */}
              <div className="p-4 rounded-lg bg-canvas border border-border-subtle space-y-3">
                <div className="flex items-center gap-1.5 text-dense font-semibold text-success font-mono">
                  <Check className="w-4 h-4 text-success" />
                  <span>What the LLM May Output:</span>
                </div>
                <ul className="space-y-2 text-dense text-text-secondary font-sans">
                  <li className="flex items-start gap-2">
                    <span className="font-mono text-accent">•</span>
                    <span><strong>Domain classification:</strong> backend, frontend, database, or infra.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-mono text-accent">•</span>
                    <span><strong>Root-cause hypothesis:</strong> 2-sentence explanation from diff and traceback.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-mono text-accent">•</span>
                    <span><strong>Exactly 3 verification checks:</strong> actionable checklist for on-call triage.</span>
                  </li>
                </ul>
              </div>

              {/* Forbidden Output */}
              <div className="p-4 rounded-lg bg-canvas border border-border-subtle space-y-3">
                <div className="flex items-center gap-1.5 text-dense font-semibold text-danger font-mono">
                  <X className="w-4 h-4 text-danger" />
                  <span>What the LLM May NEVER Choose:</span>
                </div>
                <ul className="space-y-2 text-dense text-text-muted font-sans">
                  <li className="flex items-start gap-2">
                    <span className="font-mono text-danger">•</span>
                    <span><strong>Suspect commit SHA:</strong> Selected strictly by git blame at release.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-mono text-danger">•</span>
                    <span><strong>Author / Assignee:</strong> Selected strictly by version history.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-mono text-danger">•</span>
                    <span><strong>Severity level:</strong> Evaluated strictly by deterministic user/event rules.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-mono text-danger">•</span>
                    <span><strong>Code modification:</strong> Zero file write or branch push permissions.</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Failure branch for LLM */}
            <div className="p-3.5 rounded-md bg-canvas/70 border border-dashed border-border-strong flex flex-col sm:flex-row sm:items-center gap-2.5 text-caption font-mono text-text-muted">
              <span className="text-warning flex items-center gap-1 shrink-0 font-semibold">
                <CornerDownRight className="w-3.5 h-3.5" />
                <span>Fallback Branch:</span>
              </span>
              <span>
                If the LLM provider experiences downtime or schema failure, Meridian emits a <strong>plain deterministic template</strong> containing raw stack and blame evidence. It never stalls.
              </span>
            </div>
          </div>

          {/* BAND 3: HUMAN CONTROL (Authority & Gate) */}
          <div className="p-6 sm:p-7 rounded-xl bg-surface border-2 border-draft/40 space-y-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border-subtle pb-4">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-draft animate-pulse" />
                <h3 className="text-subhead font-mono uppercase tracking-wider font-semibold text-primary">
                  Band 3: Human Control (Authority Gate)
                </h3>
              </div>
              <span className="text-[11px] font-mono text-draft font-medium">Draft Staged • Mandatory Approval</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {[
                { step: '1. Inspect', title: 'Review Diff & Evidence', desc: 'Examine suspect commit diff and failing frame context in cockpit.' },
                { step: '2. Edit', title: 'Refine Checklist', desc: 'Optionally modify suggested fix or re-assign to another team member.' },
                { step: '3. Decide', title: 'Approve or Dismiss', desc: 'Sign off with single click or discard non-actionable incident.' },
                { step: '4. Publish', title: 'GitHub Issue Created', desc: 'Issue dispatched with fingerprint label and notification card.' },
              ].map((c) => (
                <div key={c.step} className="p-4 rounded-md bg-canvas border border-border-subtle space-y-1.5">
                  <div className="font-mono text-[11px] text-draft font-semibold">{c.step}</div>
                  <div className="text-dense font-semibold text-primary">{c.title}</div>
                  <p className="text-[11px] text-text-secondary leading-snug">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
