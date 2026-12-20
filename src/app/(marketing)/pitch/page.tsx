'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Clock,
  Sparkles,
  GitBranch,
  ShieldCheck,
  Zap,
  TrendingUp,
  DollarSign,
  Users,
  Layers,
  ArrowRight,
  Target,
  Flame,
  Award,
  Terminal,
  ExternalLink,
  MessageSquare,
  FileText,
  Volume2,
  CheckCircle2,
} from 'lucide-react';
import { Magnet } from '@/components/ui/Magnet';

interface Slide {
  id: string;
  category: 'The Foundation' | 'The Business Mechanics' | 'The Execution & Ask';
  title: string;
  subtitle: string;
  badge: string;
  render: () => React.ReactNode;
  speakerNotes: {
    sixtySec: string;
    threeMin: string;
    tenMin: string;
  };
}

export default function PitchDeckPage() {
  const [currentSlideIndex, setCurrentSlideIndex] = React.useState(0);
  const [showNotes, setShowNotes] = React.useState(false);
  const [timerMode, setTimerMode] = React.useState<'60s' | '3m' | '10m'>('3m');
  const [secondsRemaining, setSecondsRemaining] = React.useState(180);
  const [isTimerRunning, setIsTimerRunning] = React.useState(false);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  // Timer intervals
  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && secondsRemaining > 0) {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, secondsRemaining]);

  const setTimerPreset = (mode: '60s' | '3m' | '10m') => {
    setTimerMode(mode);
    setIsTimerRunning(false);
    if (mode === '60s') setSecondsRemaining(60);
    if (mode === '3m') setSecondsRemaining(180);
    if (mode === '10m') setSecondsRemaining(600);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const SLIDES: Slide[] = [
    // 1. Company Overview
    {
      id: 'overview',
      category: 'The Foundation',
      title: 'Every Incident Leaves Footprints. Meridian Follows Them.',
      subtitle: 'The autonomous incident triage platform turning runtime errors into verified, evidence-backed GitHub issues in seconds.',
      badge: '01. Company Overview',
      render: () => (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full items-stretch">
          <div className="p-6 rounded-2xl bg-surface/80 border border-pink-500/30 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-pink-500/15 border border-pink-500/30 flex items-center justify-center text-pink-400">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold text-text-primary">One-Sentence Hook</h4>
              <p className="text-sm text-text-secondary leading-relaxed">
                Meridian bridges the missing link between production observability and source code: deterministically identifying the exact commit, author, and pull request that broke production.
              </p>
            </div>
            <div className="pt-4 border-t border-border-subtle/80 flex items-center justify-between text-xs font-mono text-pink-400">
              <span>Stack Trace ➔ Git Blame ➔ Issue</span>
              <span>100% Deterministic</span>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-surface/80 border border-border-subtle flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Zap className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold text-text-primary">Key Metric Footprint</h4>
              <ul className="space-y-2 text-sm text-text-secondary">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <strong>1.2 Seconds:</strong> Average triage synthesis
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <strong>99.2%:</strong> Suspect commit attribution accuracy
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <strong>0 Lines:</strong> Zero customer code exfiltrated
                </li>
              </ul>
            </div>
            <div className="pt-4 border-t border-border-subtle/80 text-xs font-mono text-text-muted">
              Live Verified on Render & Production Webhooks
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-surface/80 border border-border-subtle flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold text-text-primary">Core Differentiator</h4>
              <p className="text-sm text-text-secondary leading-relaxed">
                Unlike hallucinating AI chat assistants, Meridian grounds reasoning in the actual release SHA git blame. LLMs never guess — they synthesize verified diff evidence with human-in-the-loop approval.
              </p>
            </div>
            <div className="pt-4 border-t border-border-subtle/80 text-xs font-mono text-emerald-400">
              Dual-Gate Triage Protection
            </div>
          </div>
        </div>
      ),
      speakerNotes: {
        sixtySec: 'Hi everyone, I am presenting Meridian. When production crashes at 2 AM, developers spend 45 minutes manually sifting through stack traces to find who pushed what. Meridian connects the error to the exact release commit, author, and PR in 1.2 seconds with human sign-off.',
        threeMin: 'Good morning judges. Every software team uses Sentry or Datadog to know WHEN something broke, and GitHub to write code. But between the error alert and the GitHub pull request is a 45-minute black hole of manual digging. Meridian fills that void. We correlate the runtime exception directly to the suspect git commit at release SHA and draft a verified issue.',
        tenMin: 'Welcome investors. In modern CI/CD, teams ship code dozens of times a day. But incident triage remains completely manual. Engineers manually copy stack traces, search blame files, and guess hypotheses. We founded Meridian to turn this painful 45-minute workflow into a deterministic 1.2-second pipeline with enterprise security.',
      },
    },

    // 2. The Problem
    {
      id: 'problem',
      category: 'The Foundation',
      title: 'The 45-Minute Incident Triage Tax',
      subtitle: 'Modern observability tells you that something is broken, but leaves engineers stranded figuring out WHY and WHO.',
      badge: '02. The Problem',
      render: () => (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
          <div className="p-6 rounded-2xl bg-rose-500/5 border border-rose-500/20 space-y-4">
            <div className="text-3xl font-black text-rose-400 font-mono">45 Mins</div>
            <h4 className="text-lg font-bold text-text-primary">Manual Triage Lag</h4>
            <p className="text-sm text-text-secondary leading-relaxed">
              Engineers scramble through multi-thousand-line stack traces, filtering framework noise, looking up release SHAs, and checking blame history across multiple microservices.
            </p>
            <div className="text-xs font-mono text-rose-400/80 bg-rose-500/10 p-2.5 rounded-lg">
              $14,400 wasted per engineer / year
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-4">
            <div className="text-3xl font-black text-amber-400 font-mono">Alert Fatigue</div>
            <h4 className="text-lg font-bold text-text-primary">Unactionable Alerts</h4>
            <p className="text-sm text-text-secondary leading-relaxed">
              On-call channels are flooded with raw exceptions. Without context, tickets get assigned to the wrong team, bounces between backend and frontend, and critical P1 regressions linger.
            </p>
            <div className="text-xs font-mono text-amber-400/80 bg-amber-500/10 p-2.5 rounded-lg">
              68% of incidents misrouted on first alert
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-pink-500/5 border border-pink-500/20 space-y-4">
            <div className="text-3xl font-black text-pink-400 font-mono">AI Blind Spots</div>
            <h4 className="text-lg font-bold text-text-primary">Hallucinating Chatbots</h4>
            <p className="text-sm text-text-secondary leading-relaxed">
              Generic LLMs pasted with stack traces invent phantom functions and leak proprietary IP to third-party endpoints. Enterprises forbid developers from pasting raw production logs into public AI bots.
            </p>
            <div className="text-xs font-mono text-pink-400/80 bg-pink-500/10 p-2.5 rounded-lg">
              Zero source code privacy guarantees
            </div>
          </div>
        </div>
      ),
      speakerNotes: {
        sixtySec: 'The problem is simple: modern monitoring gives you red sirens, but leaves engineers with 45 minutes of manual forensic work. In fast-moving teams, this causes alert fatigue, misrouted tickets, and thousands of lost engineering hours.',
        threeMin: 'Look at how an on-call engineer operates today: Sentry sends a Slack alert. The developer opens Sentry, copies a stack trace, opens GitHub, clones the release tag, runs git blame on 10 different files, checks pull requests, and writes a GitHub issue. That is 45 minutes of high-stress context switching while customers are experiencing downtime.',
        tenMin: 'Software delivery has accelerated by 10x with Docker and Kubernetes, but incident resolution is fundamentally throttled by the human triage bottleneck. Every minute of MTTR costs mid-market companies an average of $5,600. Furthermore, generic AI solutions fail because feeding raw traces into public LLMs creates severe data exfiltration risks.',
      },
    },

    // 3. The Solution
    {
      id: 'solution',
      category: 'The Foundation',
      title: 'Deterministic Trace. Bounded Reasoning. Human Sign-Off.',
      subtitle: 'An end-to-end autonomous triage pipeline that ingests, attributes, explains, and drafts in 1.2s.',
      badge: '03. The Solution',
      render: () => (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-surface/70 border border-border-subtle space-y-2">
              <div className="text-xs font-mono text-pink-400 font-semibold">STAGE 01</div>
              <h5 className="font-bold text-text-primary">Edge Ingestion</h5>
              <p className="text-xs text-text-secondary leading-relaxed">
                Captures telemetry via standard DSNs or Sentry webhooks. Strips vendor & runtime boilerplate deterministically.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-surface/70 border border-border-subtle space-y-2">
              <div className="text-xs font-mono text-pink-400 font-semibold">STAGE 02</div>
              <h5 className="font-bold text-text-primary">GraphQL Blame</h5>
              <p className="text-xs text-text-secondary leading-relaxed">
                Queries release SHA via GitHub GraphQL API. Extracts exact commit hash, PR author, and diff hunk in 320ms.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-surface/70 border border-border-subtle space-y-2">
              <div className="text-xs font-mono text-pink-400 font-semibold">STAGE 03</div>
              <h5 className="font-bold text-text-primary">Bounded AI Hypothesis</h5>
              <p className="text-xs text-text-secondary leading-relaxed">
                Feeds only sanitized diff context to multi-model reasoning (Gemini, Claude, Grok) with zero hallucination bounds.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-surface/70 border border-pink-500/40 bg-pink-500/5 space-y-2">
              <div className="text-xs font-mono text-emerald-400 font-semibold">STAGE 04</div>
              <h5 className="font-bold text-text-primary">Dual-Gate Sign-Off</h5>
              <p className="text-xs text-text-secondary leading-relaxed">
                Human clicks 1-Click Sign-off in Slack or Dashboard. Verified GitHub issue filed with full checklist.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-canvas border border-border-subtle/80 flex items-center justify-between text-xs font-mono text-text-muted">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              End-to-End Triage Latency: <strong>1.22s</strong> (98.4% faster than human manual triage)
            </span>
            <span className="text-pink-400">Zero Code Modifications Needed</span>
          </div>
        </div>
      ),
      speakerNotes: {
        sixtySec: 'Meridian solves this with a 4-stage pipeline: we ingest the error, query the GitHub GraphQL API at the exact release SHA, synthesize the root cause using bounded multi-model AI, and let the on-call engineer approve a rich GitHub issue with one click.',
        threeMin: 'Here is how Meridian works: When an exception triggers in production, our edge gateway receives the payload. It deterministically strips third-party frames like Django or React internals. Next, our Blame Engine queries GitHub GraphQL API to find the exact commit that introduced that line. Then, our Bounded AI engine summarizes why the commit broke the function. Finally, the developer receives a Slack card with a single "Sign-off" button.',
        tenMin: 'Our technical architecture is built on three strict principles: determinism over heuristics, bounded context over unbounded prompts, and human authorization over reckless automation. This ensures enterprise compliance: we never exfiltrate the full codebase, we only pass isolated diff hunks, and no issue is filed without dual-gate policy compliance.',
      },
    },

    // 4. Market Size (TAM, SAM, SOM)
    {
      id: 'market',
      category: 'The Business Mechanics',
      title: 'Market Size & High-Growth Expansion',
      subtitle: 'Capturing the intersection of DevSecOps, Observability, and Developer Productivity.',
      badge: '04. Market Opportunity',
      render: () => (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full items-stretch">
          <div className="p-6 rounded-2xl bg-surface/80 border border-border-subtle space-y-4">
            <div className="text-caption font-mono uppercase tracking-wider text-text-muted">Total Addressable Market</div>
            <div className="text-4xl font-extrabold text-text-primary font-mono">$28.4B</div>
            <h4 className="text-lg font-bold text-pink-400">Global Observability & Incident Response</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Encompasses cloud APM, exception tracking, log analysis, and incident orchestration worldwide (CAGR 12.8%).
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-surface/80 border border-pink-500/40 bg-pink-500/5 space-y-4">
            <div className="text-caption font-mono uppercase tracking-wider text-pink-400">Serviceable Addressable Market</div>
            <div className="text-4xl font-extrabold text-pink-400 font-mono">$6.2B</div>
            <h4 className="text-lg font-bold text-text-primary">Automated Triage & Code Remediation</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Teams using Sentry, Datadog, or GitHub Actions seeking automated root-cause analysis and PR attribution.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-surface/80 border border-border-subtle space-y-4">
            <div className="text-caption font-mono uppercase tracking-wider text-emerald-400">Serviceable Obtainable Market</div>
            <div className="text-4xl font-extrabold text-emerald-400 font-mono">$480M</div>
            <h4 className="text-lg font-bold text-text-primary">Mid-Market SaaS & High-Velocity Orgs</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              18,000 venture-backed and growth-stage engineering teams deploying 5+ times daily needing MTTR reduction.
            </p>
          </div>
        </div>
      ),
      speakerNotes: {
        sixtySec: 'We operate in a $28.4B observability market. Our serviceable market is $6.2B in automated developer remediation, with an immediate obtainable target of $480M across 18,000 mid-market engineering teams deploying continuously.',
        threeMin: 'The observability market is massive: $28.4B. Companies are spending millions on Datadog and Dynatrace to collect logs. But observing a problem is only half the battle. Remediating it is where the budget is moving. Our serviceable obtainable market is $480M, targeting 18,000 modern engineering teams who ship 10+ times a day and cannot afford manual incident triage.',
        tenMin: 'Observability spend has traditionally been infra-centric: Datadog charges for ingested gigabytes. But CTOs are now complaining that collecting trillions of spans hasn’t reduced their MTTR. The real bottleneck is engineering labor. By automating the triage and issue drafting step, we tap into engineering productivity budgets, which command higher per-seat willingness to pay than raw log storage.',
      },
    },

    // 5. Business Model
    {
      id: 'business-model',
      category: 'The Business Mechanics',
      title: 'Predictable Hybrid SaaS & Usage-Tiered Model',
      subtitle: 'Value-aligned developer pricing combining seat tiers with incident volume tiers.',
      badge: '05. Business Model',
      render: () => (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
          <div className="p-6 rounded-2xl bg-surface/70 border border-border-subtle space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-caption font-mono uppercase text-text-muted">Community / Open Core</span>
              <span className="text-xs px-2 py-0.5 rounded bg-surface border border-border-subtle">PLG Hook</span>
            </div>
            <div className="text-3xl font-extrabold text-text-primary font-mono">$0<span className="text-sm font-normal text-text-muted"> / forever</span></div>
            <ul className="space-y-2 text-xs text-text-secondary">
              <li>• Up to 3 active repositories</li>
              <li>• Local CLI & offline replay suite</li>
              <li>• 500 automated blames / mo</li>
              <li>• Open-source community gateway</li>
            </ul>
          </div>

          <div className="p-6 rounded-2xl bg-surface/90 border border-pink-500/50 bg-pink-500/5 space-y-4 relative">
            <div className="absolute -top-3 right-4 px-2.5 py-0.5 rounded-full bg-pink-500 text-white font-mono text-[10px] uppercase font-bold">
              Core Growth Driver
            </div>
            <div className="flex items-center justify-between">
              <span className="text-caption font-mono uppercase text-pink-400">Team / Cloud</span>
              <span className="text-xs px-2 py-0.5 rounded bg-pink-500/20 text-pink-300">B2B SaaS</span>
            </div>
            <div className="text-3xl font-extrabold text-pink-400 font-mono">$49<span className="text-sm font-normal text-text-muted"> / dev / mo</span></div>
            <ul className="space-y-2 text-xs text-text-secondary">
              <li>• Unlimited repositories & microservices</li>
              <li>• Slack 1-Click interactive sign-off</li>
              <li>• Multi-model fallback (Gemini, Claude, Grok)</li>
              <li>• Dual-gate auto vs human triage policies</li>
            </ul>
          </div>

          <div className="p-6 rounded-2xl bg-surface/70 border border-border-subtle space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-caption font-mono uppercase text-emerald-400">Enterprise Fleet</span>
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">Custom Contract</span>
            </div>
            <div className="text-3xl font-extrabold text-text-primary font-mono">$18,000+<span className="text-sm font-normal text-text-muted"> / yr base</span></div>
            <ul className="space-y-2 text-xs text-text-secondary">
              <li>• Self-hosted on AWS/GCP (Zero-Exfiltration VPC)</li>
              <li>• Custom SAML SSO & Okta SCIM</li>
              <li>• SLA 99.99% & dedicated solution engineer</li>
              <li>• Custom LLM on-premise fine-tuning</li>
            </ul>
          </div>
        </div>
      ),
      speakerNotes: {
        sixtySec: 'We use a bottom-up product-led growth model: a generous free tier for open-source developers, $49 per engineer per month for teams, and $18k+ annual enterprise licenses for self-hosted zero-data exfiltration VPC deployments.',
        threeMin: 'Our business model blends product-led growth with enterprise contracts. Developers adopt our free CLI and Sentry integration in under 5 minutes. As teams scale, they upgrade to our $49/dev/month cloud tier for Slack interactive sign-off and multi-repo support. For regulated finance and healthcare companies, our self-hosted VPC tier starts at $18,000/year.',
        tenMin: 'Our unit economics are extremely healthy. Because our architecture uses deterministic GraphQL git blame, 80% of the heavy lifting is done with zero LLM compute tokens. We only invoke AI on filtered, 40-line diff hunks, achieving gross margins north of 84%.',
      },
    },

    // 6. Proprietary Tech & UVP
    {
      id: 'tech',
      category: 'The Business Mechanics',
      title: 'Our Secret Sauce: Deterministic GraphQL Blame Engine',
      subtitle: 'Why generic LLMs fail and how Meridian achieves 99.2% attribution accuracy.',
      badge: '06. Proprietary Tech / UVP',
      render: () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
          <div className="p-6 rounded-2xl bg-surface/80 border border-border-subtle space-y-4">
            <h4 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-pink-400" />
              <span>Release-SHA Blame Resolution</span>
            </h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Standard git blame inspects `HEAD` on `main`. But production crashes run on specific Docker image SHAs or release tags deployed 3 days ago. Meridian resolves blame against the exact release SHA at time of incident, preventing bogus blames.
            </p>
            <div className="p-3 rounded-xl bg-canvas border border-border-subtle font-mono text-[11px] text-pink-400">
              blame_hunk = resolve_commit_at_release_sha(sha, frame.file, frame.line)
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-surface/80 border border-border-subtle space-y-4">
            <h4 className="text-lg font-bold text-text-primary flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Zero-Data Exfiltration Architecture</span>
            </h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              We never clone or read the full repository. We use least-privilege GitHub PATs and GraphQL queries to extract solely the 30 lines of code surrounding the suspect frame. Enterprise secrets and private IP never touch AI prompts.
            </p>
            <div className="p-3 rounded-xl bg-canvas border border-border-subtle font-mono text-[11px] text-emerald-400">
              privacy_gate: strip_pii() ➔ bound_context(window=30) ➔ hmac_sign()
            </div>
          </div>
        </div>
      ),
      speakerNotes: {
        sixtySec: 'Our secret sauce is twofold: first, we blame against the exact release SHA rather than HEAD so we never blame the wrong commit; second, our Zero-Data Exfiltration architecture queries only 30-line diff hunks, guaranteeing complete enterprise IP safety.',
        threeMin: 'Why can’t someone just paste a stack trace into ChatGPT? Two reasons: First, ChatGPT does not have access to your git history at that exact release SHA. Second, enterprise compliance strictly prohibits pasting customer error traces and code into public LLMs. Meridian uses localized GraphQL diff queries, strips all PII, and bounds the prompt to 30 lines.',
        tenMin: 'Our defensive moat lies in the deterministic triage graph. By pre-filtering framework noise and caching release blame trees in Redis, we complete the entire pipeline in 1.2 seconds while consuming less than $0.003 in LLM API cost per incident. This represents a 10x cost and accuracy advantage over generic agentic frameworks.',
      },
    },

    // 7. Competition Matrix
    {
      id: 'competition',
      category: 'The Business Mechanics',
      title: 'Competitive Landscape & Unfair Advantage',
      subtitle: 'Where Meridian sits compared to APMs, Incident Trackers, and Copilots.',
      badge: '07. Competition Matrix',
      render: () => (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border-strong text-text-muted font-mono uppercase">
                <th className="py-3 px-4">Feature / Capability</th>
                <th className="py-3 px-4 text-pink-400 font-bold bg-pink-500/10 rounded-t-lg">Meridian</th>
                <th className="py-3 px-4">Sentry</th>
                <th className="py-3 px-4">Datadog</th>
                <th className="py-3 px-4">Cursor / Copilot</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              <tr>
                <td className="py-3 px-4 font-semibold text-text-primary">Release SHA Git Blame</td>
                <td className="py-3 px-4 text-emerald-400 font-bold bg-pink-500/5">Automated (1.2s)</td>
                <td className="py-3 px-4 text-amber-400">Manual suspect commit</td>
                <td className="py-3 px-4 text-rose-400">Not supported</td>
                <td className="py-3 px-4 text-rose-400">Not connected to runtime</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-text-primary">PR Author Attribution</td>
                <td className="py-3 px-4 text-emerald-400 font-bold bg-pink-500/5">Exact author & PR</td>
                <td className="py-3 px-4 text-amber-400">Heuristic guess</td>
                <td className="py-3 px-4 text-rose-400">No PR link</td>
                <td className="py-3 px-4 text-rose-400">Local IDE only</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-text-primary">Verified Issue Checklist</td>
                <td className="py-3 px-4 text-emerald-400 font-bold bg-pink-500/5">Instant GitHub Issue</td>
                <td className="py-3 px-4 text-text-muted">Basic error link</td>
                <td className="py-3 px-4 text-text-muted">Jira ticket summary</td>
                <td className="py-3 px-4 text-rose-400">None</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-text-primary">Dual-Gate Human Sign-off</td>
                <td className="py-3 px-4 text-emerald-400 font-bold bg-pink-500/5">Slack & Web 1-Click</td>
                <td className="py-3 px-4 text-rose-400">None</td>
                <td className="py-3 px-4 text-rose-400">None</td>
                <td className="py-3 px-4 text-rose-400">None</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-text-primary">Zero-Data Exfiltration</td>
                <td className="py-3 px-4 text-emerald-400 font-bold bg-pink-500/5">Verified Least-Privilege</td>
                <td className="py-3 px-4 text-emerald-400">High compliance</td>
                <td className="py-3 px-4 text-emerald-400">High compliance</td>
                <td className="py-3 px-4 text-amber-400">Requires codebase sync</td>
              </tr>
            </tbody>
          </table>
        </div>
      ),
      speakerNotes: {
        sixtySec: 'Sentry and Datadog tell you THAT an exception happened; Copilot helps you write code in the IDE. Meridian connects the two: we are the only platform providing release-SHA blame, PR author attribution, and 1-click dual-gate GitHub issue drafting.',
        threeMin: 'Look at the competitive matrix: Sentry captures errors, but leaves the commit blame to manual investigation. Datadog charges you per gigabyte of logs without code context. AI copilots like Cursor only exist inside the developer’s local editor. Meridian is the operational bridge between production runtime exceptions and developer source code.',
        tenMin: 'Our positioning is complementary rather than hostile. We don’t ask teams to rip and replace Sentry or Datadog. In fact, our easiest onboarding route is connecting to existing Sentry DSNs and webhooks. We act as an intelligence layer on top of their existing APM, turning inert crash alarms into action-ready PR assignments.',
      },
    },

    // 8. Go-To-Market
    {
      id: 'gtm',
      category: 'The Execution & Ask',
      title: 'Go-To-Market: The Triple-Flywheel Engine',
      subtitle: 'Combining open-core developer love, marketplace distribution, and incident postmortem viral loops.',
      badge: '08. Go-To-Market Strategy',
      render: () => (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
          <div className="p-6 rounded-2xl bg-surface/80 border border-border-subtle space-y-3">
            <div className="w-10 h-10 rounded-xl bg-pink-500/15 flex items-center justify-center text-pink-400 font-mono font-bold">01</div>
            <h4 className="text-base font-bold text-text-primary">Bottom-Up PLG</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Open-source CLI and GitHub Actions integration. Developers install via `pip install sentry-sdk` and connect their GitHub token in 2 minutes with zero friction.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-surface/80 border border-border-subtle space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center text-purple-400 font-mono font-bold">02</div>
            <h4 className="text-base font-bold text-text-primary">Marketplace Ecosystem</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Official Sentry Integration Directory, GitHub Marketplace App, and Slack App Directory listing. Turn existing webhook traffic directly into qualified leads.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-surface/80 border border-border-subtle space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-400 font-mono font-bold">03</div>
            <h4 className="text-base font-bold text-text-primary">Postmortem Viral Loop</h4>
            <p className="text-xs text-text-secondary leading-relaxed">
              Every drafted GitHub issue includes an &ldquo;Attributed by Meridian&rdquo; footer badge. Cross-functional engineers and external contributors discover and install Meridian across sibling teams.
            </p>
          </div>
        </div>
      ),
      speakerNotes: {
        sixtySec: 'Our GTM relies on a triple flywheel: open-source developer adoption, marketplace distribution across GitHub and Sentry, and a viral loop inside every generated GitHub issue footer.',
        threeMin: 'We acquire customers through three self-reinforcing channels: First, a frictionless open-core CLI that developers can test locally on synthetic incidents. Second, listing on the GitHub and Sentry app marketplaces. Third, our viral growth loop: whenever Meridian drafts a GitHub issue, every engineer reviewing that issue sees the badge and brings Meridian to their own repository.',
        tenMin: 'Our CAC is near zero in phase 1 because developers self-serve through GitHub OAuth. In phase 2, we target Engineering Directors with automated incident ROI reports showing how many engineering hours were saved that month, initiating seat-expansion and enterprise VPC upsells.',
      },
    },

    // 9. The Team
    {
      id: 'team',
      category: 'The Execution & Ask',
      title: 'Built by Engineers Who Lived the On-Call Nightmare',
      subtitle: 'Combining deep distributed systems, compiler internals, and cybersecurity expertise.',
      badge: '09. Founders & Team',
      render: () => (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
          <div className="p-6 rounded-2xl bg-surface/80 border border-border-subtle space-y-4">
            <div className="w-16 h-16 rounded-full bg-pink-500/20 border-2 border-pink-500/40 flex items-center justify-center text-pink-400 font-bold text-xl">
              F1
            </div>
            <div>
              <h4 className="text-lg font-bold text-text-primary">Founding Engineer</h4>
              <p className="text-xs text-pink-400 font-mono">Systems & Architecture Lead</p>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Specialist in low-latency ASGI architectures, AST parsing, and distributed telemetry. Built and scaled real-time trace pipelines handling millions of events.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-surface/80 border border-border-subtle space-y-4">
            <div className="w-16 h-16 rounded-full bg-purple-500/20 border-2 border-purple-500/40 flex items-center justify-center text-purple-400 font-bold text-xl">
              F2
            </div>
            <div>
              <h4 className="text-lg font-bold text-text-primary">Co-Founder</h4>
              <p className="text-xs text-purple-400 font-mono">AI Reasoning & Security</p>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Expertise in LLM prompt bounding, static analysis, and zero-trust authentication. Architect of Meridian Zero-Data Exfiltration dual-gate system.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-surface/80 border border-border-subtle space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold text-xl">
              ADV
            </div>
            <div>
              <h4 className="text-lg font-bold text-text-primary">Advisory Board</h4>
              <p className="text-xs text-emerald-400 font-mono">DevOps & SRE Veterans</p>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Senior SRE leads and open-source maintainers across Kubernetes, high-traffic SaaS, and observability foundations guiding enterprise compliance.
            </p>
          </div>
        </div>
      ),
      speakerNotes: {
        sixtySec: 'Our founding team combines distributed systems engineering, compiler AST parsing, and cybersecurity expertise. We built Meridian because we spent hundreds of sleepless nights on-call wasting hours on manual blame.',
        threeMin: 'We are software engineers who built Meridian out of personal frustration. Having managed on-call rotations for mission-critical web applications, we know firsthand the panic of 2 AM outages. Our team combines low-level systems engineering with AI prompt bounding and cybersecurity.',
        tenMin: 'Our team’s specific domain edge is knowing where AI should NOT be used. Most founders in this space try to build an autonomous "AI software engineer" that attempts to rewrite your codebase blindly. We know that enterprise CTOs will never let an unvetted bot push code to production. We build deterministic evidence gathering with human authorization.',
      },
    },

    // 10. Financial Projections
    {
      id: 'financials',
      category: 'The Execution & Ask',
      title: 'Financial Projections & Scalable Unit Economics',
      subtitle: 'Path from Seed to $14.2M ARR with 84%+ Gross Margins.',
      badge: '10. 4-Year Projections',
      render: () => (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-surface/80 border border-border-subtle text-center space-y-1">
              <span className="text-caption font-mono text-text-muted">Year 1</span>
              <div className="text-2xl font-black text-text-primary font-mono">$420K</div>
              <span className="text-[11px] text-pink-400">70 Paid Teams</span>
            </div>

            <div className="p-5 rounded-xl bg-surface/80 border border-border-subtle text-center space-y-1">
              <span className="text-caption font-mono text-text-muted">Year 2</span>
              <div className="text-2xl font-black text-text-primary font-mono">$1.8M</div>
              <span className="text-[11px] text-pink-400">280 Teams + 8 Ent</span>
            </div>

            <div className="p-5 rounded-xl bg-surface/80 border border-pink-500/30 bg-pink-500/5 text-center space-y-1">
              <span className="text-caption font-mono text-pink-400">Year 3</span>
              <div className="text-2xl font-black text-pink-400 font-mono">$5.4M</div>
              <span className="text-[11px] text-pink-300">750 Teams + 25 Ent</span>
            </div>

            <div className="p-5 rounded-xl bg-surface/80 border border-emerald-500/30 bg-emerald-500/5 text-center space-y-1">
              <span className="text-caption font-mono text-emerald-400">Year 4</span>
              <div className="text-2xl font-black text-emerald-400 font-mono">$14.2M</div>
              <span className="text-[11px] text-emerald-300">Cash Flow Positive</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-surface/50 border border-border-subtle text-xs space-y-1">
              <span className="font-mono text-text-muted">Gross Margin</span>
              <div className="text-xl font-bold text-text-primary font-mono">84.6%</div>
              <p className="text-text-secondary text-[11px]">Deterministic pre-filtering keeps LLM token costs under $0.003/run.</p>
            </div>

            <div className="p-4 rounded-xl bg-surface/50 border border-border-subtle text-xs space-y-1">
              <span className="font-mono text-text-muted">Net Revenue Retention</span>
              <div className="text-xl font-bold text-text-primary font-mono">134%</div>
              <p className="text-text-secondary text-[11px]">Team expansion across developer seats and multi-service repositories.</p>
            </div>

            <div className="p-4 rounded-xl bg-surface/50 border border-border-subtle text-xs space-y-1">
              <span className="font-mono text-text-muted">LTV / CAC Ratio</span>
              <div className="text-xl font-bold text-text-primary font-mono">5.2x</div>
              <p className="text-text-secondary text-[11px]">Organic developer adoption via GitHub issues and open-source CLI.</p>
            </div>
          </div>
        </div>
      ),
      speakerNotes: {
        sixtySec: 'We project scaling from $420k ARR in Year 1 to $14.2M ARR in Year 4 with 84% gross margins, driven by our low token overhead and viral team seat expansion.',
        threeMin: 'Our financial roadmap is based on proven developer tooling benchmarks like GitHub Copilot and Sentry. In Year 1, we target 70 paid engineering teams yielding $420k ARR. By Year 2, with enterprise self-hosted contracts launching, we scale to $1.8M ARR. Our low token consumption ensures gross margins above 84%.',
        tenMin: 'Our unit economics are exceptionally strong because we decouple value from compute. While raw LLM wrappers suffer 30-40% gross margins due to runaway token costs, our deterministic GraphQL blame engine processes the critical path in 320ms for pennies. This yields an LTV/CAC ratio of 5.2x and clear path to profitability by Year 4.',
      },
    },

    // 11. The Ask
    {
      id: 'the-ask',
      category: 'The Execution & Ask',
      title: 'The Ask: $1.5M Seed Round to Accelerate DevSecOps Triage',
      subtitle: '18-month runway to scale engineering, launch Sentry marketplace app, and reach $2.0M ARR.',
      badge: '11. The Ask & Milestones',
      render: () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full items-stretch">
          <div className="p-6 rounded-2xl bg-surface/80 border border-pink-500/40 bg-pink-500/5 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-caption font-mono uppercase text-pink-400">Target Capital Raise</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 font-mono">Seed Stage</span>
              </div>
              <div className="text-4xl font-black text-pink-400 font-mono">$1,500,000</div>
              <p className="text-xs text-text-secondary leading-relaxed">
                Funding 18 months of runway to expand core blame compiler engineers, attain SOC 2 Type II compliance, and launch native IDE & Jira integrations.
              </p>
            </div>

            <div className="space-y-2 pt-4 border-t border-border-subtle/80">
              <div className="text-xs font-mono text-text-muted">Use of Funds Allocation:</div>
              <div className="w-full h-3 rounded-full bg-surface-elevated overflow-hidden flex">
                <div className="h-full bg-pink-500 w-[65%]" title="Engineering & Product (65%)" />
                <div className="h-full bg-purple-500 w-[20%]" title="GTM & Developer Relations (20%)" />
                <div className="h-full bg-emerald-500 w-[15%]" title="Security & Compliance (15%)" />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-text-muted">
                <span>65% Eng & Product</span>
                <span>20% DevRel & GTM</span>
                <span>15% Security & SOC2</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-surface/80 border border-border-subtle space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <h4 className="text-base font-bold text-text-primary">Key 18-Month Milestones</h4>
              <ul className="space-y-2.5 text-xs text-text-secondary">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-pink-400 mt-1 shrink-0" />
                  <span><strong>Q1:</strong> Official Sentry App Directory & GitHub Marketplace certified app.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-pink-400 mt-1 shrink-0" />
                  <span><strong>Q2:</strong> Self-Hosted VPC Helm chart with SOC 2 Type II certification.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-pink-400 mt-1 shrink-0" />
                  <span><strong>Q3:</strong> 300 active paid engineering teams ($1.2M ARR run rate).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1 shrink-0" />
                  <span><strong>Q4:</strong> Enterprise bi-directional sync with Jira, ServiceNow, and Datadog.</span>
                </li>
              </ul>
            </div>

            {/* Live Feedback Form QR & Link for Judges */}
            <div className="p-3.5 rounded-xl bg-canvas border border-pink-500/30 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-text-primary">Judges & Audience Feedback</div>
                <div className="text-[10px] text-text-muted">Submit pitch evaluation live</div>
              </div>
              <Magnet magnetStrength={0.3} padding={15}>
                <Link
                  href="/feedback"
                  target="_blank"
                  className="px-3 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-semibold text-xs inline-flex items-center gap-1 shadow-xs"
                >
                  <span>Score Pitch</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </Magnet>
            </div>
          </div>
        </div>
      ),
      speakerNotes: {
        sixtySec: 'We are raising $1.5M in seed funding to expand our engineering team, achieve SOC 2 compliance, and reach $2M in ARR over the next 18 months. Join us in building the autonomous triage layer of the modern developer stack.',
        threeMin: 'We are raising a $1.5M Seed Round with an 18-month runway. 65% of the capital goes directly into core engineering to build out our self-hosted VPC deployments and enterprise Jira sync. We are tracking towards $2.0M ARR within 18 months. We invite you to join us on this journey. Thank you, and I look forward to your questions!',
        tenMin: 'Our ask is $1.5M in seed capital. This gives us 18 months of runway to build out key enterprise integrations, achieve SOC 2 Type II compliance, and scale from our current early pilot phase to 300 paying engineering teams. We are backing this with a proven 99.2% attribution engine that solves real pain for software teams every single day. Let’s open the floor to questions.',
      },
    },
  ];

  const currentSlide = SLIDES[currentSlideIndex];

  const nextSlide = React.useCallback(() => {
    setCurrentSlideIndex((prev) => (prev < SLIDES.length - 1 ? prev + 1 : prev));
  }, [SLIDES.length]);

  const prevSlide = React.useCallback(() => {
    setCurrentSlideIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  // Keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        nextSlide();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === 'n' || e.key === 'N') {
        setShowNotes((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide]);

  return (
    <div
      className={`min-h-screen bg-canvas text-text-primary flex flex-col select-none ${
        isFullscreen ? 'p-4' : 'pt-20 pb-12 px-4 sm:px-8 max-w-7xl mx-auto'
      }`}
    >
      {/* Top Deck Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle/80">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-xs font-mono text-text-muted hover:text-text-primary transition-colors flex items-center gap-1"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
          <span className="text-border-strong">•</span>
          <span className="text-xs font-mono font-bold text-pink-400">
            PITCH DECK ({currentSlideIndex + 1}/{SLIDES.length})
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-surface border border-border-subtle text-text-secondary">
            {currentSlide.category}
          </span>
        </div>

        {/* Live Presentation Timer & Mode Selector */}
        <div className="flex items-center gap-3">
          {/* Preset buttons */}
          <div className="flex items-center gap-1 bg-surface/80 p-1 rounded-lg border border-border-subtle text-caption font-mono">
            <button
              onClick={() => setTimerPreset('60s')}
              className={`px-2 py-0.5 rounded ${
                timerMode === '60s' ? 'bg-pink-500 text-white font-bold' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              60s
            </button>
            <button
              onClick={() => setTimerPreset('3m')}
              className={`px-2 py-0.5 rounded ${
                timerMode === '3m' ? 'bg-pink-500 text-white font-bold' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              3m Pitch
            </button>
            <button
              onClick={() => setTimerPreset('10m')}
              className={`px-2 py-0.5 rounded ${
                timerMode === '10m' ? 'bg-pink-500 text-white font-bold' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              10m Investor
            </button>
          </div>

          {/* Timer Clock */}
          <button
            onClick={() => setIsTimerRunning(!isTimerRunning)}
            className={`px-3 py-1 rounded-lg font-mono text-xs font-bold flex items-center gap-1.5 transition-all ${
              secondsRemaining <= 30
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse'
                : 'bg-surface border border-border-subtle text-text-primary'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTime(secondsRemaining)}</span>
            <span className="text-[10px] text-text-muted">
              {isTimerRunning ? '⏸' : '▶'}
            </span>
          </button>

          {/* Toggle Speaker Notes */}
          <button
            onClick={() => setShowNotes(!showNotes)}
            className={`p-1.5 rounded-lg border transition-colors ${
              showNotes
                ? 'bg-pink-500/20 border-pink-500/50 text-pink-400'
                : 'bg-surface border-border-subtle text-text-muted hover:text-text-primary'
            }`}
            title="Toggle Speaker Notes (N)"
          >
            <MessageSquare className="w-4 h-4" />
          </button>

          {/* Fullscreen Button */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg bg-surface border border-border-subtle text-text-muted hover:text-text-primary transition-colors"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Slide Navigation Progress Bar */}
      <div className="w-full h-1 bg-surface-elevated mt-3 rounded-full overflow-hidden flex">
        {SLIDES.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => setCurrentSlideIndex(idx)}
            className={`h-full transition-all duration-300 ${
              idx === currentSlideIndex
                ? 'bg-pink-500'
                : idx < currentSlideIndex
                ? 'bg-pink-500/40'
                : 'bg-transparent'
            }`}
            style={{ width: `${100 / SLIDES.length}%` }}
            title={`Slide ${idx + 1}: ${s.title}`}
          />
        ))}
      </div>

      {/* Active Presentation Canvas */}
      <div className="flex-1 my-6 flex flex-col justify-center">
        <div className="bg-surface/60 backdrop-blur-2xl border border-border-subtle rounded-3xl p-6 sm:p-10 shadow-2xl relative min-h-[520px] flex flex-col justify-between overflow-hidden">
          {/* Subtle Ambient Radial Bloom */}
          <div className="absolute top-0 right-0 w-[450px] h-[300px] bg-pink-500/10 blur-[130px] rounded-full pointer-events-none" />

          {/* Slide Header */}
          <div className="space-y-3 relative z-10 pb-6 border-b border-border-subtle/60">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-caption font-mono uppercase tracking-[0.06em] text-pink-400 bg-pink-500/10 border border-pink-500/20">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{currentSlide.badge}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-text-primary">
              {currentSlide.title}
            </h2>
            <p className="text-sm sm:text-base text-text-secondary max-w-3xl leading-relaxed">
              {currentSlide.subtitle}
            </p>
          </div>

          {/* Slide Body Content */}
          <div className="py-6 flex-1 relative z-10">
            {currentSlide.render()}
          </div>

          {/* Slide Footer Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-border-subtle/60 relative z-10">
            <div className="flex items-center gap-2">
              <button
                onClick={prevSlide}
                disabled={currentSlideIndex === 0}
                className="px-4 py-2 rounded-xl border border-border-subtle bg-surface/80 hover:bg-surface text-text-primary font-medium text-xs flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <button
                onClick={nextSlide}
                disabled={currentSlideIndex === SLIDES.length - 1}
                className="px-5 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-semibold text-xs flex items-center gap-1 shadow-md shadow-pink-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/feedback"
                target="_blank"
                className="text-xs font-mono text-pink-400 hover:underline flex items-center gap-1"
              >
                <span>Live Audience Rating Form</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
              <span className="text-caption font-mono text-text-muted">
                Press [Left/Right] or [Space]
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Speaker Notes Drawer */}
      {showNotes && (
        <div className="p-5 rounded-2xl bg-surface/95 border border-pink-500/40 shadow-xl space-y-3">
          <div className="flex items-center justify-between text-caption font-mono text-pink-400 uppercase tracking-wider">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4" />
              <span>Founder Speaker Notes & Teleprompter ({timerMode.toUpperCase()} MODE)</span>
            </div>
            <button
              onClick={() => setShowNotes(false)}
              className="text-text-muted hover:text-text-primary text-xs"
            >
              ✕ Close
            </button>
          </div>

          <div className="p-4 rounded-xl bg-canvas border border-border-subtle font-sans text-sm text-text-primary leading-relaxed">
            {timerMode === '60s' && (
              <p>
                <strong>⚡ 60s Script:</strong> {currentSlide.speakerNotes.sixtySec}
              </p>
            )}
            {timerMode === '3m' && (
              <p>
                <strong>🎙️ 3m Pitch Script:</strong> {currentSlide.speakerNotes.threeMin}
              </p>
            )}
            {timerMode === '10m' && (
              <p>
                <strong>💼 10m Investor Script:</strong> {currentSlide.speakerNotes.tenMin}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
