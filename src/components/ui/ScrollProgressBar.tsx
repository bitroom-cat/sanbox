'use client';

import * as React from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';

export function ScrollProgressBar() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) return null;

  return (
    <div className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none">
      <motion.div
        style={{ scaleX }}
        className="h-full w-full bg-gradient-to-r from-pink-500 via-fuchsia-400 to-accent origin-left shadow-[0_0_8px_rgba(236,72,153,0.8)]"
      />
    </div>
  );
}
