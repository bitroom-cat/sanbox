'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, GitCommit, Bot, UserCheck, ShieldAlert, CheckCircle2, Info, Eye, Layers } from 'lucide-react';
import { INVESTIGATION_STEPS } from '@/content/investigation-steps';

interface GraphNode {
  id: string;
  stepKey: keyof typeof INVESTIGATION_STEPS;
  label: string;
  sublabel: string;
  category: 'source' | 'evidence' | 'reasoning' | 'control';
  status: 'built' | 'planned';
  x: number;
  y: number;
}

const NODES: GraphNode[] = [
  { id: 'app', stepKey: 'ingest', label: 'Production App', sublabel: 'Runtime Error', category: 'source', status: 'built', x: 80, y: 190 },
  { id: 'webhook', stepKey: 'ingest', label: 'Ingest Gateway', sublabel: 'Fast-ACK 202', category: 'source', status: 'built', x: 230, y: 110 },
  { id: 'parser', stepKey: 'parser', label: 'Stack Parser', sublabel: 'Failing Frame', category: 'evidence', status: 'built', x: 230, y: 270 },
  { id: 'dedupe', stepKey: 'dedupe', label: 'Dedupe Filter', sublabel: 'SHA-256 Lock', category: 'evidence', status: 'built', x: 400, y: 190 },
  { id: 'blame', stepKey: 'blame', label: 'Git Blame', sublabel: 'Release SHA', category: 'evidence', status: 'built', x: 570, y: 110 },
  { id: 'diff', stepKey: 'diff', label: 'Commit Diff', sublabel: 'Bounded Context', category: 'evidence', status: 'built', x: 570, y: 270 },
  { id: 'llm', stepKey: 'llm', label: 'Bounded AI', sublabel: 'Hypothesis Only', category: 'reasoning', status: 'built', x: 740, y: 190 },
  { id: 'gate2', stepKey: 'gate2', label: 'Human Gate', sublabel: 'Sign-off Required', category: 'control', status: 'built', x: 910, y: 110 },
  { id: 'github', stepKey: 'publisher', label: 'GitHub Issue', sublabel: 'Published Draft', category: 'control', status: 'built', x: 910, y: 270 },
];

const EDGES: [string, string][] = [
  ['app', 'webhook'],
  ['app', 'parser'],
  ['webhook', 'dedupe'],
  ['parser', 'dedupe'],
  ['dedupe', 'blame'],
  ['dedupe', 'diff'],
  ['blame', 'llm'],
  ['diff', 'llm'],
  ['llm', 'gate2'],
  ['gate2', 'github'],
];

