'use client';

export const runtime = 'edge';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, AlertTriangle, ShieldCheck, CheckCircle2, GitCommit, Play } from 'lucide-react';
import { Button } from '@/components/primitives/Button';

interface SolutionDetail {
  title: string;
  category: 'Use Case' | 'Runtime Framework';
  status: 'Built & Tested' | 'Planned / Untested';
  summary: string;
  steps: { num: string; title: string; desc: string }[];
  honestLimits: string[];
}

const SOLUTION_DATA: Record<string, SolutionDetail> = {
  'incident-triage': {
    title: 'Incident Triage Automation',
    category: 'Use Case',
    status: 'Built & Tested',
    summary: 'Turn production exceptions into evidence-backed GitHub issues with verified release blame.',
    steps: [
      { num: '01', title: 'Error Ingestion', desc: 'Telemetry webhook or project DSN arrives with stack trace, release SHA, and event count.' },
      { num: '02', title: 'Release Blame', desc: 'GraphQL blame queries the deployed release commit for the in-app failing line.' },
      { num: '03', title: 'Bounded Synthesis', desc: 'LLM receives diff context and formulates a technical hypothesis and 3 verification checks.' },
      { num: '04', title: 'Human Approval', desc: 'Engineer reviews draft in dashboard cockpit and confirms issue creation.' },
    ],
    honestLimits: [
      'Blame identifies the author who last touched the line, which may not be the root cause.',
      'Large refactors, reformatting commits, and squash merges can obscure true fault.',
      'Confidence is expressed only as high or low; it is not a statistical probability.',
      'Meridian never edits code or modifies repository branches.',
    ],
  },
  'regression-detection': {
    title: 'Regression Detection Workflow',
    category: 'Use Case',
    status: 'Built & Tested',
    summary: 'Detect previously resolved incident fingerprints reappearing in newly deployed builds.',
    steps: [
      { num: '01', title: 'Fingerprint Calculation', desc: 'Deterministic SHA-256 of exception_type + relative_path + line_number.' },
      { num: '02', title: 'Store Lookup', desc: 'SQLite store queries past fingerprints to verify if the issue was previously closed.' },
      { num: '03', title: 'Regression Flagging', desc: 'If closed, the incident is marked with an active Regression badge.' },
      { num: '04', title: 'Re-open & Notify', desc: 'Comments on existing issue or alerts on-call channel with regression context.' },
    ],
    honestLimits: [
      'Different bugs that throw the exact same exception type on the same line share fingerprints.',
      'Code movement across files changes the fingerprint even if the conceptual bug is identical.',
    ],
  },
  'python-flask': {
    title: 'Python (Flask / FastAPI / Django) Runtime',
    category: 'Runtime Framework',
    status: 'Built & Tested',
    summary: 'Native traceback extraction verified end-to-end against production fixtures.',
    steps: [
      { num: '01', title: 'Traceback Extraction', desc: 'Extracts frames, stripping container /app/ prefixes to match repository root.' },
      { num: '02', title: 'In-App Frame Isolation', desc: 'Separates third-party library frames (site-packages) from in-app application code.' },
      { num: '03', title: 'Release SHA Alignment', desc: 'Matches deployed Docker container commit with GitHub tree.' },
    ],
    honestLimits: [
      'Relies on standard Python sys.exc_info() traceback structure.',
      'Metaclass or dynamic exec() runtime calls without file paths cannot be blamed.',
    ],
  },
  'post-mortem-drafting': {
    title: 'Post-Mortem Drafting (Roadmap)',
    category: 'Use Case',
    status: 'Planned / Untested',
    summary: 'Planned retrospective timeline generator assembled from resolved triage runs.',
    steps: [
      { num: '01', title: 'Incident Resolution', desc: 'Triage run is marked resolved after PR merge.' },
      { num: '02', title: 'Timeline Aggregation', desc: 'Compiles Sentry start timestamp, alert time, commit blame, and fix PR.' },
      { num: '03', title: 'Markdown Export', desc: 'Outputs standard blameless post-mortem document draft.' },
    ],
    honestLimits: [
      'Currently planned on roadmap. Not yet implemented in active backend.',
    ],
  },
  'itsm-automation': {
    title: 'ITSM Automation (Roadmap)',
    category: 'Use Case',
    status: 'Planned / Untested',
    summary: 'Planned enterprise ticket routing into Jira and ServiceNow queues.',
    steps: [
      { num: '01', title: 'Severity Mapping', desc: 'P1/P2/P3 mapped to Jira priority levels.' },
      { num: '02', title: 'Ticket Sync', desc: 'Evidence posted into designated team sprint board.' },
    ],
    honestLimits: [
      'Currently planned on roadmap. Only GitHub Issues is currently built and verified.',
    ],
  },
  'nodejs-typescript': {
    title: 'Node.js & TypeScript Runtime (Untested)',
    category: 'Runtime Framework',
    status: 'Planned / Untested',
    summary: 'V8 stacktrace parsing and client/server source mapping.',
    steps: [
      { num: '01', title: 'V8 Stack Parsing', desc: 'Parses Error.stack format across Node.js runtimes.' },
      { num: '02', title: 'Source Map Translation', desc: 'Translates compiled dist/ bundles back to TypeScript src/ files.' },
    ],
    honestLimits: [
      'Currently untested against live fixtures. Use Python for verified triage.',
    ],
  },
  'go-runtimes': {
    title: 'Go Runtime (Untested)',
    category: 'Runtime Framework',
    status: 'Planned / Untested',
    summary: 'Goroutine panic parsing and stacktrace blame.',
    steps: [
      { num: '01', title: 'Panic Parsing', desc: 'Extracts panic string and goroutine stacktrace.' },
    ],
    honestLimits: [
      'Currently untested against live fixtures.',
    ],
  },
  'jvm-java': {
    title: 'Java / JVM Runtime (Untested)',
    category: 'Runtime Framework',
    status: 'Planned / Untested',
    summary: 'Java exception and nested caused-by chain analysis.',
    steps: [
      { num: '01', title: 'Nested Exception Parsing', desc: 'Walks recursive Caused by: chains to isolate root cause.' },
    ],
    honestLimits: [
      'Currently untested against live fixtures.',
    ],
  },
};

