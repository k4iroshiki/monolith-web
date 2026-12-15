"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import styles from "./Manifesto.module.css";

interface AsciiFieldProps {
  mode: 0 | 1 | 2;
}

const CHARS = ["·", "+", "/", "-"] as const;
const COLS = 44;
const ROWS = 22;
const FRAME_INTERVAL_MS = 88; // ~11.3 fps
const CROSSFADE_MS = 500;

function sampleCell(col: number, row: number, tick: number, mode: 0 | 1 | 2) {
  const seed = (col * 37 + row * 19) % 101;

  if (mode === 0) {
    // P1: sparse dots blinking slowly, low density
    const phase = Math.sin(tick * 0.065 + seed * 0.42);
    const isVisibleDot = seed % 4 === 0 || phase > 0.78;
    return {
      char: seed % 19 === 0 ? "-" : "·",
      alpha: isVisibleDot ? 0.1 + Math.max(0, phase) * 0.22 : 0.025,
    };
  }

  if (mode === 1) {
    // P2: flowing diagonal branches (/ and +) converging, medium density
    const center = ROWS * 0.5;
    const flow = Math.sin(col * 0.28 - tick * 0.16);
    const upperBranch = center - Math.abs(flow) * 5.5;
    const lowerBranch = center + Math.abs(flow) * 5.5;
    const distUpper = Math.abs(row - upperBranch);
    const distLower = Math.abs(row - lowerBranch);
    const onBranch = distUpper <= 1.2 || distLower <= 1.2;
    const atNode = Math.abs(flow) < 0.2 && Math.abs(row - center) <= 1.4;
    return {
      char: atNode ? "+" : onBranch ? "/" : seed % 7 === 0 ? "-" : "·",
      alpha: atNode ? 0.42 : onBranch ? 0.3 : 0.055,
    };
  }

  // P3: column-by-column sweep organizing scatter into structured + grid, high density
  const sweepCol = (tick * 0.75) % (COLS + 8);
  const organized = col <= sweepCol;
  const onGrid = col % 2 === 0 && row % 2 === 0;
  if (organized) {
    return {
      char: onGrid ? "+" : row % 2 === 0 ? "-" : "·",
      alpha: onGrid ? 0.36 : 0.1,
    };
  }
  const scatterIdx = (seed + Math.floor(tick * 0.4)) % CHARS.length;
  return {
    char: CHARS[scatterIdx],
    alpha: 0.16 + ((seed % 5) * 0.03),
  };
}

export function AsciiField({ mode }: AsciiFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const transitionRef = useRef<{
    prevMode: 0 | 1 | 2;
    targetMode: 0 | 1 | 2;
    startedAt: number;
  }>({ prevMode: mode, targetMode: mode, startedAt: 0 });
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const curr = transitionRef.current;
    if (curr.targetMode !== mode) {
      transitionRef.current = {
        prevMode: curr.targetMode,
        targetMode: mode,
        startedAt: performance.now(),
      };
    }
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let tick = 0;
    let isVisible = false;
    let rafId = 0;
    let lastFrameAt = 0;

    const computed = getComputedStyle(canvas);
    const fontFamily = computed.fontFamily || "monospace";
    const accentColor = computed.getPropertyValue("--color-accent-soft").trim() || "#73B8FC";
    const mutedColor = computed.getPropertyValue("--color-text-muted").trim() || "#888888";

    const drawFrame = (width: number, height: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = `400 13px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const cellW = width / COLS;
      const cellH = height / ROWS;

      const { prevMode, targetMode, startedAt } = transitionRef.current;
      const elapsed = performance.now() - startedAt;
      const blend =
        prevMode === targetMode || prefersReduced
          ? 1
          : Math.min(1, Math.max(0, elapsed / CROSSFADE_MS));

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const next = sampleCell(c, r, tick, targetMode);
          if (blend >= 1) {
            ctx.globalAlpha = next.alpha;
            ctx.fillStyle = next.char === "·" || next.char === "-" ? mutedColor : accentColor;
            ctx.fillText(next.char, (c + 0.5) * cellW, (r + 0.5) * cellH);
          } else {
            const prev = sampleCell(c, r, tick, prevMode);
            if (prev.alpha * (1 - blend) > 0.01) {
              ctx.globalAlpha = prev.alpha * (1 - blend);
              ctx.fillStyle = prev.char === "·" || prev.char === "-" ? mutedColor : accentColor;
              ctx.fillText(prev.char, (c + 0.5) * cellW, (r + 0.5) * cellH);
            }
            if (next.alpha * blend > 0.01) {
              ctx.globalAlpha = next.alpha * blend;
              ctx.fillStyle = next.char === "·" || next.char === "-" ? mutedColor : accentColor;
              ctx.fillText(next.char, (c + 0.5) * cellW, (r + 0.5) * cellH);
            }
          }
        }
      }
      ctx.globalAlpha = 1;
    };

    const resizeAndDraw = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      drawFrame(rect.width, rect.height);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const loop = (now: number) => {
      if (!isVisible || document.visibilityState === "hidden" || prefersReduced) {
        rafId = 0;
        return;
      }
      if (now - lastFrameAt >= FRAME_INTERVAL_MS) {
        lastFrameAt = now;
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          tick += 1;
          drawFrame(rect.width, rect.height);
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (prefersReduced || rafId || !isVisible || document.visibilityState === "hidden") return;
      lastFrameAt = performance.now();
      rafId = requestAnimationFrame(loop);
    };

    resizeAndDraw();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02 },
    );
    observer.observe(canvas);

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && isVisible) {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) drawFrame(rect.width, rect.height);
        startLoop();
      } else {
        stopLoop();
      }
    };

    window.addEventListener("resize", resizeAndDraw, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stopLoop();
      observer.disconnect();
      window.removeEventListener("resize", resizeAndDraw);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [prefersReduced]);

  return (
    <div className={styles.asciiBackdrop} aria-hidden="true">
      <canvas ref={canvasRef} className={`${styles.asciiCanvas} font-mono`} />
    </div>
  );
}
