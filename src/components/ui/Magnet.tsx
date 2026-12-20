'use client';

import * as React from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

export interface MagnetProps {
  children: React.ReactNode;
  /** Range: 0 to 1, higher = elements pull further toward cursor. Default: 0.35 */
  magnetStrength?: number;
  /** Active padding area in pixels around element */
  padding?: number;
  /** Spring physics config */
  springConfig?: { damping: number; stiffness: number; mass: number };
  className?: string;
  disabled?: boolean;
}

export function Magnet({
  children,
  magnetStrength = 0.35,
  padding = 40,
  springConfig = { damping: 14, stiffness: 160, mass: 0.12 },
  className = '',
  disabled = false,
}: MagnetProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springX = useSpring(rawX, springConfig);
  const springY = useSpring(rawY, springConfig);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || shouldReduceMotion || !ref.current) return;
    // Don't trigger magnet for touch/pen devices
    if (e.pointerType === 'touch') return;

    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const distX = e.clientX - centerX;
    const distY = e.clientY - centerY;

    // Check if cursor is within bounding rect + padding
    const withinBounds =
      Math.abs(distX) <= rect.width / 2 + padding &&
      Math.abs(distY) <= rect.height / 2 + padding;

    if (withinBounds) {
      rawX.set(distX * magnetStrength);
      rawY.set(distY * magnetStrength);
    } else {
      rawX.set(0);
      rawY.set(0);
    }
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  if (disabled || shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ x: springX, y: springY }}
      className={`inline-block will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
