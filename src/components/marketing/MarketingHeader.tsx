'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Logo, MeridianMark } from '@/components/Logo';
import { Button } from '@/components/primitives/Button';
import { useTheme } from '@/components/ThemeProvider';
import { ClaimBadge } from '@/components/marketing/ClaimBadge';
import {
  Sun,
  Moon,
  Menu,
  X,
  Github,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Sparkles,
  Layers,
  Terminal,
  Activity,
  Radio,
  Sliders,
  BookOpen,
  Code2,
  Boxes,
  GitCommit,
  CheckCircle2,
  Flame,
  Filter,
  FileText,
  Bot,
  Zap,
  Key,
  ShieldAlert,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Magnet } from '@/components/ui/Magnet';

type MegaMenuKey = 'products' | 'solutions' | 'developers' | 'docs' | null;

interface MegaMenuItem {
  title: string;
  description: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  isPlanned?: boolean;
  external?: boolean;
}

export function MarketingHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  const [activeMenu, setActiveMenu] = React.useState<MegaMenuKey>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [mobileExpandedSection, setMobileExpandedSection] = React.useState<string | null>(null);
  const [scrolled, setScrolled] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const menuContainerRef = React.useRef<HTMLDivElement>(null);
  const sheetRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  React.useEffect(() => {
    setActiveMenu(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Handle global escape key to close mega menu
  React.useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMenu(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Hover handlers with debounce to prevent menu flashing
  const handleMouseEnter = (key: MegaMenuKey) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setActiveMenu(key);
    }, 80);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 180);
  };

  // Keyboard navigation inside mega menu
  const handleTriggerKeyDown = (e: React.KeyboardEvent, key: MegaMenuKey) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveMenu(activeMenu === key ? null : key);
      setTimeout(() => {
        if (menuContainerRef.current) {
          const firstFocusable = menuContainerRef.current.querySelector<HTMLElement>('a, button');
          firstFocusable?.focus();
        }
      }, 50);
    }
  };

  // --- MEGA MENU CONTENT SPECIFICATIONS ---

  const PRODUCTS_FEATURED: MegaMenuItem[] = [
    {
      title: 'Incident Intelligence',
      description: 'Automated correlation of Sentry traces to release commit SHAs and author blame.',
      href: '/solutions/incident-triage',
      icon: Sparkles,
      badge: 'Core',
    },
    {
      title: 'Investigation Engine',
      description: 'The three bands of authority: deterministic hygiene, bounded LLM, and human gates.',
      href: '/docs/how-it-works',
      icon: Layers,
    },
    {
      title: 'Command Center',
      description: 'Operational telemetry console with live incident queues and Gate 2 sign-off.',
      href: '/app/overview',
      icon: Terminal,
      badge: 'Live Console',
    },
  ];

  const PRODUCTS_SECONDARY: MegaMenuItem[] = [
    {
      title: 'Runs Explorer',
      description: 'Inspect live incident triage executions and suspect git diffs.',
      href: '/app/runs',
      icon: Activity,
    },
    {
      title: 'Connections',
      description: 'Monitor native telemetry webhooks, project DSN health, and GitHub App credentials.',
      href: '/app/connections',
      icon: Radio,
    },
    {
      title: 'Settings',
      description: 'Configure auto-dispatch rules, P1/P2/P3 arithmetic, and notification channels.',
      href: '/app/settings',
      icon: Sliders,
    },
  ];

  const DEVELOPERS_ITEMS: MegaMenuItem[] = [
    {
      title: 'Documentation',
      description: 'Guides, concepts, and architectural specifications for the triage pipeline.',
      href: '/docs',
      icon: BookOpen,
    },
    {
      title: 'API Reference',
      description: 'Native telemetry webhook specifications, project DSNs, and REST endpoints.',
      href: '/docs/configuration',
      icon: Code2,
    },
    {
      title: 'Integrations Hub',
      description: 'Connect Sentry, GitHub App, Slack webhooks, and monitoring platforms.',
      href: '/developers/integrations',
      icon: Boxes,
      badge: '5 Built',
    },
    {
      title: 'Changelog',
      description: 'Release history, pipeline performance improvements, and roadmap updates.',
      href: '/developers/changelog',
      icon: GitCommit,
      badge: 'v1.0.4',
    },
    {
      title: 'System Status',
      description: 'Real-time telemetry uptime for ingestion gateway, deduplication, and worker nodes.',
      href: '/developers/status',
      icon: Activity,
      badge: 'Operational',
    },
  ];

  const SOLUTIONS_USE_CASES: MegaMenuItem[] = [
    {
      title: 'Incident Triage',
      description: 'Turn unhandled exceptions into actionable GitHub issues with blame and checklist in seconds.',
      href: '/solutions/incident-triage',
      icon: Flame,
    },
    {
      title: 'Regression Detection',
      description: 'Detect previously resolved fingerprints reappearing and flag incidents with regression tags.',
      href: '/solutions/regression-detection',
      icon: Filter,
    },
  ];

  const SOLUTIONS_PLANNED: MegaMenuItem[] = [
    {
      title: 'Postmortem Drafting',
      description: 'Automated synthesis of incident timeline, suspect commit diffs, and remediation retrospectives.',
      href: '/developers/changelog',
      icon: FileText,
      isPlanned: true,
    },
    {
      title: 'ITSM Ticket Routing',
      description: 'Bi-directional synchronization with Jira Service Desk, ServiceNow, and enterprise queues.',
      href: '/developers/changelog',
      icon: Bot,
      isPlanned: true,
    },
  ];

  const DOCS_ITEMS: MegaMenuItem[] = [
    {
      title: 'Quickstart',
      description: 'Deploy Meridian in under 5 minutes with offline replay evaluation.',
      href: '/docs/quickstart',
      icon: Zap,
    },
    {
      title: 'How It Works',
      description: 'Trace how errors traverse frame stripping, git blame, and bounded AI reasoning.',
      href: '/docs/how-it-works',
      icon: Layers,
    },
    {
      title: 'Telemetry Webhooks & DSN',
      description: 'Route crash telemetry directly to your edge gateway using native webhooks or project DSNs.',
      href: '/docs/connect-sentry',
      icon: ShieldAlert,
    },
    {
      title: 'GitHub Token Setup',
      description: 'Issue least-privilege fine-grained personal access tokens for GraphQL blame.',
      href: '/docs/github-token',
      icon: Key,
    },
    {
      title: 'Configuration',
      description: 'Reference guide for environment variables, P1/P2/P3 thresholds, and LLM chains.',
      href: '/docs/configuration',
      icon: Sliders,
    },
  ];

  return (
    <>
      <header
        className={cn(
          'sticky top-3 sm:top-5 z-40 w-full px-3 sm:px-6 select-none pointer-events-none transition-all duration-300'
        )}
      >
        <div className="max-w-[1140px] mx-auto relative pointer-events-auto">
          {/* FLOATING PILL CAPSULE */}
          <div
            className={cn(
              'w-full h-13 sm:h-14 rounded-full px-2.5 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 transition-all duration-300',
              // Dark floating capsule matching the user reference design
              'bg-zinc-950/95 text-zinc-100 backdrop-blur-xl border border-white/15 shadow-2xl shadow-black/40 ring-1 ring-white/10'
            )}
          >
            {/* Left: Brand Icon in White Circular Emblem + Name */}
            <div className="flex items-center gap-3 shrink-0">
              <Link href="/" className="flex items-center gap-2.5 group shrink-0 pl-0.5">
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center p-1.5 shadow-xs group-hover:scale-105 transition-transform shrink-0">
                  <MeridianMark className="w-5 h-5 text-zinc-900" />
                </div>
                <span className="font-semibold text-sm tracking-tight text-white hidden sm:inline-block">
                  Meridian
                </span>
              </Link>

              <div className="h-4 w-px bg-white/20 hidden md:block shrink-0" aria-hidden="true" />

              {/* Desktop Nav Items */}
              <nav className="hidden md:flex items-center gap-0.5" aria-label="Main Navigation">
                {/* 1. Products Trigger */}
                <div
                  className="relative"
                  onMouseEnter={() => handleMouseEnter('products')}
                  onMouseLeave={handleMouseLeave}
                >
                  <button
                    type="button"
                    onClick={() => setActiveMenu(activeMenu === 'products' ? null : 'products')}
                    onKeyDown={(e) => handleTriggerKeyDown(e, 'products')}
                    aria-expanded={activeMenu === 'products'}
                    aria-haspopup="true"
                    className={cn(
                      'px-3 py-1.5 text-xs sm:text-[13px] font-medium rounded-full transition-colors duration-fast flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40',
                      activeMenu === 'products'
                        ? 'text-white bg-white/15 font-semibold'
                        : 'text-zinc-300 hover:text-white hover:bg-white/10'
                    )}
                  >
                    <span>Products</span>
                    <ChevronDown
                      className={cn(
                        'w-3 h-3 transition-transform duration-200 text-zinc-400',
                        activeMenu === 'products' && 'rotate-180 text-white'
                      )}
                    />
                  </button>
                </div>

                {/* 2. Solutions Trigger */}
                <div
                  className="relative"
                  onMouseEnter={() => handleMouseEnter('solutions')}
                  onMouseLeave={handleMouseLeave}
                >
                  <button
                    type="button"
                    onClick={() => setActiveMenu(activeMenu === 'solutions' ? null : 'solutions')}
                    onKeyDown={(e) => handleTriggerKeyDown(e, 'solutions')}
                    aria-expanded={activeMenu === 'solutions'}
                    aria-haspopup="true"
                    className={cn(
                      'px-3 py-1.5 text-xs sm:text-[13px] font-medium rounded-full transition-colors duration-fast flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40',
                      activeMenu === 'solutions' || pathname.startsWith('/solutions')
                        ? 'text-white bg-white/15 font-semibold'
                        : 'text-zinc-300 hover:text-white hover:bg-white/10'
                    )}
                  >
                    <span>Solutions</span>
                    <ChevronDown
                      className={cn(
                        'w-3 h-3 transition-transform duration-200 text-zinc-400',
                        activeMenu === 'solutions' && 'rotate-180 text-white'
                      )}
                    />
                  </button>
                </div>

                {/* 3. Developers Trigger */}
                <div
                  className="relative"
                  onMouseEnter={() => handleMouseEnter('developers')}
                  onMouseLeave={handleMouseLeave}
                >
                  <button
                    type="button"
                    onClick={() => setActiveMenu(activeMenu === 'developers' ? null : 'developers')}
                    onKeyDown={(e) => handleTriggerKeyDown(e, 'developers')}
                    aria-expanded={activeMenu === 'developers'}
                    aria-haspopup="true"
                    className={cn(
                      'px-3 py-1.5 text-xs sm:text-[13px] font-medium rounded-full transition-colors duration-fast flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40',
                      activeMenu === 'developers' || pathname.startsWith('/developers')
                        ? 'text-white bg-white/15 font-semibold'
                        : 'text-zinc-300 hover:text-white hover:bg-white/10'
                    )}
                  >
                    <span>Developers</span>
                    <ChevronDown
                      className={cn(
                        'w-3 h-3 transition-transform duration-200 text-zinc-400',
                        activeMenu === 'developers' && 'rotate-180 text-white'
                      )}
                    />
                  </button>
                </div>

                {/* 4. Pricing Direct Link */}
                <Link
                  href="/pricing"
                  onMouseEnter={() => setActiveMenu(null)}
                  className={cn(
                    'px-3 py-1.5 text-xs sm:text-[13px] font-medium rounded-full transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40',
                    pathname === '/pricing'
                      ? 'text-white font-semibold bg-white/15'
                      : 'text-zinc-300 hover:text-white hover:bg-white/10'
                  )}
                >
                  Pricing
                </Link>

                {/* 5. Docs Trigger */}
                <div
                  className="relative"
                  onMouseEnter={() => handleMouseEnter('docs')}
                  onMouseLeave={handleMouseLeave}
                >
                  <button
                    type="button"
                    onClick={() => setActiveMenu(activeMenu === 'docs' ? null : 'docs')}
                    onKeyDown={(e) => handleTriggerKeyDown(e, 'docs')}
                    aria-expanded={activeMenu === 'docs'}
                    aria-haspopup="true"
                    className={cn(
                      'px-3 py-1.5 text-xs sm:text-[13px] font-medium rounded-full transition-colors duration-fast flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40',
                      activeMenu === 'docs' || pathname.startsWith('/docs')
                        ? 'text-white bg-white/15 font-semibold'
                        : 'text-zinc-300 hover:text-white hover:bg-white/10'
                    )}
                  >
                    <span>Docs</span>
                    <ChevronDown
                      className={cn(
                        'w-3 h-3 transition-transform duration-200 text-zinc-400',
                        activeMenu === 'docs' && 'rotate-180 text-white'
                      )}
                    />
                  </button>
                </div>
              </nav>
            </div>

            {/* Right Controls */}
            <div className="hidden md:flex items-center gap-1.5 sm:gap-2">
              <Link
                href="/docs"
                className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                aria-label="Documentation"
                title="Documentation"
              >
                <BookOpen className="w-4 h-4" />
              </Link>

              {mounted && (
                <button
                  type="button"
                  onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                  className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                  aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
                >
                  {resolvedTheme === 'dark' ? (
                    <Sun className="w-4 h-4 text-warning" />
                  ) : (
                    <Moon className="w-4 h-4 text-info" />
                  )}
                </button>
              )}

              <Link
                href="/login"
                className="px-2.5 py-1 text-xs sm:text-[13px] font-medium text-zinc-300 hover:text-white rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              >
                Sign in
              </Link>

              {/* White Pill Button on Right (Matching the reference screenshot!) */}
              <Magnet magnetStrength={0.25} padding={15}>
                <Link
                  href="/app/overview"
                  className="px-4 py-1.5 rounded-full bg-white text-zinc-950 hover:bg-zinc-100 text-xs sm:text-[13px] font-semibold shadow-xs transition-all duration-150 flex items-center gap-1.5 shrink-0 group hover:shadow-md hover:scale-[1.02]"
                >
                  <span>Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              </Magnet>
            </div>

            {/* Mobile Right Controls */}
            <div className="flex md:hidden items-center gap-2">
              <Link
                href="/app/overview"
                className="px-3.5 py-1 rounded-full bg-white text-zinc-950 font-semibold text-xs shadow-xs"
              >
                Dashboard
              </Link>

              <button
                ref={triggerRef}
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 rounded-full text-zinc-300 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* ── DESKTOP VERCEL-STYLE MEGA MENU FLYOUT ── */}
          {activeMenu && (
            <div
              ref={menuContainerRef}
              className="absolute top-full left-0 right-0 flex justify-center pt-3 pointer-events-none z-50 animate-in fade-in slide-in-from-top-1 duration-150"
              onMouseEnter={() => {
                if (timeoutRef.current) clearTimeout(timeoutRef.current);
              }}
              onMouseLeave={handleMouseLeave}
            >
            <div className="pointer-events-auto rounded-xl border border-border-strong bg-surface shadow-2xl ring-1 ring-border-strong/80 overflow-hidden transition-all duration-200">
              {/* --- 1. PRODUCTS MEGA MENU --- */}
              {activeMenu === 'products' && (
                <div className="w-[840px] p-6 space-y-5">
                  <div className="grid grid-cols-12 gap-7">
                    {/* Featured Column (7 cols) */}
                    <div className="col-span-7 space-y-3">
                      <div className="flex items-center gap-2 px-1 pb-1">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-text-muted">
                          FEATURED PLATFORM
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {PRODUCTS_FEATURED.map((item) => (
                          <Link
                            key={item.title}
                            href={item.href}
                            className="group relative p-3.5 rounded-lg border border-border-subtle/70 bg-elevated/40 hover:bg-elevated hover:border-border-strong hover:shadow-xs transition-all duration-150 flex items-start gap-3.5 pl-4 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r before:bg-accent before:opacity-0 hover:before:opacity-100 before:transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                          >
                            <div className="w-9 h-9 rounded-md bg-surface border border-border-subtle text-accent group-hover:border-accent/50 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                              <item.icon className="w-4 h-4" />
                            </div>
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-dense font-semibold text-text-primary group-hover:text-primary transition-colors">
                                  {item.title}
                                </span>
                                {item.badge && (
                                  <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-semibold text-accent bg-accent-subtle border border-accent/30">
                                    {item.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-caption text-text-secondary leading-relaxed line-clamp-2">
                                {item.description}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Secondary Column (5 cols) */}
                    <div className="col-span-5 border-l border-border-strong/80 pl-6 space-y-3">
                      <div className="flex items-center gap-2 px-1 pb-1">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-text-muted">
                          OPERATIONS
                        </span>
                      </div>
                      <div className="space-y-2">
                        {PRODUCTS_SECONDARY.map((item) => (
                          <Link
                            key={item.title}
                            href={item.href}
                            className="group relative p-2.5 rounded-lg border border-border-subtle/50 bg-surface hover:bg-elevated hover:border-border-strong transition-all duration-150 flex items-start gap-3 pl-3.5 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r before:bg-accent before:opacity-0 hover:before:opacity-100 before:transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                          >
                            <div className="w-7 h-7 rounded-md bg-elevated border border-border-subtle text-text-secondary group-hover:text-primary transition-colors flex items-center justify-center shrink-0 mt-0.5">
                              <item.icon className="w-3.5 h-3.5" />
                            </div>
                            <div className="space-y-0.5 min-w-0">
                              <span className="text-dense font-medium text-text-primary group-hover:text-primary transition-colors block">
                                {item.title}
                              </span>
                              <p className="text-[11px] text-text-secondary line-clamp-1 leading-snug">
                                {item.description}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Strip */}
                  <div className="pt-3.5 pb-1 border-t border-border-strong/70 bg-elevated/40 -mx-6 -mb-6 px-6 py-3 flex items-center justify-between text-[11px] font-mono text-text-secondary">
                    <span>Deterministic ingestion • Zero-write bounded explainer</span>
                    <Link
                      href="/docs/quickstart"
                      className="inline-flex items-center gap-1 text-accent font-semibold hover:underline"
                    >
                      <span>Try offline replay CLI</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              )}

              {/* --- 2. SOLUTIONS MEGA MENU --- */}
              {activeMenu === 'solutions' && (
                <div className="w-[800px] p-6 space-y-5">
                  <div className="grid grid-cols-2 gap-7">
                    {/* Use Cases Column */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 px-1 pb-1">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-text-muted">
                          PRODUCTION USE CASES
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {SOLUTIONS_USE_CASES.map((item) => (
                          <Link
                            key={item.title}
                            href={item.href}
                            className="group relative p-3.5 rounded-lg border border-border-subtle/80 bg-elevated/40 hover:bg-elevated hover:border-border-strong hover:shadow-xs transition-all duration-150 flex items-start gap-3.5 pl-4 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r before:bg-accent before:opacity-0 hover:before:opacity-100 before:transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                          >
                            <div className="w-9 h-9 rounded-md bg-surface border border-border-subtle text-accent group-hover:border-accent/40 flex items-center justify-center shrink-0 mt-0.5">
                              <item.icon className="w-4 h-4" />
                            </div>
                            <div className="space-y-1">
                              <span className="text-dense font-semibold text-text-primary group-hover:text-primary transition-colors block">
                                {item.title}
                              </span>
                              <p className="text-caption text-text-secondary leading-relaxed">
                                {item.description}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Planned Column */}
                    <div className="space-y-3 border-l border-border-strong/80 pl-7">
                      <div className="flex items-center justify-between px-1 pb-1">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-text-muted">
                          ENTERPRISE ROADMAP
                        </span>
                        <ClaimBadge status="planned" />
                      </div>
                      <div className="space-y-2.5">
                        {SOLUTIONS_PLANNED.map((item) => (
                          <Link
                            key={item.title}
                            href={item.href}
                            className="group relative p-3.5 rounded-lg border border-dashed border-border-strong bg-elevated/20 opacity-90 hover:opacity-100 hover:bg-elevated/50 transition-all duration-150 flex items-start gap-3.5 pl-4 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r before:bg-accent/60 before:opacity-0 hover:before:opacity-100 before:transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                          >
                            <div className="w-8 h-8 rounded-md bg-surface border border-dashed border-border-strong text-text-muted shrink-0 mt-0.5 flex items-center justify-center">
                              <item.icon className="w-4 h-4" />
                            </div>
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-dense font-semibold text-text-primary">
                                  {item.title}
                                </span>
                                <ClaimBadge status="planned" />
                              </div>
                              <p className="text-caption text-text-secondary leading-relaxed">
                                {item.description}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3.5 pb-1 border-t border-border-strong/70 bg-elevated/40 -mx-6 -mb-6 px-6 py-3 flex items-center justify-between text-[11px] font-mono text-text-secondary">
                    <span>Verified Capabilities: All features tested against production criteria</span>
                    <Link
                      href="/solutions"
                      className="inline-flex items-center gap-1 text-accent font-semibold hover:underline"
                    >
                      <span>Explore all solutions</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              )}

              {/* --- 3. DEVELOPERS MEGA MENU --- */}
              {activeMenu === 'developers' && (
                <div className="w-[760px] p-6 space-y-5">
                  <div className="flex items-center justify-between px-1 pb-1">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-text-muted">
                      DEVELOPER ECOSYSTEM
                    </span>
                    <span className="text-[11px] font-mono text-text-secondary">
                      Verifiable API contracts & tooling
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    {DEVELOPERS_ITEMS.map((item, idx) => {
                      const isProminent = item.title === 'Documentation' || item.title === 'Integrations Hub';
                      return (
                        <Link
                          key={item.title}
                          href={item.href}
                          className={cn(
                            'group relative p-3 rounded-lg border transition-all duration-150 flex items-start gap-3.5 pl-4 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r before:bg-accent before:opacity-0 hover:before:opacity-100 before:transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                            isProminent
                              ? 'border-border-subtle/80 bg-elevated/50 hover:bg-elevated hover:border-border-strong shadow-xs'
                              : 'border-border-subtle/40 bg-surface hover:bg-elevated/60 hover:border-border-subtle'
                          )}
                        >
                          <div
                            className={cn(
                              'rounded-md border flex items-center justify-center shrink-0 mt-0.5',
                              isProminent
                                ? 'w-8 h-8 bg-surface border-border-subtle text-accent group-hover:border-accent/40'
                                : 'w-7 h-7 bg-elevated border-border-subtle/60 text-text-secondary group-hover:text-primary'
                            )}
                          >
                            <item.icon className={cn(isProminent ? 'w-4 h-4' : 'w-3.5 h-3.5')} />
                          </div>
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-dense font-semibold text-text-primary group-hover:text-primary transition-colors">
                                {item.title}
                              </span>
                              {item.badge && (
                                <span
                                  className={cn(
                                    'px-1.5 py-0.2 rounded text-[10px] font-mono font-semibold',
                                    item.badge === 'Operational'
                                      ? 'bg-success/15 text-success border border-success/30'
                                      : 'bg-elevated border border-border-subtle text-text-primary'
                                  )}
                                >
                                  {item.badge === 'Operational' && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-success inline-block mr-1" />
                                  )}
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-caption text-text-secondary leading-relaxed line-clamp-2">
                              {item.description}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  <div className="pt-3.5 pb-1 border-t border-border-strong/70 bg-elevated/40 -mx-6 -mb-6 px-6 py-3 flex items-center justify-between text-[11px] font-mono text-text-secondary">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                      <span>Sentry HMAC, GitHub GraphQL, Slack Webhook Active</span>
                    </span>
                    <Link
                      href="/developers"
                      className="inline-flex items-center gap-1 text-accent font-semibold hover:underline"
                    >
                      <span>Developer Hub Overview</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              )}

              {/* --- 4. DOCS MEGA MENU --- */}
              {activeMenu === 'docs' && (
                <div className="w-[760px] p-6 space-y-5">
                  <div className="flex items-center justify-between px-1 pb-1">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-text-muted">
                      DOCUMENTATION & GUIDES
                    </span>
                    <Link
                      href="/docs"
                      className="text-[11px] font-mono text-accent hover:underline flex items-center gap-1 font-semibold"
                    >
                      <span>View All Docs</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    {DOCS_ITEMS.map((item, idx) => {
                      const isQuickstart = idx === 0;
                      return (
                        <Link
                          key={item.title}
                          href={item.href}
                          className={cn(
                            'group relative p-3 rounded-lg border transition-all duration-150 flex items-start gap-3.5 pl-4 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r before:bg-accent before:opacity-0 hover:before:opacity-100 before:transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                            isQuickstart
                              ? 'col-span-2 bg-elevated/60 border-border-subtle hover:bg-elevated hover:border-border-strong shadow-xs'
                              : 'bg-surface border-border-subtle/50 hover:bg-elevated/60 hover:border-border-subtle'
                          )}
                        >
                          <div
                            className={cn(
                              'rounded-md border flex items-center justify-center shrink-0 mt-0.5',
                              isQuickstart
                                ? 'w-8 h-8 bg-surface border-accent/30 text-accent'
                                : 'w-7 h-7 bg-elevated border-border-subtle/60 text-text-secondary group-hover:text-primary'
                            )}
                          >
                            <item.icon className={cn(isQuickstart ? 'w-4 h-4' : 'w-3.5 h-3.5')} />
                          </div>
                          <div className="space-y-0.5 min-w-0">
                            <span className="text-dense font-semibold text-text-primary group-hover:text-primary transition-colors block">
                              {item.title}
                            </span>
                            <p className="text-caption text-text-secondary leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>

                  <div className="pt-3.5 pb-1 border-t border-border-strong/70 bg-elevated/40 -mx-6 -mb-6 px-6 py-3 flex items-center justify-between text-[11px] font-mono text-text-secondary">
                    <span>5 core guides published with step-by-step code samples</span>
                    <Link
                      href="/docs/configuration"
                      className="inline-flex items-center gap-1 text-accent font-semibold hover:underline"
                    >
                      <span>Environment Reference</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        </div>
      </header>

      {/* ── ACCESSIBLE MOBILE DRAWER WITH ACCORDION SECTIONS ── */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Drawer"
          className="fixed inset-x-3 top-18 z-40 max-h-[calc(100vh-5.5rem)] rounded-2xl bg-zinc-950/98 text-white backdrop-blur-2xl border border-white/15 p-5 flex flex-col justify-between md:hidden overflow-y-auto shadow-2xl ring-1 ring-white/10"
        >
          <div className="space-y-4">
            <nav className="flex flex-col space-y-1.5" aria-label="Mobile Navigation Links">
              {/* Mobile Accordion 1: Products */}
              <div className="rounded-lg border border-border-subtle/60 bg-surface/30 overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    setMobileExpandedSection(
                      mobileExpandedSection === 'products' ? null : 'products'
                    )
                  }
                  className="w-full p-3.5 flex items-center justify-between text-left font-semibold text-primary text-dense"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-accent" />
                    <span>Products</span>
                  </div>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 text-text-muted transition-transform duration-200',
                      mobileExpandedSection === 'products' && 'rotate-180'
                    )}
                  />
                </button>
                {mobileExpandedSection === 'products' && (
                  <div className="px-3 pb-3 pt-1 border-t border-border-subtle/40 space-y-2">
                    {[...PRODUCTS_FEATURED, ...PRODUCTS_SECONDARY].map((item) => (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-2 rounded-md hover:bg-surface/80 flex items-start gap-2.5 transition-colors"
                      >
                        <item.icon className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-semibold text-text-primary">{item.title}</div>
                          <div className="text-[11px] text-text-secondary line-clamp-1">
                            {item.description}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Accordion 2: Solutions */}
              <div className="rounded-lg border border-border-subtle/60 bg-surface/30 overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    setMobileExpandedSection(
                      mobileExpandedSection === 'solutions' ? null : 'solutions'
                    )
                  }
                  className="w-full p-3.5 flex items-center justify-between text-left font-semibold text-primary text-dense"
                >
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-accent" />
                    <span>Solutions</span>
                  </div>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 text-text-muted transition-transform duration-200',
                      mobileExpandedSection === 'solutions' && 'rotate-180'
                    )}
                  />
                </button>
                {mobileExpandedSection === 'solutions' && (
                  <div className="px-3 pb-3 pt-1 border-t border-border-subtle/40 space-y-2">
                    {SOLUTIONS_USE_CASES.map((item) => (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-2 rounded-md hover:bg-surface/80 flex items-start gap-2.5 transition-colors"
                      >
                        <item.icon className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-semibold text-text-primary">{item.title}</div>
                          <div className="text-[11px] text-text-secondary line-clamp-1">
                            {item.description}
                          </div>
                        </div>
                      </Link>
                    ))}
                    {SOLUTIONS_PLANNED.map((item) => (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-2 rounded-md border border-dashed border-border-subtle bg-canvas/40 flex items-start gap-2.5 transition-colors"
                      >
                        <item.icon className="w-4 h-4 text-text-muted shrink-0 mt-0.5" />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-medium text-text-muted">{item.title}</span>
                            <ClaimBadge status="planned" />
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Accordion 3: Developers */}
              <div className="rounded-lg border border-border-subtle/60 bg-surface/30 overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    setMobileExpandedSection(
                      mobileExpandedSection === 'developers' ? null : 'developers'
                    )
                  }
                  className="w-full p-3.5 flex items-center justify-between text-left font-semibold text-primary text-dense"
                >
                  <div className="flex items-center gap-2">
                    <Boxes className="w-4 h-4 text-accent" />
                    <span>Developers</span>
                  </div>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 text-text-muted transition-transform duration-200',
                      mobileExpandedSection === 'developers' && 'rotate-180'
                    )}
                  />
                </button>
                {mobileExpandedSection === 'developers' && (
                  <div className="px-3 pb-3 pt-1 border-t border-border-subtle/40 space-y-2">
                    {DEVELOPERS_ITEMS.map((item) => (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-2 rounded-md hover:bg-surface/80 flex items-start gap-2.5 transition-colors"
                      >
                        <item.icon className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-text-primary">{item.title}</span>
                            {item.badge && (
                              <span className="px-1 py-0.2 rounded text-[9px] font-mono text-text-muted bg-canvas border border-border-subtle">
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-text-secondary line-clamp-1">
                            {item.description}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Direct: Pricing */}
              <Link
                href="/pricing"
                onClick={() => setMobileMenuOpen(false)}
                className="p-3.5 rounded-lg border border-border-subtle/60 bg-surface/30 font-semibold text-primary text-dense hover:bg-hover transition-colors flex items-center justify-between"
              >
                <span>Pricing & Estimator</span>
                <ArrowRight className="w-4 h-4 text-text-muted" />
              </Link>

              {/* Mobile Accordion 4: Docs */}
              <div className="rounded-lg border border-border-subtle/60 bg-surface/30 overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    setMobileExpandedSection(mobileExpandedSection === 'docs' ? null : 'docs')
                  }
                  className="w-full p-3.5 flex items-center justify-between text-left font-semibold text-primary text-dense"
                >
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-accent" />
                    <span>Documentation</span>
                  </div>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 text-text-muted transition-transform duration-200',
                      mobileExpandedSection === 'docs' && 'rotate-180'
                    )}
                  />
                </button>
                {mobileExpandedSection === 'docs' && (
                  <div className="px-3 pb-3 pt-1 border-t border-border-subtle/40 space-y-2">
                    {DOCS_ITEMS.map((item) => (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-2 rounded-md hover:bg-surface/80 flex items-start gap-2.5 transition-colors"
                      >
                        <item.icon className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-semibold text-text-primary">{item.title}</div>
                          <div className="text-[11px] text-text-secondary line-clamp-1">
                            {item.description}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Links */}
              <div className="pt-2 space-y-1">
                <Link
                  href="/docs"
                  className="px-3 py-2 text-dense text-text-secondary hover:text-primary flex items-center justify-between"
                >
                  <span>Documentation</span>
                  <BookOpen className="w-4 h-4" />
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 text-dense text-text-secondary hover:text-primary block"
                >
                  Sign in
                </Link>
              </div>
            </nav>
          </div>

          <div className="pt-4 border-t border-border-subtle flex items-center justify-between">
            <div className="flex items-center gap-2 text-caption text-text-muted">
              <span>Theme:</span>
              {mounted && (
                <button
                  type="button"
                  onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                  className="px-2 py-1 rounded bg-surface border border-border-subtle text-primary font-medium text-caption flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {resolvedTheme === 'dark' ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-warning" /> Dark
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5 text-info" /> Light
                    </>
                  )}
                </button>
              )}
            </div>

            <Link href="/app/overview" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="primary" size="sm">
                Launch Dashboard
              </Button>
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
