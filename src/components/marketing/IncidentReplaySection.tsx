'use client';

import * as React from 'react';
import { RotateCcw, CheckCircle2, ArrowRight, Terminal } from 'lucide-react';
import { Button } from '@/components/primitives/Button';
import { useOffscreenPause } from './motion/useOffscreenPause';

interface ReplayStep {
  id: number;
  phase: string;
  badge: string;
  timestamp: string;
  logLine: string;
  summary: string;
  detail: React.ReactNode;
}

const REPLAY_STEPS: ReplayStep[] = [
  {
    id: 1,
    phase: 'Error Ingestion',
    badge: 'Step 01: Ingest',
    timestamp: '12:00:00.104',
    logLine: '[INFO] gateway: Inbound Sentry HMAC signature verified. Event ea6811b4ff parsed.',
    summary: 'Sentry error webhook received for checkout-service.',
    detail: (
      <div className="space-y-2 font-mono text-caption">
        <div className="grid grid-cols-2 gap-2 p-3 rounded bg-canvas border border-border-subtle">
          <div>
            <span className="text-text-muted">Exception:</span>{' '}
            <span className="text-danger font-semibold">KeyError: &apos;stripe_token&apos;</span>
          </div>
          <div>
            <span className="text-text-muted">Environment:</span>{' '}
            <span className="text-primary font-semibold">production</span>
          </div>
          <div>
            <span className="text-text-muted">Failing Frame:</span>{' '}
            <span className="text-primary">services/payment.py:84</span>
          </div>
          <div>
            <span className="text-text-muted">Release Commit:</span>{' '}
            <span className="text-accent">a14b9f2c7d</span>
          </div>
          <div>
            <span className="text-text-muted">Users Affected:</span>{' '}
            <span className="text-primary font-semibold">63 users</span>
          </div>
          <div>
            <span className="text-text-muted">Total Events:</span>{' '}
            <span className="text-primary font-semibold">120 events</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: 2,
    phase: 'Crash Fingerprint',
    badge: 'Step 02: Dedupe',
    timestamp: '12:00:00.125',
    logLine: '[INFO] dedupe: SHA-256 fingerprint 06c9cb5852aa claimed. No prior open issue.',
    summary: 'Instant crash grouping via SHA-256 signature.',
    detail: (
      <div className="p-3 rounded bg-canvas border border-border-subtle font-mono text-caption space-y-1.5">
        <div className="text-text-muted">
          Formula: <span className="text-primary">sha256(&quot;KeyError|services/payment.py|84&quot;)[:12]</span>
        </div>
        <div className="text-text-muted">
          Fingerprint: <span className="text-accent font-semibold">06c9cb5852aa</span>
        </div>
        <div className="text-success flex items-center gap-1.5 pt-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Unique crash signature verified. Dedicated SQLite triage lock acquired.</span>
        </div>
      </div>
    ),
  },
  {
    id: 3,
    phase: 'GraphQL Release Blame',
    badge: 'Step 03: Blame',
    timestamp: '12:00:00.340',
    logLine: '[INFO] blame: Queried GitHub GraphQL blame at release a14b9f2. Suspect commit identified.',
    summary: 'Failing frame traced to exact release commit author.',
    detail: (
      <div className="p-3 rounded bg-canvas border border-border-subtle font-mono text-caption space-y-2">
        <div className="flex items-center justify-between border-b border-border-subtle pb-2">
          <span className="text-text-muted">Suspect Commit:</span>
          <span className="text-accent font-semibold">904c9d5626703cf3</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-dense">
          <div>
            <span className="text-text-muted">Committer:</span>{' '}
            <span className="text-primary font-medium">@alex-chen</span>
          </div>
          <div>
            <span className="text-text-muted">Committed Date:</span>{' '}
            <span className="text-primary">2026-10-05 09:26 UTC</span>
          </div>
        </div>
        <div className="text-text-secondary text-[11px] pt-1 border-t border-border-subtle">
          Commit Message: &quot;refactor(payment): streamline direct payload access&quot;
        </div>
      </div>
    ),
  },
  {
    id: 4,
    phase: 'Diff Extraction',
    badge: 'Step 04: Diff',
    timestamp: '12:00:00.410',
    logLine: '[INFO] diff: Retrieved unified commit diff via GitHub REST API for services/payment.py (1.2 KB).',
    summary: 'Suspect file diff retrieved and bounded for reasoning.',
    detail: (
      <div className="p-3 rounded bg-canvas border border-border-subtle font-mono text-dense space-y-1 overflow-x-auto">
        <div className="text-text-muted text-[11px]">--- a/services/payment.py</div>
        <div className="text-text-muted text-[11px]">+++ b/services/payment.py</div>
        <div className="text-info text-[11px]">@@ -82,3 +82,4 @@ def charge_card(order_data):</div>
        <div className="text-danger bg-danger-subtle px-1 rounded-xs">
          {'- token = payload.get("stripe_token") or payload.get("token")'}
        </div>
        <div className="text-success bg-success-subtle px-1 rounded-xs">
          {'+ token = payload["stripe_token"]'}
        </div>
        <div className="text-text-muted text-[11px]">
          {'    return stripe.Charge.create(amount=order_data["amount"], source=token)'}
        </div>
      </div>
    ),
  },
  {
    id: 5,
    phase: 'Bounded AI Synthesis',
    badge: 'Step 05: Reasoning',
    timestamp: '12:00:01.120',
    logLine: '[INFO] explain: LLM returned hypothesis and 3 verification checks within budget (850 tokens).',
    summary: 'Model synthesizes hypothesis without write or decision permissions.',
    detail: (
      <div className="space-y-2 font-mono text-caption">
        <div className="p-3 rounded bg-canvas border border-border-subtle space-y-2">
          <div className="text-accent font-semibold">Hypothesis (Domain: Backend):</div>
          <p className="text-dense text-text-secondary font-sans leading-relaxed">
            KeyError occurs when request payload lacks the key &apos;stripe_token&apos;. Direct dictionary indexing payload[&apos;stripe_token&apos;] replaced safe fallback .get(&apos;token&apos;), throwing unhandled exception on legacy API callers.
          </p>
          <div className="pt-2 border-t border-border-subtle space-y-1">
            <span className="text-text-muted text-[11px] uppercase tracking-wider">3 Verification Checks:</span>
            <ul className="list-decimal list-inside space-y-0.5 text-text-primary text-dense font-sans">
              <li>Inspect checkout payload format from client versions &lt; 2.4.0.</li>
              <li>Verify whether payment webhook provides &apos;token&apos; or &apos;stripe_token&apos;.</li>
              <li>Restore fallback payload.get(&apos;stripe_token&apos;) with explicit 400 error response.</li>
            </ul>
          </div>
        </div>
        <div className="flex items-center justify-between text-[11px] text-text-muted px-1">
          <span>AI Commit Selection: <strong>Prohibited (Code only)</strong></span>
          <span>AI Severity Rating: <strong>Prohibited (Rules only)</strong></span>
        </div>
      </div>
    ),
  },
  {
    id: 6,
    phase: 'Deterministic Severity',
    badge: 'Step 06: Severity',
    timestamp: '12:00:01.145',
    logLine: '[INFO] severity: Rated P1-Critical (rule: 63 users >= 50 and 120 events >= 100 in production).',
    summary: 'Fixed arithmetic classification without subjective LLM scoring.',
    detail: (
      <div className="p-3 rounded bg-canvas border border-border-subtle font-mono text-caption space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-text-muted">Calculated Severity:</span>
          <span className="px-2 py-0.5 rounded text-dense font-bold bg-danger-subtle text-danger border border-danger/30">
            P1-Critical
          </span>
        </div>
        <div className="text-text-secondary text-dense font-sans leading-relaxed">
          Formula matched: Production environment with 63 affected users (&gt;= 50) and 120 crash events (&gt;= 100).
        </div>
      </div>
    ),
  },
  {
    id: 7,
    phase: 'Draft Ready for Sign-Off',
    badge: 'Step 07: Review',
    timestamp: '12:00:01.210',
    logLine: '[INFO] pipeline: Draft ready for human review. Status DRAFT_READY.',
    summary: 'Pipeline pauses. Awaiting human authority before GitHub dispatch.',
    detail: (
      <div className="p-3 rounded bg-surface border-2 border-draft/40 font-mono text-caption space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-draft font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-draft animate-pulse" />
            <span>Awaiting Human Sign-Off</span>
          </span>
          <span className="text-[11px] text-text-muted">Suggested Assignee: @alex-chen</span>
        </div>
        <div className="p-2.5 rounded bg-canvas border border-border-subtle font-sans text-dense text-text-secondary">
          <strong>Title:</strong> [P1-Critical] KeyError: &apos;stripe_token&apos; at services/payment.py:84
        </div>
        <div className="text-[11px] text-text-muted font-sans">
          Nothing is published to GitHub until an authorized engineer clicks Approve.
        </div>
      </div>
    ),
  },
  {
    id: 8,
    phase: 'Published to GitHub',
    badge: 'Step 08: Published',
    timestamp: '12:00:03.450',
    logLine: '[INFO] dispatch: Approved by on-call SRE. Created GitHub Issue #999 via fine-grained PAT.',
    summary: 'Evidence-backed issue published with suspect commit and checklist.',
    detail: (
      <div className="p-3 rounded bg-canvas border border-accent/40 font-mono text-caption space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-success font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-success" />
            <span>Issue Published Successfully</span>
          </span>
          <span className="text-accent font-semibold">GitHub #999</span>
        </div>
        <div className="text-dense font-sans text-text-primary p-2 rounded bg-surface border border-border-subtle">
          <div className="text-caption text-text-muted font-mono mb-1">Assigned to: @alex-chen</div>
          <div>https://github.com/your-org/payments-service/issues/999</div>
        </div>
        <div className="text-[11px] text-text-muted font-sans">
          Total deterministic pipeline duration: 1.25s (excluding human review time).
        </div>
      </div>
    ),
  },
];

export function IncidentReplaySection() {
  const { ref, inView } = useOffscreenPause<HTMLDivElement>();
  const [currentStepIdx, setCurrentStepIdx] = React.useState<number>(0);
  const [isPlaying, setIsPlaying] = React.useState<boolean>(true);
  const [plainTextMode, setPlainTextMode] = React.useState<boolean>(false);

  // Auto-play stepper when in view
  React.useEffect(() => {
    if (!isPlaying || !inView) return;

    const timer = setInterval(() => {
      setCurrentStepIdx((prev) => {
        if (prev >= REPLAY_STEPS.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2800);

    return () => clearInterval(timer);
  }, [isPlaying, inView]);

  const handleRestart = () => {
    setCurrentStepIdx(0);
    setIsPlaying(true);
  };

  const currentStep = REPLAY_STEPS[currentStepIdx];

  return (
    <section
      id="incident-replay"
      ref={ref}
      className="py-16 sm:py-24 border-b border-border-subtle bg-surface/30 relative overflow-hidden"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-mono text-accent bg-accent-subtle border border-accent/20 uppercase tracking-wider font-semibold">
                Interactive Triage Walkthrough
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono text-text-muted bg-surface border border-border-subtle uppercase tracking-wider">
                Example Data
              </span>
            </div>
            <h2 className="text-title-1 font-semibold text-primary tracking-tight">
              Watch an incident reconstruct itself.
            </h2>
            <p className="text-body text-text-secondary leading-relaxed">
              Step-by-step triage walkthrough of an unhandled payment exception (<code>KeyError: &apos;stripe_token&apos;</code>). Deterministic analysis gathers facts; bounded AI explains the root cause.
            </p>
          </div>

          {/* Controls Bar */}
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPlainTextMode(!plainTextMode)}
              className="text-caption font-mono"
            >
              {plainTextMode ? 'Interactive View' : 'Plain Text Mode'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleRestart}
              className="gap-1.5 font-mono"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay</span>
            </Button>
          </div>
        </div>

        {/* Plain Text Accessible View */}
        {plainTextMode ? (
          <div className="p-6 rounded-lg bg-surface border border-border-subtle space-y-6">
            <div className="text-caption font-mono uppercase tracking-wider text-text-muted border-b border-border-subtle pb-2">
              Accessible Chronological Triage Record (Plain Text)
            </div>
            <div className="space-y-6">
              {REPLAY_STEPS.map((s) => (
                <div key={s.id} className="space-y-2 border-b border-border-subtle pb-4 last:border-b-0">
                  <div className="flex items-center gap-2 font-mono text-caption">
                    <span className="text-accent font-semibold">{s.badge}:</span>
                    <span className="text-primary font-semibold">{s.phase}</span>
                    <span className="text-text-muted">({s.timestamp})</span>
                  </div>
                  <div className="text-dense text-text-secondary">{s.summary}</div>
                  <div className="font-mono text-caption text-text-muted bg-canvas p-2 rounded">
                    {s.logLine}
                  </div>
                  <div>{s.detail}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Interactive Forensic Cockpit View */
          <div className="rounded-xl border border-border-subtle bg-surface shadow-xs overflow-hidden">
            {/* Stepper Progress Bar */}
            <div className="grid grid-cols-4 sm:grid-cols-8 border-b border-border-subtle divide-x divide-border-subtle bg-canvas/60">
              {REPLAY_STEPS.map((st, idx) => {
                const isActive = idx === currentStepIdx;
                const isPassed = idx < currentStepIdx;

                return (
                  <button
                    key={st.id}
                    onClick={() => {
                      setCurrentStepIdx(idx);
                      setIsPlaying(false);
                    }}
                    className={`p-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                      isActive
                        ? 'bg-surface border-b-2 border-b-accent'
                        : isPassed
                        ? 'text-primary hover:bg-hover'
                        : 'text-text-muted hover:bg-hover'
                    }`}
                  >
                    <div className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                      0{st.id}
                    </div>
                    <div className="text-[12px] font-medium truncate font-sans">
                      {st.phase}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Split Screen: Live Monospace Console + Evidence Card */}
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border-subtle">
              {/* Left: Monospace Live Console */}
              <div className="lg:col-span-5 p-5 bg-canvas font-mono text-caption space-y-3">
                <div className="flex items-center justify-between text-text-muted border-b border-border-subtle pb-2">
                  <span className="flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-accent" />
                    <span>triage-daemon.log</span>
                  </span>
                  <span className="text-[11px] text-accent animate-pulse">● LIVE STREAM</span>
                </div>

                <div className="space-y-1.5 max-h-[360px] overflow-y-auto no-scrollbar">
                  {REPLAY_STEPS.slice(0, currentStepIdx + 1).map((s) => (
                    <div
                      key={s.id}
                      className="text-[12px] leading-relaxed break-all transition-opacity duration-normal"
                    >
                      <span className="text-text-muted">[{s.timestamp}]</span>{' '}
                      <span
                        className={
                          s.id === 6
                            ? 'text-danger font-semibold'
                            : s.id === 7
                            ? 'text-draft font-semibold'
                            : s.id === 8
                            ? 'text-success font-semibold'
                            : 'text-text-secondary'
                        }
                      >
                        {s.logLine}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Active Evidence Artifact Card */}
              <div className="lg:col-span-7 p-6 space-y-5 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                    <div className="space-y-0.5">
                      <span className="text-[11px] font-mono text-accent font-semibold uppercase tracking-wider">
                        {currentStep.badge}
                      </span>
                      <h3 className="text-title-3 font-semibold text-primary">
                        {currentStep.phase}
                      </h3>
                    </div>
                    <span className="font-mono text-caption text-text-muted">
                      Time: {currentStep.timestamp}
                    </span>
                  </div>

                  <p className="text-dense text-text-secondary font-sans leading-relaxed">
                    {currentStep.summary}
                  </p>

                  {/* Rendered Live Forensic Artifact */}
                  <div className="pt-1">{currentStep.detail}</div>
                </div>

                {/* Footer Controls within Cockpit */}
                <div className="pt-4 border-t border-border-subtle flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setCurrentStepIdx((p) => Math.max(0, p - 1));
                        setIsPlaying(false);
                      }}
                      disabled={currentStepIdx === 0}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setCurrentStepIdx((p) => Math.min(REPLAY_STEPS.length - 1, p + 1));
                        setIsPlaying(false);
                      }}
                      disabled={currentStepIdx === REPLAY_STEPS.length - 1}
                    >
                      Next Step
                    </Button>
                  </div>

                  {currentStepIdx === 6 && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setCurrentStepIdx(7)}
                      className="bg-accent text-accent-foreground"
                    >
                      <span>Simulate Human Approval</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
