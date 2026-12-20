'use client';

import * as React from 'react';
import { Play, Sparkles, Video, ExternalLink, CheckCircle2 } from 'lucide-react';

export function SimulationVideoSection() {
  const VIDEO_URL = 'https://res.cloudinary.com/hq2sjc4o/video/upload/v1792526074/video_1.mp4';

  return (
    <section id="demo-video" className="py-20 sm:py-28 border-b border-border-subtle bg-surface/30 relative overflow-hidden">
      {/* Ambient Radial Lights */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[450px] bg-pink-500/10 blur-[160px] rounded-full pointer-events-none" />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12 relative z-10">
        {/* Section Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-pink-400 bg-pink-500/10 border border-pink-500/20">
            <Video className="w-3.5 h-3.5" />
            <span>Interactive Video Walkthrough</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-text-primary">
            Watch the new version in action.
          </h2>
          <p className="text-subhead text-text-secondary leading-relaxed">
            See the full dual-gate triage simulation: from incoming crash envelope to git blame correlation and human sign-off.
          </p>
        </div>

        {/* Video Player Card */}
        <div className="max-w-4xl mx-auto rounded-3xl border border-white/10 dark:border-white/10 bg-canvas/90 backdrop-blur-2xl shadow-2xl overflow-hidden shadow-[0_0_50px_rgba(236,72,153,0.15)]">
          {/* Card Bar */}
          <div className="px-6 py-4 border-b border-border-subtle bg-surface/60 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-pulse" />
              <span className="font-mono text-caption font-semibold text-text-primary uppercase tracking-wider">
                Meridian New Version Simulation
              </span>
            </div>

            <a
              href={VIDEO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-caption font-mono text-pink-400 hover:text-pink-300 transition-colors"
            >
              <span>Full Screen Video</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Embedded Video */}
          <div className="relative aspect-video w-full bg-black flex items-center justify-center">
            <video
              controls
              playsInline
              preload="metadata"
              className="w-full h-full object-contain"
              src={VIDEO_URL}
            >
              Your browser does not support the video tag.
            </video>
          </div>

          {/* Highlights beneath video */}
          <div className="p-5 sm:p-6 bg-surface/50 border-t border-border-subtle grid grid-cols-1 sm:grid-cols-3 gap-4 text-dense font-mono text-text-secondary">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>1. Zero-DB Fast ACK Ingest</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0" />
              <span>2. Git Blame at Release SHA</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-pink-400 shrink-0" />
              <span>3. Human Sign-Off Gate</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
