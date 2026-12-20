'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Play, Sparkles, CheckCircle2, Video } from 'lucide-react';
import { LANDING_CONTENT } from '@/content/landing';
import { HeroVisual } from './HeroVisual';
import { Magnet } from '@/components/ui/Magnet';

export function HeroSection() {
  const shouldReduceMotion = useReducedMotion();
  const { headline, subtext, ctaPrimary, ctaSecondary, reassurance } = LANDING_CONTENT.hero;

  const scrollToHowItWorks = (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById('how-it-works');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToDemoVideo = (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById('demo-video');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative pt-24 pb-16 sm:pt-32 sm:pb-24 border-b border-border-subtle bg-canvas overflow-hidden">
      {/* Background Subtle Gradient & Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-pink-500/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Headline, Subtext, Actions */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Pill Badge */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-pink-400 bg-pink-500/10 border border-pink-500/20"
            >

            </motion.div>

            {/* Main Headline */}
            <motion.h1
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-text-primary leading-[1.12]"
            >
              Every incident leaves footprints.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-fuchsia-400 to-accent">
                Meridian follows them.
              </span>
            </motion.h1>

            {/* Subtext (strictly concise) */}
            <motion.p
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-subhead sm:text-title-3 text-text-secondary max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              {subtext}
            </motion.p>

            {/* Actions: Primary CTA + Secondary Scroll button */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2"
            >
              <Magnet magnetStrength={0.35} padding={30}>
                <Link
                  href="/app/runs"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-semibold text-dense shadow-[0_0_24px_rgba(236,72,153,0.35)] hover:shadow-[0_0_32px_rgba(236,72,153,0.5)] transition-all active:scale-[0.98]"
                >
                  <span>{ctaPrimary}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Magnet>

              <Magnet magnetStrength={0.3} padding={25}>
                <button
                  type="button"
                  onClick={scrollToHowItWorks}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg border border-border-strong hover:border-pink-500/50 bg-surface/70 hover:bg-surface text-text-primary font-medium text-dense transition-all"
                >
                  <span>{ctaSecondary}</span>
                </button>
              </Magnet>

              <Magnet magnetStrength={0.3} padding={25}>
                <button
                  type="button"
                  onClick={scrollToDemoVideo}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg border border-pink-500/30 hover:border-pink-500 bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 font-semibold text-dense transition-all shadow-xs"
                >
                  <Play className="w-3.5 h-3.5 text-pink-400 fill-current" />
                  <span>Simulation Video</span>
                </button>
              </Magnet>
            </motion.div>

            {/* Reassurance text */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex items-center justify-center lg:justify-start gap-2 text-caption text-text-muted font-mono pt-1"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{reassurance}</span>
            </motion.div>
          </div>

          {/* Right Column: Animated Hero Visual */}
          <div className="lg:col-span-5 flex justify-center">
            <HeroVisual />
          </div>
        </div>
      </div>
    </section>
  );
}
