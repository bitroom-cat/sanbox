'use client';

import * as React from 'react';

// ============================================================================
// TUNABLE CONFIGURATION
// ============================================================================
export const ASCII_CONFIG = {
  text: 'meridian',
  fillChars: ['x', '0'] as const,
  footprintChars: ['·', '.', '✓'] as const,
  grid: {
    desktopCellSize: 15,
    mobileCellSize: 11,
    paddingXPercent: 0.04,
  },
  opacity: {
    min: 0.35,
    max: 0.55,
    active: 1.0,
  },
  timing: {
    revealDurationMs: 1200,
    idleFlipIntervalMs: 150,
    idleFlipRatio: 0.04, // 4% of cells flip per tick
    footprintEaseDurationMs: 600,
    touchSweepIntervalMs: 6000,
    fpsCap: 30,
  },
  cursor: {
    radiusPx: 120,
  },
};

interface GridCell {
  x: number;
  y: number;
  char: string;
  baseOpacity: number;
  revealDelay: number;
  revealed: boolean;
  footprintAlpha: number; // 0 (idle) to 1.0 (under cursor)
  footprintTimestamp: number;
  footprintChar: string;
}

export function AsciiWordmark() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const stateRef = React.useRef<{
    cells: GridCell[];
    inView: boolean;
    startTime: number;
    lastFrameTime: number;
    lastFlipTime: number;
    accentColor: string; // RGB string like '236, 72, 153' or hex
    cellSize: number;
    width: number;
    height: number;
    cursorX: number;
    cursorY: number;
    hasPointer: boolean;
    reducedMotion: boolean;
    rafId: number | null;
  }>({
    cells: [],
    inView: false,
    startTime: 0,
    lastFrameTime: 0,
    lastFlipTime: 0,
    accentColor: '236, 72, 153', // fallback pink
    cellSize: ASCII_CONFIG.grid.desktopCellSize,
    width: 0,
    height: 0,
    cursorX: -9999,
    cursorY: -9999,
    hasPointer: false,
    reducedMotion: false,
    rafId: null,
  });

  // 1. Helper to extract current theme's accent color as rgb(r, g, b)
  const updateColors = React.useCallback(() => {
    if (!containerRef.current) return;
    const computed = window.getComputedStyle(containerRef.current);
    const rawAccent = computed.getPropertyValue('--accent').trim();

    // Convert hex or rgb to pure "r, g, b" string for flexible rgba() usage
    if (rawAccent.startsWith('#')) {
      const hex = rawAccent.replace('#', '');
      const r = parseInt(hex.substring(0, 2), 16) || 236;
      const g = parseInt(hex.substring(2, 4), 16) || 72;
      const b = parseInt(hex.substring(4, 6), 16) || 153;
      stateRef.current.accentColor = `${r}, ${g}, ${b}`;
    } else if (rawAccent.startsWith('rgb')) {
      const match = rawAccent.match(/\d+,\s*\d+,\s*\d+/);
      if (match) {
        stateRef.current.accentColor = match[0];
      }
    } else {
      // Default to vibrant dashboard pink
      stateRef.current.accentColor = '236, 72, 153';
    }
  }, []);

  // 2. Offscreen sampling & grid reconstruction
  const buildGrid = React.useCallback(async () => {
    if (typeof window === 'undefined') return;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    if (document.fonts) {
      await document.fonts.ready;
    }

    const rect = container.getBoundingClientRect();
    const width = Math.floor(rect.width);
    const height = Math.floor(rect.height);
    if (width <= 0 || height <= 0) return;

    const isMobile = width < 768;
    const cellSize = isMobile
      ? ASCII_CONFIG.grid.mobileCellSize
      : ASCII_CONFIG.grid.desktopCellSize;

    stateRef.current.width = width;
    stateRef.current.height = height;
    stateRef.current.cellSize = cellSize;

    // Retina DPR scaling
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    // Offscreen canvas for sampling
    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
    if (!offCtx) return;

    // Fit "meridian" text dynamically to container width with padding
    const maxTextWidth = width * (1 - ASCII_CONFIG.grid.paddingXPercent * 2);
    let fontSize = Math.floor(height * 0.78);

    offCtx.font = `900 ${fontSize}px sans-serif`;
    let measuredWidth = offCtx.measureText(ASCII_CONFIG.text).width;

    // Scale font size down if text exceeds width
    if (measuredWidth > maxTextWidth) {
      fontSize = Math.floor(fontSize * (maxTextWidth / measuredWidth));
      offCtx.font = `900 ${fontSize}px sans-serif`;
      measuredWidth = offCtx.measureText(ASCII_CONFIG.text).width;
    }

    offCtx.fillStyle = '#FFFFFF';
    offCtx.textAlign = 'center';
    offCtx.textBaseline = 'middle';
    offCtx.fillText(ASCII_CONFIG.text, width / 2, height / 2);

    // Sample pixels across discrete cells
    const imgData = offCtx.getImageData(0, 0, width, height);
    const pixels = imgData.data;
    const newCells: GridCell[] = [];

    const cols = Math.floor(width / cellSize);
    const rows = Math.floor(height / cellSize);
    const offsetX = (width - cols * cellSize) / 2;
    const offsetY = (height - rows * cellSize) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = Math.floor(offsetX + c * cellSize);
        const y = Math.floor(offsetY + r * cellSize);

        // Sample cell center pixel
        const centerX = Math.min(Math.floor(x + cellSize / 2), width - 1);
        const centerY = Math.min(Math.floor(y + cellSize / 2), height - 1);
        const pixelIdx = (centerY * width + centerX) * 4;
        const alpha = pixels[pixelIdx + 3];

        if (alpha > 128) {
          const char =
            ASCII_CONFIG.fillChars[
              Math.floor(Math.random() * ASCII_CONFIG.fillChars.length)
            ];
          const baseOpacity =
            ASCII_CONFIG.opacity.min +
            Math.random() *
              (ASCII_CONFIG.opacity.max - ASCII_CONFIG.opacity.min);

          // Left-to-right reveal with jitter
          const normalizedX = x / width;
          const jitter = (Math.random() - 0.5) * 0.15;
          const revealDelay = Math.max(
            0,
            (normalizedX + jitter) * ASCII_CONFIG.timing.revealDurationMs
          );

          newCells.push({
            x,
            y,
            char,
            baseOpacity,
            revealDelay,
            revealed: false,
            footprintAlpha: 0,
            footprintTimestamp: 0,
            footprintChar: '·',
          });
        }
      }
    }

    stateRef.current.cells = newCells;
  }, []);

  // 3. Animation loop (capped at ~30 FPS for optimal performance <2ms)
  const renderFrame = React.useCallback((time: number) => {
    const s = stateRef.current;
    if (!s.inView) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Enforce 30fps cap
    const minFrameInterval = 1000 / ASCII_CONFIG.timing.fpsCap;
    if (time - s.lastFrameTime < minFrameInterval) {
      s.rafId = requestAnimationFrame(renderFrame);
      return;
    }
    s.lastFrameTime = time;

    if (!s.startTime) s.startTime = time;
    const elapsed = time - s.startTime;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, s.width, s.height);

    // Pre-set font for the whole pass (avoids expensive per-frame font parsing)
    ctx.font = `600 ${s.cellSize - 2}px var(--font-mono), 'JetBrains Mono', monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Idle flip trigger (~every 150ms)
    const shouldFlip =
      !s.reducedMotion &&
      time - s.lastFlipTime > ASCII_CONFIG.timing.idleFlipIntervalMs;
    if (shouldFlip) {
      s.lastFlipTime = time;
    }

    // Touch sweep trace position (if no pointer is active)
    let touchSweepX = -9999;
    if (!s.hasPointer && !s.reducedMotion) {
      const sweepProgress =
        (time % ASCII_CONFIG.timing.touchSweepIntervalMs) /
        ASCII_CONFIG.timing.touchSweepIntervalMs;
      touchSweepX = sweepProgress * s.width * 1.3 - s.width * 0.15;
    }

    const cursorRadius = ASCII_CONFIG.cursor.radiusPx;
    const cursorRadiusSq = cursorRadius * cursorRadius;
    const easeDuration = ASCII_CONFIG.timing.footprintEaseDurationMs;

    for (let i = 0; i < s.cells.length; i++) {
      const cell = s.cells[i];

      // A. Reveal wave calculation
      if (!cell.revealed) {
        if (s.reducedMotion || elapsed >= cell.revealDelay) {
          cell.revealed = true;
        } else {
          continue; // Not yet revealed
        }
      }

      // B. Idle random flip
      if (shouldFlip && Math.random() < ASCII_CONFIG.timing.idleFlipRatio) {
        cell.char = cell.char === 'x' ? '0' : 'x';
      }

      // C. Cursor footprint interaction
      const centerX = cell.x + s.cellSize / 2;
      const centerY = cell.y + s.cellSize / 2;

      let isUnderCursor = false;
      if (s.hasPointer) {
        const dx = centerX - s.cursorX;
        const dy = centerY - s.cursorY;
        const distSq = dx * dx + dy * dy;
        if (distSq < cursorRadiusSq) {
          isUnderCursor = true;
          cell.footprintAlpha = 1.0;
          cell.footprintTimestamp = time;
          if (cell.footprintChar === '·' && Math.random() < 0.25) {
            cell.footprintChar =
              ASCII_CONFIG.footprintChars[
                Math.floor(Math.random() * ASCII_CONFIG.footprintChars.length)
              ];
          }
        }
      } else if (touchSweepX > -1000) {
        // Touch automated wave
        const dist = Math.abs(centerX - touchSweepX);
        if (dist < 80) {
          isUnderCursor = true;
          cell.footprintAlpha = 1.0 - dist / 80;
          cell.footprintTimestamp = time;
          cell.footprintChar = '·';
        }
      }

      // Ease footprint back to 0 once cursor departs
      if (!isUnderCursor && cell.footprintAlpha > 0) {
        const timeSince = time - cell.footprintTimestamp;
        if (timeSince > easeDuration) {
          cell.footprintAlpha = 0;
          cell.footprintChar = '·';
        } else {
          cell.footprintAlpha = 1 - timeSince / easeDuration;
        }
      }

      // D. Draw cell
      const activeChar =
        cell.footprintAlpha > 0.2 ? cell.footprintChar : cell.char;
      const opacity =
        cell.baseOpacity +
        (ASCII_CONFIG.opacity.active - cell.baseOpacity) * cell.footprintAlpha;

      ctx.fillStyle = `rgba(${s.accentColor}, ${opacity.toFixed(3)})`;
      ctx.fillText(activeChar, centerX, centerY);
    }

    s.rafId = requestAnimationFrame(renderFrame);
  }, []);

  // 4. Mount & Event Listeners
  React.useEffect(() => {
    updateColors();

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    stateRef.current.reducedMotion = mediaQuery.matches;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      stateRef.current.reducedMotion = e.matches;
    };
    mediaQuery.addEventListener('change', handleMotionChange);

    // Theme mutation observer (listens for .dark on <html>)
    const observer = new MutationObserver(() => {
      updateColors();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    // Resize observer (debounced ~150ms)
    let resizeTimer: NodeJS.Timeout;
    const resizeObserver = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        buildGrid();
      }, 150);
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Intersection observer: pause loop when offscreen
    const io = new IntersectionObserver(
      ([entry]) => {
        stateRef.current.inView = entry.isIntersecting;
        if (entry.isIntersecting) {
          if (!stateRef.current.rafId) {
            stateRef.current.rafId = requestAnimationFrame(renderFrame);
          }
        } else {
          if (stateRef.current.rafId) {
            cancelAnimationFrame(stateRef.current.rafId);
            stateRef.current.rafId = null;
          }
        }
      },
      { threshold: 0.05 }
    );

    if (containerRef.current) {
      io.observe(containerRef.current);
    }

    // Visibility change: pause when tab hidden
    const handleVisibility = () => {
      if (document.hidden) {
        if (stateRef.current.rafId) {
          cancelAnimationFrame(stateRef.current.rafId);
          stateRef.current.rafId = null;
        }
      } else if (stateRef.current.inView) {
        stateRef.current.rafId = requestAnimationFrame(renderFrame);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const state = stateRef.current;
    buildGrid();

    return () => {
      mediaQuery.removeEventListener('change', handleMotionChange);
      observer.disconnect();
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
      }
    };
  }, [buildGrid, renderFrame, updateColors]);

  // 5. Pointer Tracking (attached to container, not canvas)
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    stateRef.current.hasPointer = true;
    stateRef.current.cursorX = e.clientX - rect.left;
    stateRef.current.cursorY = e.clientY - rect.top;
  };

  const handlePointerLeave = () => {
    stateRef.current.hasPointer = false;
    stateRef.current.cursorX = -9999;
    stateRef.current.cursorY = -9999;
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full h-[36vh] sm:h-[48vh] max-h-[520px] min-h-[260px] overflow-hidden select-none flex items-center justify-center cursor-default"
    >
      {/* Soft Ambient Radial Glow Behind Text */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(236,72,153,0.18)_0%,transparent_68%)] pointer-events-none" />

      {/* Screen Reader Accessible Label */}
      <h2 className="sr-only">meridian</h2>

      {/* Single Accelerated Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="relative z-10 pointer-events-none"
      />
    </div>
  );
}
