'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { AlertCircle, GitCommit, UserCheck, ArrowRight, Sparkles } from 'lucide-react';
import { LANDING_CONTENT } from '@/content/landing';

export function HowItWorksSection() {
  const { tag, title, subtitle, steps } = LANDING_CONTENT.howItWorks;

  const ICONS = [AlertCircle, GitCommit, UserCheck];

  return (
    <section id="how-it-works" className="py-20 sm:py-28 border-b border-border-subtle bg-canvas relative overflow-hidden">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Section Heading */}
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

        {/* 3 Steps Grid with Animated Connecting Line */}
        <div className="relative">
          {/* Desktop Connecting Line (hidden on mobile) */}
          <div className="hidden lg:block absolute top-1/2 left-[15%] right-[15%] -translate-y-8 h-0.5 z-0 pointer-events-none">
            <svg className="w-full h-full overflow-visible">
              <line
                x1="0"
                y1="0"
                x2="100%"
                y2="0"
                stroke="currentColor"
                strokeWidth="2"
                strokeDasharray="6 6"
                className="text-border-subtle"
              />
              <motion.line
                x1="0"
                y1="0"
                x2="100%"
                y2="0"
                stroke="#ec4899"
                strokeWidth="2.5"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: 'easeInOut' }}
              />
            </svg>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
            {steps.map((item, idx) => {
              const Icon = ICONS[idx];
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.2 }}
                  className="p-7 rounded-2xl border border-white/10 dark:border-white/5 bg-surface/70 backdrop-blur-xl shadow-lg hover:shadow-2xl hover:border-pink-500/40 transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1.5"
                >
                  <div className="space-y-4">
                    {/* Step badge + Icon */}
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center group-hover:scale-110 group-hover:bg-pink-500/20 transition-all">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="font-mono text-2xl font-bold text-text-muted/40 group-hover:text-pink-500/50 transition-colors">
                        {item.step}
                      </span>
                    </div>

                    <h3 className="text-subhead font-semibold text-text-primary tracking-tight">
                      {item.title}
                    </h3>

                    <p className="text-dense text-text-secondary leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-border-subtle/50">
                    <Link
                      href={item.docsHref}
                      className="inline-flex items-center gap-1.5 text-caption font-medium text-pink-400 hover:text-pink-300 transition-colors"
                    >
                      <span>Learn more</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