export function InvestigationGraphSection() {
  const [activeNodeId, setActiveNodeId] = React.useState<string>('llm');

  const activeNode = NODES.find((n) => n.id === activeNodeId) || NODES[6];
  const stepInfo = INVESTIGATION_STEPS[activeNode.stepKey];

  return (
    <section className="py-16 sm:py-24 border-b border-border-subtle bg-surface/20 relative overflow-hidden">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">

            <h2 className="text-title-1 font-semibold text-text-primary tracking-tight">
              Watch how an incident navigates authority.
            </h2>
            <p className="text-body text-text-secondary leading-relaxed">
              Deterministic code gathers verified evidence. Bounded AI synthesizes the hypothesis. Human engineers maintain final approval. Click or tap any node to inspect what it does.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono text-text-muted shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500" />
              <span>Evidence</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-accent" />
              <span>Bounded AI</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span>Sign-off</span>
            </div>
          </div>
        </div>

        {/* Interactive Graph Canvas + Detail Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* SVG Graph Canvas (lg:col-span-8) */}
          <div className="lg:col-span-8 rounded-2xl border border-white/10 dark:border-white/5 bg-canvas/90 backdrop-blur-md p-4 sm:p-6 overflow-x-auto shadow-lg relative">
            <svg
              viewBox="0 0 1000 380"
              className="w-full min-w-[700px] h-auto select-none"
              style={{ overflow: 'visible' }}
            >
              {/* Directed Edges */}
              {EDGES.map(([fromId, toId], idx) => {
                const from = NODES.find((n) => n.id === fromId)!;
                const to = NODES.find((n) => n.id === toId)!;
                const isHighlighted = activeNode.id === fromId || activeNode.id === toId;

                const dx = to.x - from.x;
                const dy = to.y - from.y;
                const cx1 = from.x + dx * 0.5;
                const cy1 = from.y;
                const cx2 = from.x + dx * 0.5;
                const cy2 = to.y;

                return (
                  <g key={idx}>
                    <path
                      d={`M ${from.x} ${from.y} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${to.x} ${to.y}`}
                      fill="none"
                      stroke={isHighlighted ? '#ec4899' : 'currentColor'}
                      strokeWidth={isHighlighted ? 2.5 : 1.5}
                      strokeDasharray={isHighlighted ? 'none' : '4 4'}
                      className={isHighlighted ? 'opacity-90' : 'opacity-20 text-text-muted'}
                    />
                  </g>
                );
              })}

              {/* Node Elements */}
              {NODES.map((node) => {
                const isSelected = activeNode.id === node.id;
                const color =
                  node.category === 'control'
                    ? '#10b981'
                    : node.category === 'reasoning'
                      ? '#2dd4bf'
                      : node.category === 'evidence'
                        ? '#ec4899'
                        : '#8b5cf6';

                return (
                  <g
                    key={node.id}
                    onClick={() => setActiveNodeId(node.id)}
                    className="cursor-pointer transition-transform"
                    transform={`translate(${node.x}, ${node.y})`}
                  >
                    {/* Glow outline on selection */}
                    {isSelected && (
                      <circle
                        r="34"
                        fill="none"
                        stroke={color}
                        strokeWidth="2"
                        strokeDasharray="4 4"
                        className="animate-spin"
                        style={{ animationDuration: '8s' }}
                      />
                    )}

                    {/* Node Core Circle */}
                    <circle
                      r="26"
                      fill="#11141b"
                      stroke={isSelected ? color : '#333b4d'}
                      strokeWidth={isSelected ? '2.5' : '1.5'}
                      className="transition-colors hover:stroke-pink-400"
                    />

                    {/* Node Inner Ring */}
                    <circle r="6" fill={color} opacity={isSelected ? 1 : 0.7} />

                    {/* Text Labels below node */}
                    <text
                      y="42"
                      textAnchor="middle"
                      className={`text-[12px] font-mono font-semibold transition-colors ${isSelected ? 'fill-white font-bold' : 'fill-text-secondary'
                        }`}
                    >
                      {node.label}
                    </text>
                    <text
                      y="56"
                      textAnchor="middle"
                      className="text-[10px] font-mono fill-text-muted"
                    >
                      {node.sublabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Right Column: Node Detail Inspector (lg:col-span-4) */}
          <div className="lg:col-span-4 rounded-2xl border border-white/10 dark:border-white/5 bg-surface/70 backdrop-blur-xl p-6 space-y-5 shadow-lg">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono uppercase tracking-wider text-pink-400 font-semibold">
                  Selected Step
                </span>
                <h3 className="text-title-3 font-semibold text-text-primary">
                  {stepInfo.title}
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-pink-500/10 text-pink-400 border border-pink-500/20">
                {activeNode.status === 'built' ? 'Verified' : 'Roadmap'}
              </span>
            </div>

            <div className="space-y-4 text-dense">
              <div>
                <span className="text-caption font-mono uppercase text-text-muted block mb-1">
                  What it does
                </span>
                <p className="text-text-secondary leading-relaxed">
                  {stepInfo.summary}
                </p>
              </div>

              <div>
                <span className="text-caption font-mono uppercase text-text-muted block mb-1">
                  Why it matters to you
                </span>
                <p className="text-text-secondary leading-relaxed">
                  {stepInfo.whyItMatters}
                </p>
              </div>

              <div className="p-3 rounded-lg bg-canvas/80 border border-border-subtle font-mono text-caption text-text-muted space-y-1">
                <span className="text-pink-400 font-semibold uppercase block text-[10px]">
                  Safety Boundary
                </span>
                <p>{stepInfo.limits}</p>
              </div>
            </div>

            <div className="pt-2 border-t border-border-subtle flex items-center justify-between">
              <Link
                href={stepInfo.docsHref}
                className="inline-flex items-center gap-1.5 text-pink-400 hover:text-pink-300 font-medium text-caption transition-colors"
              >
                <span>Read detailed documentation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
