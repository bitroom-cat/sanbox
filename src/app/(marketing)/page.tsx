import * as React from 'react';
import { HeroSection } from '@/components/landing/HeroSection';
import { BinaryBrandPattern } from '@/components/landing/BinaryBrandPattern';
import { AiEcosystemStrip } from '@/components/landing/AiEcosystemStrip';
import { InvestigationGraphSection } from '@/components/landing/InvestigationGraphSection';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { DocsBranchedMenu } from '@/components/landing/DocsBranchedMenu';
import { SimulationVideoSection } from '@/components/landing/SimulationVideoSection';
import { ProductPreviewSection } from '@/components/landing/ProductPreviewSection';
import { TrustStripSection } from '@/components/landing/TrustStripSection';
import { IntegrationsOrbit } from '@/components/landing/IntegrationsOrbit';
import { FinalCtaSection } from '@/components/landing/FinalCtaSection';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';

export const metadata = {
  title: 'Meridian — Incident Triage Developer Platform',
  description:
    'Every incident leaves footprints. Meridian follows them: turn production errors into evidence-backed GitHub issues with git blame, bounded AI explanation, and human approval.',
  openGraph: {
    title: 'Meridian — Incident Triage Developer Platform',
    description:
      'Every incident leaves footprints. Meridian follows them: turn production errors into evidence-backed GitHub issues with git blame, bounded AI explanation, and human approval.',
    url: 'https://meridian.example.com',
    siteName: 'Meridian',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Meridian — Incident Triage Developer Platform',
    description:
      'Turn production errors into evidence-backed GitHub issues with release git blame and human sign-off.',
  },
};

export default function MarketingHomePage() {
  return (
    <div className="relative w-full max-w-full overflow-x-clip space-y-0 selection:bg-pink-500/20 selection:text-pink-400">
      {/* Dynamic top scroll progress beam */}
      <ScrollProgressBar />

      {/* 1. HERO SECTION (Punchy Headline, Magnetized CTAs, Reassurance & 8s Animated Visual) */}
      <HeroSection />

      {/* 2. BINARY BRAND PATTERN (Digital Decoding Matrix into meridian in Dashboard Pink) */}
      <ScrollReveal yOffset={25} duration={0.65}>
        <BinaryBrandPattern />
      </ScrollReveal>

      {/* 3. AI ECOSYSTEM & REASONING STRIP (Gemini, Grok, OpenRouter, OpenAI, Claude) */}
      <ScrollReveal yOffset={30} duration={0.65}>
        <AiEcosystemStrip />
      </ScrollReveal>

      {/* 4. AUTONOMOUS INVESTIGATION GRAPH (Interactive Graph with Clean Breathing Room) */}
      <ScrollReveal yOffset={35} duration={0.7}>
        <InvestigationGraphSection />
      </ScrollReveal>

      {/* 5. HOW IT WORKS (3 Animated Steps with Scroll Connecting Line) */}
      <ScrollReveal yOffset={35} duration={0.7}>
        <HowItWorksSection />
      </ScrollReveal>

      {/* 6. BRANCHED MENU FOR DOCS (React Bits interactive documentation tree with chapter preview) */}
      <ScrollReveal yOffset={35} duration={0.75}>
        <DocsBranchedMenu />
      </ScrollReveal>

      {/* 7. SIMULATION VIDEO (Interactive Video Walkthrough of New Version) */}
      <ScrollReveal yOffset={35} duration={0.7}>
        <SimulationVideoSection />
      </ScrollReveal>

      {/* 8. PRODUCT PREVIEW (Art-Grade Incident Cockpit Mockup with Bounded Hypothesis) */}
      <ScrollReveal yOffset={35} duration={0.7}>
        <ProductPreviewSection />
      </ScrollReveal>

      {/* 9. TRUST & SECURITY STRIP (4 Glassmorphic Art Cards) */}
      <ScrollReveal yOffset={35} duration={0.7}>
        <TrustStripSection />
      </ScrollReveal>

      {/* 10. INTEGRATIONS ORBIT (Animated Solar System with Meridian Core) */}
      <ScrollReveal yOffset={35} duration={0.75}>
        <IntegrationsOrbit />
      </ScrollReveal>

      {/* 11. FINAL CTA (Stop Guessing. Start Tracing. with Magnetized Buttons) */}
      <ScrollReveal yOffset={30} duration={0.7}>
        <FinalCtaSection />
      </ScrollReveal>
    </div>
  );
}
