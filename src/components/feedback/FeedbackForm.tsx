'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Star,
  Sparkles,
  Send,
  CheckCircle2,
  ThumbsUp,
  Building2,
  Mail,
  User,
  MessageSquare,
  ArrowRight,
  Flame,
  Clock,
  Shield,
  Zap,
} from 'lucide-react';

interface FeedbackPayload {
  rating: number;
  role: string;
  features: string[];
  painLevel: string;
  feedback: string;
  name: string;
  contact: string;
  company: string;
  followUp: boolean;
  submissionId: string;
  userAgent: string;
  timestamp: string;
}

const ROLES = [
  { id: 'investor', label: 'Investor / VC / Angel', icon: '💼' },
  { id: 'founder', label: 'Founder / Operator', icon: '🚀' },
  { id: 'engineer', label: 'Software Engineer / Lead', icon: '💻' },
  { id: 'judge', label: 'Judge / Evaluator', icon: '🏆' },
  { id: 'enthusiast', label: 'Tech Enthusiast / Other', icon: '🎯' },
];

const FEATURE_CHIPS = [
  'Deterministic Git Blame at Release SHA',
  'Bounded AI Reasoning (Zero Hallucination Code)',
  'Dual-Gated Human Approval (Zero Blind Push)',
  'Native Sentry Envelope Webhook (<5ms)',
  'Multi-Model Solar System (Gemini, Grok, OpenAI)',
  'Sub-millisecond DLP & Secret Scrubbing',
];

const PAIN_LEVELS = [
  { id: 'critical', label: 'High / Critical', desc: '3 a.m. fires cost hours of engineer time', icon: Flame, color: 'text-rose-400 border-rose-500/30' },
  { id: 'moderate', label: 'Moderate Pain', desc: 'Sentry alerts are noisy and manual to trace', icon: Zap, color: 'text-amber-400 border-amber-500/30' },
  { id: 'low', label: 'Low / Solved', desc: 'Existing tools handle our incidents well', icon: Shield, color: 'text-emerald-400 border-emerald-500/30' },
];

const RATING_DESCRIPTIONS: Record<number, { text: string; emoji: string }> = {
  1: { text: 'Needs Work', emoji: '🌱' },
  2: { text: 'Interesting Concept', emoji: '💡' },
  3: { text: 'Good Execution', emoji: '👍' },
  4: { text: 'Strong Pitch & Demo', emoji: '🔥' },
  5: { text: 'Exceptional / Must-Invest', emoji: '🚀' },
};

const SUGGESTED_COMMENTS = [
  'Loved the deterministic git blame correlation at release SHA!',
  'Would love to see GitHub Actions / CI integration next.',
  'Great pitch! Let’s schedule a 15-minute follow-up meeting.',
];

