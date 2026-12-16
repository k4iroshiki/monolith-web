"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import styles from "./ContributorGrid.module.css";

const DEFAULT_COLOR_TOKENS = [
  "--color-bg-surface",
  "--color-bg-elevated",
  "--color-accent-hover",
  "--color-accent",
  "--color-accent-soft",
];

// Chance that a cell picked for a change this tick lands on a lit level
// instead of going dark again.
const RELIGHT_CHANCE = 0.35;

export interface ContributorGridProps {
  cellSize?: number;
  gap?: number;
  litRatio?: number;
  flickerRatio?: number;
  intervalMs?: number;
  colorTokens?: string[];
  active?: boolean;
  paused?: boolean;
  className?: string;
}

export function ContributorGrid({
  cellSize = 10,
  gap = 4,
  litRatio = 0.25,
  flickerRatio = 0.08,
  intervalMs = 110,
  colorTokens = DEFAULT_COLOR_TOKENS,
  active = true,
  paused = false,
  className = "",
}: ContributorGridProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const computed = getComputedStyle(canvas);
    const levels = colorTokens
      .map((token) => computed.getPropertyValue(token).trim())
      .filter(Boolean);
    if (levels.length === 0) return;

    const step = cellSize + gap;
    let cols = 0;
    let rows = 0;
    let cells = new Uint8Array(0);
    let rafId = 0;
    let lastFrameAt = 0;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      ctx.clearRect(0, 0, rect.width, rect.height);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const level = cells[r * cols + c] ?? 0;
          ctx.globalAlpha = level === 0 ? 0.1 : 0.12 + level * 0.1;
          ctx.fillStyle = levels[level] ?? levels[0];
          ctx.fillRect(c * step, r * step, cellSize, cellSize);
        }
      }
      ctx.globalAlpha = 1;
    };

    const initSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(rect.width / step);
      rows = Math.ceil(rect.height / step);
      cells = new Uint8Array(cols * rows);
      for (let i = 0; i < cells.length; i++) {
        cells[i] =
          Math.random() < litRatio
            ? Math.floor(Math.random() * levels.length)
            : 0;
      }
      draw();
    };

    const canRun = () =>
      !prefersReduced &&
      !paused &&
      document.visibilityState !== "hidden";

    const loop = (now: number) => {
      if (!canRun()) {
        rafId = 0;
        return;
      }
      if (now - lastFrameAt >= intervalMs) {
        lastFrameAt = now;
        for (let i = 0; i < cells.length; i++) {
          if (Math.random() < flickerRatio) {
            cells[i] =
              Math.random() < RELIGHT_CHANCE
                ? Math.floor(Math.random() * levels.length)
                : 0;
          }
        }
        draw();
      }
      rafId = requestAnimationFrame(loop);
    };

    const start = () => {
      if (!rafId && canRun()) {
        lastFrameAt = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };

    const stop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        stop();
      } else {
        start();
      }
    };

    const resizeObserver = new ResizeObserver(initSize);
    resizeObserver.observe(canvas);
    document.addEventListener("visibilitychange", handleVisibility);
    initSize();
    start();

    return () => {
      stop();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [
    active,
    paused,
    prefersReduced,
    cellSize,
    gap,
    litRatio,
    flickerRatio,
    intervalMs,
    colorTokens,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`${styles.canvas} ${active ? styles.canvasActive : ""} ${className}`}
    />
  );
}
