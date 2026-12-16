"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { UI_COLOR_FALLBACKS } from "@/lib/design/tokens";
import { SIGIL_GRID } from "./sigil-grid";
import styles from "./HeroSigil.module.css";

const FRAME_INTERVAL_MS = 88;
const ENTRANCE_MS = 900;
const CELL_RISE_MS = 160;

const CHAR_BY_LEVEL = ["", "·", ":", "+", "*", "*", "#", "#"];

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function HeroSigil() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { cols, rows, cells } = SIGIL_GRID;

    let isVisible = false;
    let startedAt = 0;
    let rafId = 0;
    let lastFrameAt = 0;
    let tick = 0;

    const computed = getComputedStyle(canvas);
    const fontFamily = computed.fontFamily || "monospace";
    const accentColor =
      computed.getPropertyValue("--color-accent-soft").trim() ||
      UI_COLOR_FALLBACKS.accentSoft;
    const mutedColor =
      computed.getPropertyValue("--color-text-muted").trim() ||
      UI_COLOR_FALLBACKS.textMuted;

    const cellDelay = (col: number, row: number) =>
      hash(col * 31 + row * 17) * (ENTRANCE_MS - CELL_RISE_MS);

    const drawFrame = (width: number, height: number) => {
      ctx.clearRect(0, 0, width, height);
      const cellW = width / cols;
      const cellH = height / rows;
      const fontPx = clamp01(Math.min(cellW, cellH) / 9) * 6 + 9;
      ctx.font = `400 ${fontPx.toFixed(2)}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const elapsed = prefersReduced
        ? Number.POSITIVE_INFINITY
        : performance.now() - startedAt;

      for (let r = 0; r < rows; r++) {
        const rowCells = cells[r];
        for (let c = 0; c < cols; c++) {
          const level = rowCells.charCodeAt(c) - 48;
          if (level <= 0) continue;
          const rise = clamp01((elapsed - cellDelay(c, r)) / CELL_RISE_MS);
          if (rise <= 0) continue;
          const twinkle =
            prefersReduced
              ? 1
              : 0.62 + 0.38 * Math.sin(tick * 0.09 + hash(c * 13 + r * 7) * Math.PI * 2);
          ctx.globalAlpha = (level >= 4 ? 0.62 : 0.36) * twinkle * rise;
          ctx.fillStyle = level >= 4 ? accentColor : mutedColor;
          ctx.fillText(
            CHAR_BY_LEVEL[level],
            (c + 0.5) * cellW,
            (r + 0.5) * cellH,
          );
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
      if (rafId || !isVisible || document.visibilityState === "hidden") return;
      lastFrameAt = performance.now();
      rafId = requestAnimationFrame(loop);
    };

    resizeAndDraw();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible) {
          if (!startedAt) startedAt = performance.now();
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(canvas);

    const handleVisibility = () => {
      if (document.visibilityState === "visible" && isVisible) {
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
    <div className={styles.panel} aria-hidden="true">
      <canvas
        ref={canvasRef}
        className={`${styles.canvas} font-mono`}
        style={{ aspectRatio: `${SIGIL_GRID.cols} / ${SIGIL_GRID.rows}` }}
      />
    </div>
  );
}
