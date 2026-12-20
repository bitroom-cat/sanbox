import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { INTEGRATIONS_CONTENT } from '@/content/integrations';
import { LazySection } from '@/components/landing/LazySection';
import { IntegrationsOrbitClient } from '@/components/landing/IntegrationsOrbitClient';

// Config tunables (radii, speeds, counts, heights)
export const INTEGRATIONS_ORBIT_CONFIG = {
  radii: {
    innerDesktopPx: 115,
    innerMobilePx: 85,
    middleDesktopPx: 188,
    middleMobilePx: 138,
    outerDesktopPx: 258,
    outerMobilePx: 185,
  },
  speeds: {
    innerRevolutionSeconds: 38,
    middleRevolutionSeconds: 52,
    outerRevolutionSeconds: 74,
  },
  counts: {
    readyConnectors: 3,
    aiConnectors: 5,
    soonConnectors: 3,
  },
  reservedHeightPx: 720,
};

/**
 * IntegrationsOrbit (Server Component)
 * Animated solar-system layout showcasing native telemetry, git provider,
 * issue tracking integrations, and bounded AI reasoning models orbiting the Meridian core.
 */
export function IntegrationsOrbit() {
  const { heading, subtext, linkText, linkHref, ready, ai, soon } =
    INTEGRATIONS_CONTENT;
  const allConnectors = [...ready, ...ai, ...soon];

  return (
    <section
      id="integrations"
      aria-label="Integrations and AI ecosystem"
      className="py-20 sm:py-28 border-b border-border-subtle bg-surface/20 relative overflow-hidden"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="text-center space-y-3.5 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-pink-500 dark:text-pink-400 bg-pink-500/10 border border-pink-500/20">
            <span>Ecosystem & AI Models</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-primary">
            {heading}
          </h2>

          <p className="text-subhead text-text-secondary leading-relaxed">
            {subtext}
          </p>
        </div>

        {/* Solar System Diagram wrapped in LazySection with reserved height */}
        <LazySection
          minHeight={INTEGRATIONS_ORBIT_CONFIG.reservedHeightPx}
          rootMargin="250px"
          className="flex items-center justify-center overflow-visible"
        >
          <div className="w-full flex flex-col items-center justify-center">
            {/* The interactive 3-ring solar-system diagram */}
            <IntegrationsOrbitClient />

            {/* Mobile (under 640px) connector list */}
            <div className="w-full sm:hidden mt-8 pt-6 border-t border-border-subtle/60">
              <div className="text-xs font-mono uppercase tracking-wider text-text-muted mb-4 text-center">
                Supported Ecosystem & AI Engines
              </div>

              <div className="grid grid-cols-1 gap-3">
                {allConnectors.map((item) => (
                  <div
                    key={item.id}
                    className={`p-4 rounded-xl border backdrop-blur-md flex flex-col justify-between gap-1.5 ${
                      item.type === 'ai'
                        ? 'bg-purple-500/5 border-purple-500/25'
                        : item.status === 'ready'
                        ? 'bg-surface/75 border-border-subtle'
                        : 'bg-surface/40 border-dashed border-border-subtle/70 opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-text-primary">
                        {item.name}
                      </span>
                      {item.type === 'ai' ? (
                        <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400 border border-purple-500/30">
                          <Sparkles className="w-3 h-3" />
                          <span>AI Engine</span>
                        </span>
                      ) : item.status === 'ready' ? (
                        <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Ready</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                          <Clock className="w-3 h-3" />
                          <span>Soon</span>
                        </span>
                      )}
                    </div>

                    <div className="text-[11px] font-mono text-pink-400">
                      {item.category}
                    </div>

                    <p className="text-[12px] text-text-secondary leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Semantic list for screen readers and SEO */}
            <ul className="sr-only" aria-label="Available integrations and AI models list">
              {allConnectors.map((item) => (
                <li key={item.id}>
                  <h3>
                    {item.name} ({item.type === 'ai' ? 'AI Model' : item.status === 'ready' ? 'Ready' : 'Upcoming'})
                  </h3>
                  <p>Category: {item.category}</p>
                  <p>{item.description}</p>
                </li>
              ))}
            </ul>

            {/* Link under the diagram */}
            <div className="text-center pt-8 sm:pt-6">
              <Link
                href={linkHref}
                className="group inline-flex items-center gap-1.5 text-dense font-medium text-pink-500 hover:text-pink-400 dark:text-pink-400 dark:hover:text-pink-300 transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-pink-500 rounded-md px-3 py-1.5"
              >
                <span>{linkText}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </LazySection>
      </div>
    </section>
  );
}
