'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { LANDING_CONTENT } from '@/content/landing';
import {
  AlertTriangle,
  GitCommit,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  FileCode,
  Clock,
  ExternalLink,
} from 'lucide-react';

export function ProductPreviewSection() {
  const { tag, title, subtitle, mockIncident } = LANDING_CONTENT.productPreview;
  const [approved, setApproved] = React.useState(false);

  return (
    <section className="py-20 sm:py-28 border-b border-border-subtle bg-surface/20 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-pink-500/10 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12 relative z-10">
        {/* Section Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-pink-400 bg-pink-500/10 border border-pink-500/20">
            <span>{tag}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-primary">
            {title}
          </h2>
          <p className="text-subhead text-text-secondary leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Polished Mockup Cockpit (Art Piece) */}
        <div className="rounded-3xl border border-white/10 dark:border-white/10 bg-canvas/80 backdrop-blur-2xl shadow-2xl overflow-hidden max-w-4xl mx-auto">
          {/* Cockpit Titlebar */}
          <div className="px-6 py-4 border-b border-border-subtle/70 bg-surface/60 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-danger animate-pulse" />
              <div>
                <span className="text-caption font-mono uppercase tracking-wider text-pink-400 font-semibold mr-2">
                  Example Incident
                </span>
                <span className="font-mono text-sm font-bold text-text-primary">
                  {mockIncident.exception}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs text-text-muted">
              <span>Service: </span>
              <span className="text-text-primary font-medium">{mockIncident.service}</span>
              <span className="text-border-strong mx-1">•</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-danger/15 text-danger border border-danger/30 uppercase">
                {mockIncident.severity}
              </span>
            </div>
          </div>

          {/* Cockpit Content Grid */}
          <div className="p-6 sm:p-8 space-y-6">
            {/* Meta Row: Failing Frame & Blamed Commit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-border-subtle bg-surface/50 space-y-1">
                <span className="text-[11px] font-mono uppercase text-text-muted">
                  Failing Stack Frame
                </span>
                <div className="font-mono text-sm font-semibold text-text-primary">
                  {mockIncident.file}
                </div>
                <div className="text-[11px] text-text-muted">
                  {mockIncident.affectedUsers} users affected in last 10m
                </div>
              </div>

              <div className="p-4 rounded-xl border border-border-subtle bg-surface/50 space-y-1">
                <span className="text-[11px] font-mono uppercase text-text-muted">
                  Suspect Author & Commit
                </span>
                <div className="font-mono text-sm font-semibold text-accent flex items-center gap-2">
                  <GitCommit className="w-4 h-4 shrink-0" />
                  <span>{mockIncident.author}</span>
                  <span className="text-text-muted text-xs font-normal">
                    ({mockIncident.commitSha})
                  </span>
                </div>
                <div className="text-[11px] text-text-muted truncate">
                  &quot;{mockIncident.commitMsg}&quot;
                </div>
              </div>
            </div>

            {/* Animated Diff Snippet (Animates into view) */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="p-4 sm:p-5 rounded-2xl border border-border-subtle bg-canvas font-mono text-xs space-y-2 overflow-x-auto shadow-inner"
            >
              <div className="flex items-center justify-between pb-2 border-b border-border-subtle/50 text-[11px] text-text-muted">
                <span className="flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-pink-400" />
                  <span>Suspect Unified Diff (Git Blame Frame Match)</span>
                </span>
                <span>services/payment.py</span>
              </div>

              <div className="space-y-1 text-[12px] leading-relaxed">
                {mockIncident.diffSnippet.map((line, idx) => (
                  <div
                    key={idx}
                    className={`px-2 py-0.5 rounded-sm ${
                      line.type === 'delete'
                        ? 'bg-danger/15 text-danger font-medium'
                        : line.type === 'add'
                        ? 'bg-emerald-500/15 text-emerald-400 font-medium'
                        : 'text-text-muted'
                    }`}
                  >
                    {line.line}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Animated Bounded AI Summary & Verification Checks */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="p-5 rounded-2xl border border-pink-500/20 bg-pink-950/10 space-y-4"
            >
              <div className="flex items-center gap-2 text-dense font-mono font-semibold text-pink-400">
                <Sparkles className="w-4 h-4" />
                <span>Bounded AI Hypothesis & Checklist</span>
              </div>

              <p className="text-dense text-text-secondary leading-relaxed">
                {mockIncident.hypothesis}
              </p>

              <div className="space-y-2 pt-2 border-t border-pink-500/15">
                <span className="text-[11px] font-mono uppercase tracking-wider text-text-muted">
                  Actionable Verification Checks:
                </span>
                <ul className="space-y-1.5 text-dense text-text-secondary">
                  {mockIncident.checks.map((check, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-pink-400 font-mono text-caption font-bold">
                        {idx + 1}.
                      </span>
                      <span>{check}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

            {/* Approval Footer Action */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-caption text-text-muted font-mono">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Issue will be published under your authenticated GitHub App credentials</span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                {approved ? (
                  <div className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-dense font-semibold font-mono animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Published to GitHub (#342)</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setApproved(true)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-semibold text-dense shadow-md hover:shadow-pink-500/25 transition-all active:scale-95"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve & Publish Issue</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Subtle documentation link */}
        <div className="text-center pt-2">
          <Link
            href="/docs/how-it-works"
            className="inline-flex items-center gap-1.5 text-dense font-medium text-pink-400 hover:text-pink-300 transition-colors"
          >
            <span>Read full investigation lifecycle documentation</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
