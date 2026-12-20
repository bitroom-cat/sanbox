'use client';

import * as React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export function BinaryBrandPattern() {
  const shouldReduceMotion = useReducedMotion();
  const [displayText, setDisplayText] = React.useState('meridian');
  const [isDecoding, setIsDecoding] = React.useState(false);

  const TARGET = 'meridian';
  const CHARS = '01101001011000110110100001101110011011110110100101110011';

  // Periodic digital decoding scramble loop
  React.useEffect(() => {
    if (shouldReduceMotion) return;

    const interval = setInterval(() => {
      setIsDecoding(true);
      let iteration = 0;
      const scrambleInterval = setInterval(() => {
        setDisplayText(
          TARGET.split('')
            .map((letter, index) => {
              if (index < iteration) {
                return TARGET[index];
              }
              return CHARS[Math.floor(Math.random() * CHARS.length)];
            })
            .join('')
        );

        if (iteration >= TARGET.length) {
          clearInterval(scrambleInterval);
          setIsDecoding(false);
        }

        iteration += 1 / 3;
      }, 50);
    }, 6000);

    return () => clearInterval(interval);
  }, [shouldReduceMotion]);

  // Static binary grid rows for ambient developer styling
  const binaryRows = [
    '01001001 01000011 01001000 01001110 01001111 01001001 01010011',
    '11010010 00101101 10110001 01101001 11001110 01001011 11010101',
    '01100101 01110010 01110010 01101111 01110010 00101101 01110011',
  ];

  return (
    <div className="relative w-full py-10 my-4 overflow-hidden select-none border-y border-pink-500/15 bg-gradient-to-r from-canvas via-pink-950/10 to-canvas">
      {/* Background Cybernetic Binary Grid Stream */}
      <div className="absolute inset-0 opacity-15 flex flex-col justify-around text-[10px] font-mono text-pink-400 pointer-events-none overflow-hidden tracking-widest">
        {binaryRows.map((row, idx) => (
          <div
            key={idx}
            className="whitespace-nowrap animate-pulse"
            style={{ animationDuration: `${3 + idx}s` }}
          >
            {row.repeat(8)}
          </div>
        ))}
      </div>

      {/* Centerpiece Decoding Brand Name in Dashboard Pink */}
      <div className="relative max-w-[1240px] mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-6 z-10">
        <div className="flex items-center gap-3">
          <div className="" />

        </div>

        {/* Central Glowing Pink Brand Title */}
        <div className="flex items-center gap-4">
          <motion.div
            className="font-mono text-3xl sm:text-4xl md:text-5xl font-black tracking-[0.25em] text-pink-500 transition-all drop-shadow-[0_0_20px_rgba(236,72,153,0.65)]"
            animate={{
              opacity: isDecoding ? [0.8, 1, 0.9, 1] : 1,
            }}
          >
            {displayText}
          </motion.div>

        </div>

        <div className="text-right text-[11px] font-mono text-text-muted hidden md:block">
          <span className="text-pink-400">HEX: </span>
          <span>49 43 48 4E 4F 49 53</span>
          <div className="text-[10px] text-text-muted/70">SHA-256 crash grouping</div>
        </div>
      </div>
    </div>
  );
}
