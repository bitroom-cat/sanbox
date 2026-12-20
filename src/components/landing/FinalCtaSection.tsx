'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Terminal, Sparkles } from 'lucide-react';
import { LANDING_CONTENT } from '@/content/landing';
import { Magnet } from '@/components/ui/Magnet';

export function FinalCtaSection() {
  const { headline, subtext, primaryBtn, secondaryBtn } = LANDING_CONTENT.cta;

  return (
    <section className="py-24 sm:py-32 border-b border-border-subtle bg-canvas relative overflow-hidden text-center">
      {/* Ambient background bloom */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[350px] bg-pink-500/15 blur-[160px] rounded-full pointer-events-none" />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 relative z-10">
        <div className="space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-pink-400 bg-pink-500/10 border border-pink-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ready for Production</span>
          </div>

          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-text-primary">
            {headline}
          </h2>

          <p className="text-subhead sm:text-title-3 text-text-secondary leading-relaxed">
            {subtext}
          </p>
        </div>

        {/* Action Buttons with Magnet Effect */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <Magnet magnetStrength={0.35} padding={30}>
            <Link
              href="/app/runs"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-semibold text-dense shadow-[0_0_28px_rgba(236,72,153,0.4)] hover:shadow-[0_0_36px_rgba(236,72,153,0.6)] transition-all active:scale-[0.98]"
            >
              <span>{primaryBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Magnet>

          <Magnet magnetStrength={0.3} padding={25}>
            <Link
              href="/docs"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl border border-border-strong hover:border-pink-500/50 bg-surface/70 hover:bg-surface text-text-primary font-medium text-dense transition-all"
            >
              <BookOpen className="w-4 h-4 text-pink-400" />
              <span>{secondaryBtn}</span>
            </Link>
          </Magnet>
        </div>

        {/* Quick terminal snippet */}
        <div className="pt-6">
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-surface/60 border border-white/10 dark:border-white/5 font-mono text-caption text-text-muted shadow-sm">
            <Terminal className="w-3.5 h-3.5 text-pink-400" />
            <span>pip install sentry-sdk</span>
            <span className="text-border-strong">•</span>
            <span className="text-emerald-400">Zero code changes required</span>
          </div>
        </div>
      </div>
    </section>
  );
}
