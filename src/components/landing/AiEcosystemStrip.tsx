'use client';

import * as React from 'react';
import { LANDING_CONTENT } from '@/content/landing';
import { Cpu, Sparkles, Shield, CheckCircle2 } from 'lucide-react';

export function AiEcosystemStrip() {
  const { label, sublabel, models } = LANDING_CONTENT.aiEcosystem;

  return (
    <section className="py-12 border-b border-border-subtle bg-surface/30 relative">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Strip Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 text-center md:text-left">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-pink-400 font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Multi-Model Foundation Layer</span>
            </div>
            <h3 className="text-subhead sm:text-title-3 font-semibold text-text-primary tracking-tight">
              {label}
            </h3>
            <p className="text-caption sm:text-dense text-text-secondary">
              {sublabel}
            </p>
          </div>

          <div className="flex items-center justify-center md:justify-end gap-2 text-[11px] font-mono text-text-muted">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Zero Push Rights • Bounded Token Budget</span>
          </div>
        </div>

        {/* AI Models Grid / Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {models.map((m, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl border border-white/10 dark:border-white/5 bg-surface/60 hover:bg-surface hover:border-pink-500/30 transition-all group flex flex-col justify-between gap-2 shadow-xs hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <span className="w-2 h-2 rounded-full bg-pink-500/80 group-hover:bg-pink-400 transition-colors" />
                <span className="text-[10px] font-mono font-medium text-text-muted group-hover:text-pink-400 transition-colors">
                  {m.badge}
                </span>
              </div>

              <div>
                <div className="text-xs font-semibold text-text-primary group-hover:text-pink-400 transition-colors">
                  {m.name}
                </div>
                <div className="text-[10px] text-text-muted font-mono leading-tight mt-0.5">
                  {m.role}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