export function FeedbackForm() {
  const [rating, setRating] = React.useState<number>(5);
  const [hoverRating, setHoverRating] = React.useState<number | null>(null);
  const [selectedRole, setSelectedRole] = React.useState<string>('investor');
  const [selectedFeatures, setSelectedFeatures] = React.useState<string[]>([
    'Deterministic Git Blame at Release SHA',
    'Bounded AI Reasoning (Zero Hallucination Code)',
  ]);
  const [painLevel, setPainLevel] = React.useState<string>('critical');
  const [feedback, setFeedback] = React.useState<string>('');
  const [name, setName] = React.useState<string>('');
  const [contact, setContact] = React.useState<string>('');
  const [company, setCompany] = React.useState<string>('');
  const [followUp, setFollowUp] = React.useState<boolean>(true);

  // Instant optimistic state transition
  const [isSubmitted, setIsSubmitted] = React.useState<boolean>(false);
  const [submittedPayload, setSubmittedPayload] = React.useState<FeedbackPayload | null>(null);

  // Toggle feature chip selection
  const toggleFeature = (feature: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(feature)
        ? prev.filter((f) => f !== feature)
        : [...prev, feature]
    );
  };

  // Instant background submission handler (0ms user-perceived lag)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const submissionId = `sub_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
    const payload: FeedbackPayload = {
      rating,
      role: selectedRole,
      features: selectedFeatures,
      painLevel,
      feedback: feedback.trim(),
      name: name.trim() || 'Anonymous Attendee',
      contact: contact.trim(),
      company: company.trim(),
      followUp,
      submissionId,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
      timestamp: new Date().toISOString(),
    };

    // 1. Instantly transition UI (Zero lag guarantee for pitch attendee)
    setSubmittedPayload(payload);
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // 2. Persist in local storage as reliable client backup
    try {
      const existing = JSON.parse(localStorage.getItem('meridian_pitch_feedback') || '[]');
      existing.push(payload);
      localStorage.setItem('meridian_pitch_feedback', JSON.stringify(existing));
    } catch {
      // safe fallback
    }

    // 3. Asynchronously dispatch in the background to Google Apps Script & Internal Proxy
    const appsScriptUrl =
      process.env.NEXT_PUBLIC_FEEDBACK_APPSCRIPT_URL ||
      'https://script.google.com/macros/s/AKfycbypvcH2R8UPrDNvYxQxSVBuHOOZe9uNab91BsZoxkl8Tt2UGQsBTCWW5pbJXO6cZwtn/exec';

    // Dispatch in background without blocking UI
    setTimeout(() => {
      // A. Next.js internal API route (dual redundancy & server logging)
      try {
        fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          keepalive: true,
        }).catch(() => { });
      } catch {
        // silent background failure
      }

      // Sandbox mode: external Apps Script forward disabled
    }, 10);
  };

  const activeRatingDisplay = hoverRating || rating;

  // ==========================================
  // CELEBRATION / SUCCESS SCREEN (INSTANT VIEW)
  // ==========================================
  if (isSubmitted && submittedPayload) {
    return (
      <div className="w-full max-w-xl mx-auto py-12 px-4 animate-in fade-in zoom-in-95 duration-300">
        <div className="p-8 sm:p-10 rounded-3xl bg-surface/90 dark:bg-[#0d121d]/90 backdrop-blur-2xl border border-pink-500/30 shadow-2xl text-center space-y-6">
          {/* Animated Success Badge */}
          <div className="relative mx-auto w-20 h-20 rounded-full bg-gradient-to-tr from-pink-500 to-emerald-400 p-0.5 shadow-xl shadow-pink-500/20">
            <div className="w-full h-full rounded-full bg-canvas flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 animate-bounce" />
            </div>
            <div className="absolute -top-1 -right-1 text-2xl animate-spin">
              ✨
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
              Thank You for Your Feedback!
            </h2>
            <p className="text-sm sm:text-base text-text-secondary max-w-md mx-auto leading-relaxed">
              Your feedback was recorded . It gives our founding team vital signals for our pitch scoring and development roadmap.
            </p>
          </div>

          {/* Feedback Summary Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-surface/50 border border-border-subtle text-left space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-border-subtle/60">
              <span className="text-text-muted">Pitch Rating:</span>
              <span className="font-bold text-pink-400 flex items-center gap-1">
                {'★'.repeat(submittedPayload.rating)} ({submittedPayload.rating}/5)
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-border-subtle/60">
              <span className="text-text-muted">Attendee Role:</span>
              <span className="font-medium text-text-primary capitalize">
                {submittedPayload.role}
              </span>
            </div>

            {submittedPayload.name !== 'Anonymous Attendee' && (
              <div className="flex items-center justify-between pb-2 border-b border-border-subtle/60">
                <span className="text-text-muted">Submitted By:</span>
                <span className="font-medium text-text-primary">
                  {submittedPayload.name} {submittedPayload.company ? `(${submittedPayload.company})` : ''}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="text-text-muted">Submission Reference:</span>
              <span className="text-text-muted font-mono">{submittedPayload.submissionId}</span>
            </div>
          </div>

          {/* Post-submission Navigation */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="w-full sm:w-auto px-6 py-2.5 rounded-full text-xs font-semibold bg-surface border border-border-subtle hover:border-pink-500/40 text-text-primary transition-all text-center"
            >
              Back to Home
            </Link>
            <Link
              href="/app/dashboard"
              className="w-full sm:w-auto px-6 py-2.5 rounded-full text-xs font-semibold bg-pink-500 hover:bg-pink-600 text-white shadow-lg shadow-pink-500/25 transition-all flex items-center justify-center gap-2"
            >
              <span>Explore More</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>


        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN FEEDBACK FORM INTERFACE
  // ==========================================
  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-2xl mx-auto space-y-8"
    >
      {/* 1. INTERACTIVE RATING (STARS + DYNAMIC EMOJI FEEDBACK) */}
      <div className="p-6 sm:p-7 rounded-3xl bg-surface/80 dark:bg-[#0f1422]/80 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-text-primary flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-pink-400" />
            <span>Overall Pitch & Innovation Score</span>
          </label>
          <span className="text-xs font-mono font-semibold text-pink-400">
            {RATING_DESCRIPTIONS[activeRatingDisplay]?.emoji}{' '}
            {RATING_DESCRIPTIONS[activeRatingDisplay]?.text}
          </span>
        </div>

        <div className="flex items-center justify-between sm:justify-center gap-2 sm:gap-4 py-2">
          {[1, 2, 3, 4, 5].map((starVal) => {
            const isFilled = starVal <= activeRatingDisplay;
            return (
              <button
                key={starVal}
                type="button"
                onClick={() => setRating(starVal)}
                onMouseEnter={() => setHoverRating(starVal)}
                onMouseLeave={() => setHoverRating(null)}
                aria-label={`Rate ${starVal} out of 5 stars`}
                className={`p-2 sm:p-3 rounded-2xl transition-all duration-200 outline-hidden group flex flex-col items-center gap-1.5 ${isFilled
                    ? 'scale-110 bg-pink-500/15 border-2 border-pink-500 shadow-lg shadow-pink-500/20'
                    : 'bg-surface/50 border border-border-subtle hover:border-pink-500/40 hover:scale-105'
                  }`}
              >
                <Star
                  className={`w-7 h-7 sm:w-9 sm:h-9 transition-colors ${isFilled
                      ? 'fill-pink-500 text-pink-500'
                      : 'text-text-muted group-hover:text-pink-400'
                    }`}
                />
                <span className="text-[11px] font-mono font-bold text-text-primary">
                  {starVal}★
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. ATTENDEE ROLE (ONE-TAP PILLS) */}
      <div className="p-6 sm:p-7 rounded-3xl bg-surface/80 dark:bg-[#0f1422]/80 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-3">
        <label className="text-sm font-bold text-text-primary flex items-center gap-2">
          <User className="w-4 h-4 text-pink-400" />
          <span>I am attending as:</span>
        </label>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {ROLES.map((role) => {
            const isSelected = selectedRole === role.id;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedRole(role.id)}
                className={`p-3 rounded-xl text-xs font-medium text-left transition-all duration-150 flex items-center gap-2 outline-hidden ${isSelected
                    ? 'bg-pink-500 text-white font-semibold shadow-md shadow-pink-500/25 ring-2 ring-pink-500'
                    : 'bg-surface/60 border border-border-subtle text-text-secondary hover:text-text-primary hover:border-pink-500/30'
                  }`}
              >
                <span>{role.icon}</span>
                <span className="truncate">{role.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. HIGHLIGHTED FEATURES (MULTI-SELECT CHIPS) */}
      <div className="p-6 sm:p-7 rounded-3xl bg-surface/80 dark:bg-[#0f1422]/80 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-3">
        <label className="text-sm font-bold text-text-primary flex items-center justify-between">
          <span className="flex items-center gap-2">
            <ThumbsUp className="w-4 h-4 text-pink-400" />
            <span>Which features impressed you the most?</span>
          </span>
          <span className="text-[11px] font-mono text-text-muted">Multi-select</span>
        </label>

        <div className="flex flex-wrap gap-2 pt-1">
          {FEATURE_CHIPS.map((chip) => {
            const isSelected = selectedFeatures.includes(chip);
            return (
              <button
                key={chip}
                type="button"
                onClick={() => toggleFeature(chip)}
                className={`px-3.5 py-2 rounded-xl text-xs transition-all duration-150 outline-hidden flex items-center gap-2 ${isSelected
                    ? 'bg-pink-500/15 border border-pink-500 text-pink-400 font-semibold shadow-xs'
                    : 'bg-surface/50 border border-border-subtle text-text-secondary hover:text-text-primary hover:border-pink-500/30'
                  }`}
              >
                <span className={isSelected ? 'text-pink-400' : 'text-text-muted'}>
                  {isSelected ? '✓' : '+'}
                </span>
                <span>{chip}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. PAIN LEVEL VALIDATION */}
      <div className="p-6 sm:p-7 rounded-3xl bg-surface/80 dark:bg-[#0f1422]/80 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-3">
        <label className="text-sm font-bold text-text-primary flex items-center gap-2">
          <Flame className="w-4 h-4 text-pink-400" />
          <span>How painful is production error triage in your current workflow?</span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PAIN_LEVELS.map((item) => {
            const isSelected = painLevel === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPainLevel(item.id)}
                className={`p-3.5 rounded-2xl text-left transition-all duration-150 flex flex-col justify-between gap-1 outline-hidden ${isSelected
                    ? 'bg-surface border-2 border-pink-500 ring-2 ring-pink-500/20 shadow-md'
                    : 'bg-surface/50 border border-border-subtle hover:border-pink-500/30'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-text-primary">
                    {item.label}
                  </span>
                  <Icon className={`w-4 h-4 ${item.color}`} />
                </div>
                <p className="text-[11px] text-text-muted leading-tight">
                  {item.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. FREEFORM FEEDBACK & SUGGESTED PROMPTS */}
      <div className="p-6 sm:p-7 rounded-3xl bg-surface/80 dark:bg-[#0f1422]/80 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-3">
        <label className="text-sm font-bold text-text-primary flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-pink-400" />
          <span>Notes, Questions, or Pitch Suggestions (Optional)</span>
        </label>

        <textarea
          rows={3}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Share your thoughts, suggestions for the founders, or questions from the presentation..."
          className="w-full p-3.5 rounded-xl bg-canvas/60 border border-border-subtle focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 text-xs sm:text-sm text-text-primary placeholder:text-text-muted outline-hidden transition-all resize-y"
        />

        {/* Quick prompt chips */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[11px] font-mono text-text-muted">Quick suggestions:</span>
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_COMMENTS.map((sugg, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setFeedback((prev) => (prev ? `${prev} ${sugg}` : sugg))}
                className="px-2.5 py-1 rounded-lg text-[11px] bg-surface border border-border-subtle/80 hover:border-pink-500/40 text-text-secondary hover:text-text-primary transition-colors text-left"
              >
                + {sugg}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 6. CONTACT & FOLLOW-UP (OPTIONAL) */}
      <div className="p-6 sm:p-7 rounded-3xl bg-surface/80 dark:bg-[#0f1422]/80 backdrop-blur-xl border border-white/10 dark:border-white/5 shadow-xl space-y-4">
        <div className="space-y-1">
          <label className="text-sm font-bold text-text-primary flex items-center gap-2">
            <Mail className="w-4 h-4 text-pink-400" />
            <span>Stay in Touch with the Founders (Optional)</span>
          </label>
          <p className="text-[12px] text-text-muted">
            Leave your contact details if you would like a private beta invite, deck, or follow-up conversation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1">
            <span className="text-[11px] font-mono text-text-secondary">Your Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex Chen"
              className="w-full px-3.5 py-2.5 rounded-xl bg-canvas/60 border border-border-subtle focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 text-xs sm:text-sm text-text-primary placeholder:text-text-muted outline-hidden"
            />
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-mono text-text-secondary">Email or LinkedIn</span>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="e.g. alex@sequoia.com or linkedin.com/in/..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-canvas/60 border border-border-subtle focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 text-xs sm:text-sm text-text-primary placeholder:text-text-muted outline-hidden"
            />
          </div>

          <div className="sm:col-span-2 space-y-1">
            <span className="text-[11px] font-mono text-text-secondary">Organization, Fund, or Company</span>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Sequoia Capital / Acme Cloud"
              className="w-full px-3.5 py-2.5 rounded-xl bg-canvas/60 border border-border-subtle focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 text-xs sm:text-sm text-text-primary placeholder:text-text-muted outline-hidden"
            />
          </div>
        </div>

        {/* Follow up toggle */}
        <label className="flex items-center gap-3 pt-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={followUp}
            onChange={(e) => setFollowUp(e.target.checked)}
            className="w-4 h-4 rounded-md accent-pink-500"
          />
          <span className="text-xs text-text-secondary">
            Yes, I would welcome a brief 15-minute demo or early adopter invite.
          </span>
        </label>
      </div>

      {/* 7. INSTANT SUBMIT BUTTON */}
      <div className="space-y-3 pt-2">
        <button
          type="submit"
          className="w-full py-4 px-6 rounded-2xl font-bold text-sm sm:text-base text-white bg-gradient-to-r from-pink-500 via-pink-600 to-purple-600 hover:from-pink-600 hover:to-purple-700 shadow-xl shadow-pink-500/25 transition-all duration-200 transform active:scale-[0.99] flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>Send Feedback </span>
        </button>


      </div>
    </form>
  );
}
