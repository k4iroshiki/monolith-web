"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { UI_COLOR_FALLBACKS } from "@/lib/design/tokens";
import styles from "./Manifesto.module.css";

interface AsciiFieldProps {
  mode: 0 | 1 | 2;
}

interface Cell {
  char: string;
  alpha: number;
  accent: boolean;
}

type Field = Map<number, Cell>;

interface PointerState {
  x: number;
  y: number;
  active: boolean;
}

const COLS = 56;
const ROWS = 26;
const FRAME_INTERVAL_MS = 88; // ~11.3 fps
const CROSSFADE_MS = 500;

const TECH_NOISE = [".", ":", "+", "-", "#", "="] as const;
const WAVE_RAMP = ["·", ":", "~", "≈", "*", "o", "O", "@"] as const;
const STAR_TWINKLE = [".", "·", "x", "X"] as const;

const CUBE_VERTICES: ReadonlyArray<readonly [number, number, number]> = [
  [-1, -1, -1],
  [1, -1, -1],
  [1, 1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
  [1, -1, 1],
  [1, 1, 1],
  [-1, 1, 1],
];

const CUBE_EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 4],
  [0, 4],
  [1, 5],
  [2, 6],
  [3, 7],
];

const STAR_NODES: ReadonlyArray<{ c: number; r: number; phase: number }> = [
  { c: 0.16, r: 0.24, phase: 0.0 },
  { c: 0.34, r: 0.14, phase: 1.3 },
  { c: 0.62, r: 0.3, phase: 2.6 },
  { c: 0.86, r: 0.18, phase: 3.9 },
  { c: 0.24, r: 0.52, phase: 5.2 },
  { c: 0.5, r: 0.66, phase: 6.5 },
  { c: 0.74, r: 0.54, phase: 7.8 },
  { c: 0.4, r: 0.84, phase: 9.1 },
  { c: 0.66, r: 0.88, phase: 10.4 },
];

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function cellIndex(col: number, row: number): number {
  return row * COLS + col;
}

function put(
  cells: Field,
  col: number,
  row: number,
  cell: Cell,
): void {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
  cells.set(cellIndex(col, row), cell);
}

// Mode 0 — "solusi": karakter acak mengunci diri menjadi kubus wireframe
// isometrik yang berotasi pelan pada sumbu Y.
function buildCubeField(tick: number, lock: number): Field {
  const cells: Field = new Map();

  const scatterDensity = 0.06 * (1.6 - lock);
  for (let i = 0; i < COLS * ROWS; i++) {
    if (hash(i + Math.floor(tick / 3)) < scatterDensity) {
      const char =
        TECH_NOISE[Math.floor(hash(i * 3.3) * TECH_NOISE.length)];
      put(cells, i % COLS, Math.floor(i / COLS), {
        char,
        alpha: 0.04 + hash(i * 7.7) * 0.1,
        accent: false,
      });
    }
  }

  const theta = tick * 0.022;
  const phi = 0.42;
  const centerX = COLS / 2;
  const centerY = ROWS / 2;
  const scaleX = COLS * 0.3;
  const scaleY = ROWS * 0.34;

  const projected = CUBE_VERTICES.map((v) => {
    const rotatedX = v[0] * Math.cos(theta) + v[2] * Math.sin(theta);
    const rotatedZ = -v[0] * Math.sin(theta) + v[2] * Math.cos(theta);
    const rotatedY = v[1] * Math.cos(phi) - rotatedZ * Math.sin(phi);
    const depth = v[1] * Math.sin(phi) + rotatedZ * Math.cos(phi);
    return {
      x: centerX + rotatedX * scaleX,
      y: centerY + rotatedY * scaleY,
      depth,
    };
  });

  for (const [a, b] of CUBE_EDGES) {
    const p = projected[a];
    const q = projected[b];

    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const lockedChar =
      absDy > absDx * 2 ? "|" : absDx > absDy * 2 ? "-" : dy / dx < 0 ? "/" : "\\";

    const depthNorm = clamp((p.depth + q.depth) / 2 / 1.8 + 0.5, 0, 1);
    const alpha = 0.16 + 0.36 * (1 - depthNorm);
    const settle = 0.35 + 0.65 * lock;

    const steps = Math.ceil(Math.max(absDx, absDy)) * 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const col = Math.round(p.x + dx * t);
      const row = Math.round(p.y + dy * t);
      const char =
        lock >= 1
          ? lockedChar
          : TECH_NOISE[Math.floor(hash(a * 31 + b * 17 + s + tick) * TECH_NOISE.length)];
      put(cells, col, row, { char, alpha: alpha * settle, accent: true });
    }
  }

  projected.forEach((p) => {
    const col = Math.round(p.x);
    const row = Math.round(p.y);
    const char = lock >= 1 ? "+" : TECH_NOISE[Math.floor(hash(col * 13 + row * 7 + tick) * TECH_NOISE.length)];
    put(cells, col, row, { char, alpha: 0.5 * (0.4 + 0.6 * lock), accent: true });
  });

  return cells;
}

