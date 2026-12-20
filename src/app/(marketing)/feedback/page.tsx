import * as React from 'react';
import { FeedbackForm } from '@/components/feedback/FeedbackForm';
import { Sparkles, Radio } from 'lucide-react';

export const metadata = {
  title: 'Pitch & Innovation Showcase Feedback — Meridian',
  description:
    'Live feedback and rating form for the Meridian Founder Pitch and Innovation Showcase presentation.',
  openGraph: {
    title: 'Pitch & Innovation Showcase Feedback — Meridian',
    description:
      'Live attendee feedback form for Meridian — Turn production errors into evidence-backed GitHub issues with git blame and human sign-off.',
    url: 'https://meridian.example.com/feedback',
    siteName: 'Meridian',
  },
};

export default function PitchFeedbackPage() {
  return (
    <div className="relative min-h-screen py-12 sm:py-20 px-4 sm:px-6 lg:px-8 overflow-hidden selection:bg-pink-500/20 selection:text-pink-400">
      {/* Background radial glow */}
      <div
        className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full bg-radial from-pink-500/10 via-purple-500/5 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-4xl mx-auto space-y-10 relative z-10">
        {/* Header with Event Badge */}
        <div className="text-center space-y-3.5 max-w-xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-pink-500 dark:text-pink-400 bg-pink-500/10 border border-pink-500/20 shadow-xs animate-pulse">
            <Radio className="w-3.5 h-3.5 text-pink-500" />
            <span>Founder Pitch • Live Showcase Feedback</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-text-primary">
            How did Meridian impress you today?
          </h1>

          <p className="text-sm sm:text-base text-text-secondary leading-relaxed">
            We are presenting live to founders, investors, and engineers. Your candid reaction directly shapes our roadmap, investor milestones, and next release.
          </p>
        </div>

        {/* The Interactive Mobile + Desktop Optimized Feedback Form */}
        <FeedbackForm />
      </div>
    </div>
  );
}
