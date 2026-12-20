'use client';

import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, GitCommit, FileText, CheckCircle2, Sparkles, ArrowDown } from 'lucide-react';

export function HeroVisual() {
  const shouldReduceMotion = useReducedMotion();
  const [cycle, setCycle] = React.useState(0);
  const [phase, setPhase] = React.useState<0 | 1 | 2>(0);

  // 8-second repeating cycle:
  // Phase 0: 0s-2.5s (Step 1: Production Crash)
  // Phase 1: 2.5s-5s  (Step 2: Breaking Commit)
  // Phase 2: 5s-7.5s  (Step 3: GitHub Issue Approved)
  React.useEffect(() => {
    if (shouldReduceMotion) return;

    const interval = setInterval(() => {
      setCycle((c) => c + 1);
    }, 8000);

    return () => clearInterval(interval);
  }, [shouldReduceMotion]);

  React.useEffect(() => {
    if (shouldReduceMotion) return;

    setPhase(0);
    const t1 = setTimeout(() => setPhase(1), 2400);
    const t2 = setTimeout(() => setPhase(2), 4800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [cycle, shouldReduceMotion]);

  return (
    <div className="relative w-full max-w-[500px] mx-auto select-none">
      {/* Ambient Depth Glows */}
      <div className="absolute -top-12 -left-12 w-64 h-64 bg-pink-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-accent/15 rounded-full blur-3xl pointer-events-none" />

      {/* Main Glassmorphic Card */}
      <div className="relative rounded-3xl border border-white/10 dark:border-white/10 bg-surface/75 backdrop-blur-2xl p-5 sm:p-7 shadow-2xl overflow-hidden space-y-4">
        {/* Card Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-border-subtle/60 text-caption font-mono">
          <div className="flex items-center gap-2">


          </div>

          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium bg-pink-500/10 text-pink-400 border border-pink-500/20">
              {phase === 0 ? 'Step 1/3: Ingestion' : phase === 1 ? 'Step 2/3: Git Correlation' : 'Step 3/3: Human Sign-off'}
            </span>
          </div>
        </div>

        {/* 3 Sequential Pipeline Blocks */}
        <div className="space-y-2 relative z-10 py-1">
          {/* BLOCK 1: PRODUCTION CRASH DETECTED */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.9 }}
            animate={{
              borderColor: phase === 0 ? 'rgba(236, 72, 153, 0.7)' : 'rgba(255, 255, 255, 0.08)',
              backgroundColor: phase === 0 ? 'rgba(236, 72, 153, 0.06)' : 'rgba(17, 20, 27, 0.65)',
              boxShadow: phase === 0 ? '0 0 20px rgba(236, 72, 153, 0.15)' : 'none',
              scale: phase === 0 ? 1.01 : 1,
            }}
            transition={{ duration: 0.4 }}
            className="p-4 rounded-2xl border transition-all"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${phase === 0 ? 'bg-pink-500/20 text-pink-400 shadow-[0_0_12px_rgba(236,72,153,0.3)]' : 'bg-surface text-text-muted'
                    }`}
                >
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-dense font-semibold text-text-primary">
                    Production Crash Detected
                  </div>
                  <div className="text-[11px] text-text-secondary mt-0.5">
                    Live exception caught in your deployed application
                  </div>
                </div>
              </div>

              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-surface border border-border-subtle text-text-muted shrink-0">
                Incoming
              </span>
            </div>
          </motion.div>

          {/* VERTICAL CONNECTOR 1 */}
          <div className="h-6 relative flex items-center justify-center">
            <div className="w-0.5 h-full bg-border-subtle/60 relative">
              <motion.div
                animate={{
                  top: phase >= 1 ? '100%' : '0%',
                  opacity: phase >= 1 ? [1, 0] : 1,
                }}
                transition={{ duration: 0.6, ease: 'easeInOut' }}
                className="absolute left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-pink-500 shadow-[0_0_8px_#ec4899]"
              />
            </div>
          </div>

          {/* BLOCK 2: BREAKING COMMIT IDENTIFIED */}
          <motion.div
            animate={{
              borderColor: phase === 1 ? 'rgba(139, 92, 246, 0.7)' : 'rgba(255, 255, 255, 0.08)',
              backgroundColor: phase === 1 ? 'rgba(139, 92, 246, 0.08)' : 'rgba(17, 20, 27, 0.65)',
              boxShadow: phase === 1 ? '0 0 20px rgba(139, 92, 246, 0.15)' : 'none',
              scale: phase === 1 ? 1.01 : 1,
              opacity: phase >= 1 ? 1 : 0.5,
            }}
            transition={{ duration: 0.4 }}
            className="p-4 rounded-2xl border transition-all"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${phase === 1 ? 'bg-purple-500/20 text-purple-400 shadow-[0_0_12px_rgba(139,92,246,0.3)]' : 'bg-surface text-text-muted'
                    }`}
                >
                  <GitCommit className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-dense font-semibold text-text-primary">
                    Breaking Commit Identified
                  </div>
                  <div className="text-[11px] text-text-secondary mt-0.5">
                    Git blame automatically pins the suspect commit & author
                  </div>
                </div>
              </div>

              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium text-purple-400 bg-purple-500/10 border border-purple-500/20 shrink-0">
                Git Blame
              </span>
            </div>
          </motion.div>

          {/* VERTICAL CONNECTOR 2 */}
          <div className="h-6 relative flex items-center justify-center">
            <div className="w-0.5 h-full bg-border-subtle/60 relative">
              <motion.div
                animate={{
                  top: phase >= 2 ? '100%' : '0%',
                  opacity: phase >= 2 ? [1, 0] : 1,
                }}
                transition={{ duration: 0.6, ease: 'easeInOut' }}
                className="absolute left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_8px_#8b5cf6]"
              />
            </div>
          </div>

          {/* BLOCK 3: GITHUB ISSUE PREPARED FOR SIGN-OFF */}
          <motion.div
            animate={{
              borderColor: phase === 2 ? 'rgba(16, 185, 129, 0.7)' : 'rgba(255, 255, 255, 0.08)',
              backgroundColor: phase === 2 ? 'rgba(16, 185, 129, 0.06)' : 'rgba(17, 20, 27, 0.65)',
              boxShadow: phase === 2 ? '0 0 20px rgba(16, 185, 129, 0.15)' : 'none',
              scale: phase === 2 ? 1.01 : 1,
              opacity: phase >= 2 ? 1 : 0.45,
            }}
            transition={{ duration: 0.4 }}
            className="p-4 rounded-2xl border transition-all"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${phase === 2 ? 'bg-emerald-500/20 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.3)]' : 'bg-surface text-text-muted'
                    }`}
                >
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-dense font-semibold text-text-primary">
                    GitHub Issue Prepared
                  </div>
                  <div className="text-[11px] text-text-secondary mt-0.5">
                    Clear root-cause explanation drafted • Awaiting sign-off
                  </div>
                </div>
              </div>

              {phase === 2 ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-caption font-semibold font-mono shadow-xs shrink-0"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approved ✓</span>
                </motion.div>
              ) : (
                <span className="text-[10px] font-mono text-text-muted shrink-0">
                  Pending
                </span>
              )}
            </div>
          </motion.div>
        </div>

        {/* Card Footer */}
        <div className="pt-3 border-t border-border-subtle/50 flex items-center justify-between text-[11px] font-mono text-text-muted">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-pink-500" />
            <span>Fully automated facts • Human decides</span>
          </span>
          <span className="text-text-muted/70">8s flow</span>
        </div>
      </div>
    </div>
  );
}