// Mode 1 — "memahami lebih dalam": kontur topografis yang mengalir; kursor
// menekan permukaan dan menebalkan karakter di sekitar titik tekanan.
function buildWaveField(tick: number, pointer: PointerState): Field {
  const cells: Field = new Map();
  const t = tick * 0.09;
  const pointerCol = pointer.x * COLS;
  const pointerRow = pointer.y * ROWS;

  const bandStep = 0.34;

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const nx = col / COLS;
      const ny = row / ROWS;

      let height =
        Math.sin(nx * 6 + t) * 0.5 +
        Math.sin(ny * 5 - t * 0.8) * 0.35 +
        Math.sin((nx + ny) * 4 + t * 0.6) * 0.3;

      let pointerBoost = 0;
      if (pointer.active) {
        const dist2 = ((col - pointerCol) / 9) ** 2 + ((row - pointerRow) / 4.5) ** 2;
        const press = Math.exp(-dist2);
        height -= 0.95 * press;
        pointerBoost = press * 0.45;
      }

      const band = height / bandStep;
      const frac = band - Math.floor(band);
      const index = cellIndex(col, row);

      if (frac >= 0 && frac < 0.18) {
        const density = clamp(
          Math.abs(height) / 1.15 + pointerBoost,
          0,
          1,
        );
        const rampIdx = Math.round(density * (WAVE_RAMP.length - 1));
        cells.set(index, {
          char: WAVE_RAMP[rampIdx],
          alpha: 0.12 + 0.32 * density,
          accent: rampIdx >= 5,
        });
      } else if (hash(index + Math.floor(tick / 4)) < 0.16) {
        cells.set(index, {
          char: "·",
          alpha: 0.03,
          accent: false,
        });
      }
    }
  }

  return cells;
}

// Mode 2 — "pemahaman": titik-titik cahaya yang berdenyut dan menarik garis
// penghubung saat saling berdekatan.
function buildStarField(tick: number): Field {
  const cells: Field = new Map();

  const nodes = STAR_NODES.map((node) => ({
    col: node.c * COLS + Math.sin(tick * 0.013 + node.phase) * 2.2,
    row: node.r * ROWS + Math.cos(tick * 0.011 + node.phase * 1.7) * 1.2,
    pulse: 0.5 + 0.5 * Math.sin(tick * 0.07 + node.phase * 2),
    phase: node.phase,
  }));

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i];
      const b = nodes[j];
      const dist = Math.hypot(a.col - b.col, a.row - b.row);
      if (dist > 17) continue;

      const pairPulse =
        0.5 + 0.5 * Math.sin(tick * 0.06 + a.phase * 2.1 + b.phase * 3.7);
      const alpha = 0.05 + 0.16 * pairPulse;

      const steps = Math.ceil(dist) * 2;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        put(cells, Math.round(a.col + (b.col - a.col) * t), Math.round(a.row + (b.row - a.row) * t), {
          char: "+",
          alpha,
          accent: true,
        });
      }
    }
  }

  for (const node of nodes) {
    const char = node.pulse > 0.72 ? "✦" : node.pulse > 0.45 ? "*" : "o";
    put(cells, Math.round(node.col), Math.round(node.row), {
      char,
      alpha: 0.3 + 0.5 * node.pulse,
      accent: true,
    });
    if (node.pulse > 0.72) {
      put(cells, Math.round(node.col) + 1, Math.round(node.row), {
        char: "+",
        alpha: 0.3 * node.pulse,
        accent: true,
      });
    }
  }

  const slowTick = Math.floor(tick / 2);
  for (let i = 0; i < COLS * ROWS; i++) {
    if (hash(i + slowTick) < 0.012) {
      const char = STAR_TWINKLE[Math.floor(hash(i * 5.1) * STAR_TWINKLE.length)];
      put(cells, i % COLS, Math.floor(i / COLS), {
        char,
        alpha: 0.05 + hash(i * 9.3) * 0.12,
        accent: false,
      });
    }
  }

  return cells;
}

