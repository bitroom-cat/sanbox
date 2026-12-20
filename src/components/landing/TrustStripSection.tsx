'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { LANDING_CONTENT } from '@/content/landing';
import { ShieldCheck, UserCheck, EyeOff, Code, ArrowRight } from 'lucide-react';

export function TrustStripSection() {
  const { tag, title, subtitle, cards } = LANDING_CONTENT.trust;

  const ICON_MAP = {
    Code: Code,
    UserCheck: UserCheck,
    EyeOff: EyeOff,
    ShieldCheck: ShieldCheck,
  };

  return (
    <section className="py-20 sm:py-28 border-b border-border-subtle bg-canvas relative overflow-hidden">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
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

        {/* 4 Art-Piece Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((card, idx) => {
            const Icon = ICON_MAP[card.iconName];
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="p-6 rounded-2xl border border-white/10 dark:border-white/5 bg-surface/60 backdrop-blur-xl shadow-lg hover:shadow-2xl hover:border-pink-500/40 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Subtle top card glow */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-pink-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface border border-border-subtle text-text-muted">
                      {card.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-subhead font-semibold text-text-primary tracking-tight">
                      {card.title}
                    </h3>
                    <div className="text-caption font-mono text-pink-400/90 font-medium mt-0.5">
                      {card.subtitle}
                    </div>
                  </div>

                  <p className="text-dense text-text-secondary leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Subtle documentation link */}
        <div className="text-center pt-2">
          <Link
            href="/docs/architecture"
            className="inline-flex items-center gap-1.5 text-dense font-medium text-pink-400 hover:text-pink-300 transition-colors"
          >
            <span>Read security architecture & guarantees in docs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