export default function SolutionDetailPage({ params }: { params: { slug: string } }) {
  const slug = params.slug || 'incident-triage';
  const data = SOLUTION_DATA[slug] || SOLUTION_DATA['incident-triage'];

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-12">
      {/* Back button */}
      <div>
        <Link
          href="/solutions"
          className="inline-flex items-center gap-1.5 text-caption font-mono text-text-muted hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Solutions Overview</span>
        </Link>
      </div>

      {/* Header */}
      <div className="space-y-4 max-w-2xl">
        <div className="flex items-center gap-2">
          <span className="font-mono text-caption text-text-muted uppercase tracking-wider">{data.category}</span>
          <span className="text-text-muted">•</span>
          <span
            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-medium uppercase tracking-wide border ${
              data.status === 'Built & Tested'
                ? 'border-accent/30 text-accent bg-accent-subtle'
                : 'border-dashed border-border-strong text-text-muted bg-surface/50'
            }`}
          >
            {data.status}
          </span>
        </div>
        <h1 className="text-title-1 font-semibold text-primary tracking-tight">
          {data.title}
        </h1>
        <p className="text-subhead text-text-secondary leading-relaxed">
          {data.summary}
        </p>
      </div>

      {/* Small Animated Pipeline Diagram */}
      <div className="p-6 rounded-lg bg-surface border border-border-subtle space-y-4">
        <h2 className="text-caption font-mono uppercase tracking-[0.06em] text-text-muted">
          Pipeline Sequence
        </h2>
        <div className="relative py-4 overflow-x-auto">
          <div className="flex items-center gap-3 min-w-[600px]">
            {['Error Payload', 'Release Blame', 'Diff Context', 'Bounded AI', 'Human Review'].map((node, i) => (
              <React.Fragment key={node}>
                <div className="px-3.5 py-2 rounded-sm bg-canvas border border-border-strong font-mono text-caption text-primary shrink-0 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                  <span>{node}</span>
                </div>
                {i < 4 && (
                  <div className="flex-1 h-px bg-border-strong relative min-w-[30px]">
                    <div className="absolute top-1/2 -translate-y-1/2 right-0 w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Specific Steps */}
      <div className="space-y-4">
        <h2 className="text-title-3 font-semibold text-primary">Triage Execution Steps</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {data.steps.map((st) => (
            <div key={st.num} className="p-5 rounded-md bg-surface border border-border-subtle space-y-2">
              <span className="font-mono text-caption text-text-muted">{st.num}</span>
              <h3 className="text-subhead font-semibold text-primary">{st.title}</h3>
              <p className="text-dense text-text-secondary leading-relaxed">{st.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Honest Limits Section */}
      <div className="p-6 rounded-lg bg-surface border border-border-strong space-y-3">
        <div className="flex items-center gap-2 text-warning font-semibold text-subhead">
          <AlertTriangle className="w-4 h-4" />
          <span>Honest Boundaries & Limitations</span>
        </div>
        <p className="text-dense text-text-secondary leading-relaxed">
          In adherence to our strict transparency principles, review the operational caveats of this workflow:
        </p>
        <ul className="space-y-2 pt-1">
          {data.honestLimits.map((limit, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-dense text-text-muted">
              <span className="text-warning font-mono">•</span>
              <span>{limit}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* CTAs */}
      <div className="pt-4 flex items-center gap-3">
        <Link href="/app/runs">
          <Button variant="primary" size="md">
            <span>Explore live sample runs</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
        <Link href="/docs">
          <Button variant="secondary" size="md">
            <span>Read integration docs</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