function buildField(
  mode: 0 | 1 | 2,
  tick: number,
  pointer: PointerState,
  cubeLock: number,
): Field {
  if (mode === 0) return buildCubeField(tick, cubeLock);
  if (mode === 1) return buildWaveField(tick, pointer);
  return buildStarField(tick);
}

export function AsciiField({ mode }: AsciiFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<PointerState>({ x: 0.5, y: 0.5, active: false });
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
    const accentColor =
      computed.getPropertyValue("--color-accent-soft").trim() ||
      UI_COLOR_FALLBACKS.accentSoft;
    const mutedColor =
      computed.getPropertyValue("--color-text-muted").trim() ||
      UI_COLOR_FALLBACKS.textMuted;

    const drawField = (
      field: Field,
      width: number,
      height: number,
      weight: number,
    ) => {
      const cellW = width / COLS;
      const cellH = height / ROWS;

      for (const [index, cell] of field) {
        const alpha = cell.alpha * weight;
        if (alpha <= 0.01) continue;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = cell.accent ? accentColor : mutedColor;
        ctx.fillText(
          cell.char,
          ((index % COLS) + 0.5) * cellW,
          (Math.floor(index / COLS) + 0.5) * cellH,
        );
      }
    };

    const drawFrame = (width: number, height: number) => {
      ctx.clearRect(0, 0, width, height);
      const cellW = width / COLS;
      const cellH = height / ROWS;
      const fontPx = clamp(Math.min(cellW * 1.7, cellH * 1.8, 14), 8, 14);
      ctx.font = `400 ${fontPx}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const { prevMode, targetMode, startedAt } = transitionRef.current;
      const elapsed = performance.now() - startedAt;
      const blend =
        prevMode === targetMode || prefersReduced
          ? 1
          : clamp(elapsed / CROSSFADE_MS, 0, 1);

      const pointer = prefersReduced
        ? { ...pointerRef.current, active: false }
        : pointerRef.current;

      const nextField = buildField(targetMode, tick, pointer, blend);
      const prevField = buildField(prevMode, tick, pointer, 1);

      drawField(prevField, width, height, 1 - blend);
      drawField(nextField, width, height, blend);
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

    const handlePointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointerRef.current = {
        x: clamp((event.clientX - rect.left) / rect.width, 0, 1),
        y: clamp((event.clientY - rect.top) / rect.height, 0, 1),
        active: true,
      };
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) {
        pointerRef.current = { ...pointerRef.current, active: false };
      }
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
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerout", handlePointerOut);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stopLoop();
      observer.disconnect();
      window.removeEventListener("resize", resizeAndDraw);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerout", handlePointerOut);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [prefersReduced]);

  return (
    <div className={styles.asciiBackdrop} aria-hidden="true">
      <canvas ref={canvasRef} className={`${styles.asciiCanvas} font-mono`} />
    </div>
  );
}
