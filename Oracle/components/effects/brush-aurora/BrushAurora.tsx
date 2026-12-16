"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import styles from "./BrushAurora.module.css";

const STROKE_COLOR_TOKENS = [
  "--color-accent",
  "--color-accent-text",
  "--color-accent-soft",
  "--color-atmosphere",
];

const STROKE_POINT_COUNT = 26;
const STROKE_LIFE_MS = 7000;
const STROKE_GROWTH = 0.55;
const MAX_STROKES = 3;
const SPAWN_INTERVAL_MS = 2100;
const MAX_ALPHA = 0.45;
const MAX_WIDTH = 5;

interface Stroke {
  points: { x: number; y: number }[];
  bornAt: number;
  lifeMs: number;
  rgb: { r: number; g: number; b: number };
  width: number;
  alpha: number;
}

function resolveStrokeColors(canvas: HTMLElement) {
  const computed = getComputedStyle(canvas);
  return STROKE_COLOR_TOKENS.map((token) => {
    const value = computed.getPropertyValue(token).trim();
    const match = /^#([0-9a-f]{6})$/i.exec(value);
    if (!match) return null;
    const hex = match[1];
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
    };
  }).filter((rgb): rgb is NonNullable<typeof rgb> => rgb !== null);
}

interface PanelRect {
  width: number;
  height: number;
}

function spawnStroke(
  rect: PanelRect,
  colors: { r: number; g: number; b: number }[],
  now: number,
): Stroke | null {
  if (colors.length === 0) return null;

  const marginX = rect.width * 0.14;
  const marginY = rect.height * 0.14;
  const side = Math.floor(Math.random() * 4);
  let x: number;
  let y: number;
  let angle: number;

  if (side === 0) {
    x = marginX + Math.random() * (rect.width - marginX * 2);
    y = marginY;
    angle = Math.PI / 2 + (Math.random() - 0.5) * 1.2;
  } else if (side === 1) {
    x = rect.width - marginX;
    y = marginY + Math.random() * (rect.height - marginY * 2);
    angle = Math.PI + (Math.random() - 0.5) * 1.2;
  } else if (side === 2) {
    x = marginX + Math.random() * (rect.width - marginX * 2);
    y = rect.height - marginY;
    angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.2;
  } else {
    x = marginX;
    y = marginY + Math.random() * (rect.height - marginY * 2);
    angle = (Math.random() - 0.5) * 1.2;
  }

  const pathLength = Math.hypot(rect.width, rect.height) * (0.7 + Math.random() * 0.5);
  const segment = pathLength / STROKE_POINT_COUNT;
  const curveAmp = segment * (0.8 + Math.random() * 1.6);
  const curveFreq = 0.14 + Math.random() * 0.22;
  const phase = Math.random() * Math.PI * 2;

  const points: { x: number; y: number }[] = [];
  for (let i = 0; i < STROKE_POINT_COUNT; i++) {
    const sway = Math.sin(i * curveFreq * Math.PI * 2 + phase) * curveAmp;
    const nx = x + Math.cos(angle) * segment * i - Math.sin(angle) * sway;
    const ny = y + Math.sin(angle) * segment * i + Math.cos(angle) * sway;
    points.push({ x: nx, y: ny });
  }

  return {
    points,
    bornAt: now,
    lifeMs: STROKE_LIFE_MS * (0.8 + Math.random() * 0.5),
    rgb: colors[Math.floor(Math.random() * colors.length)],
    width: 1.4 + Math.random() * (MAX_WIDTH - 1.4),
    alpha: 0.16 + Math.random() * (MAX_ALPHA - 0.16),
  };
}

// Mid-life fractions so the panel has partially drawn strokes on first paint
// and on every resume instead of a seconds-long blank ramp-up.
function seedStrokes(
  rect: PanelRect,
  colors: { r: number; g: number; b: number }[],
  now: number,
): Stroke[] {
  const strokes = [
    spawnStroke(rect, colors, now),
    spawnStroke(rect, colors, now),
  ].filter((stroke): stroke is Stroke => stroke !== null);
  strokes.forEach((stroke, index) => {
    stroke.bornAt = now - stroke.lifeMs * (index === 0 ? 0.35 : 0.6);
  });
  return strokes;
}

function drawStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  width: number,
  height: number,
  now: number,
  timeScale = 1,
) {
  ctx.clearRect(0, 0, width, height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (const stroke of strokes) {
    const t = Math.min(1, ((now - stroke.bornAt) * timeScale) / stroke.lifeMs);
    if (t <= 0 || t >= 1) continue;

    const growth = Math.min(1, t / STROKE_GROWTH);
    const visible = Math.max(2, Math.ceil(STROKE_POINT_COUNT * growth));
    const envelope = Math.sin(Math.PI * t);

    ctx.globalAlpha = stroke.alpha * envelope;
    ctx.strokeStyle = `rgb(${stroke.rgb.r}, ${stroke.rgb.g}, ${stroke.rgb.b})`;
    ctx.lineWidth = stroke.width * (0.35 + 0.65 * envelope);

    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
    for (let i = 1; i < visible; i++) {
      ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

interface BrushAuroraProps {
  paused?: boolean;
}

export function BrushAurora({ paused = false }: BrushAuroraProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const colors = resolveStrokeColors(canvas);
    if (colors.length === 0) return;

    let strokes: Stroke[] = [];
    let rafId = 0;
    let nextSpawnAt = 0;
    let width = 0;
    let height = 0;

    const canRun = () =>
      !prefersReduced && !paused && document.visibilityState !== "hidden";

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      width = rect.width;
      height = rect.height;
    };

    const renderStatic = () => {
      syncSize();
      strokes = seedStrokes({ width, height }, colors, 0);
      drawStrokes(ctx, strokes, width, height, 0, 0.4);
    };

    const loop = (now: number) => {
      if (!canRun()) {
        rafId = 0;
        return;
      }

      strokes = strokes.filter(
        (stroke) => now - stroke.bornAt < stroke.lifeMs,
      );
      if (strokes.length < MAX_STROKES && now >= nextSpawnAt) {
        const stroke = spawnStroke({ width, height }, colors, now);
        if (stroke) strokes.push(stroke);
        nextSpawnAt = now + SPAWN_INTERVAL_MS * (0.7 + Math.random() * 0.6);
      }
      drawStrokes(ctx, strokes, width, height, now);

      rafId = requestAnimationFrame(loop);
    };

    const start = () => {
      if (!rafId && canRun()) {
        strokes = seedStrokes({ width, height }, colors, performance.now());
        nextSpawnAt = performance.now() + SPAWN_INTERVAL_MS;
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

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
      if (prefersReduced) renderStatic();
      else if (rafId) strokes = seedStrokes({ width, height }, colors, performance.now());
    });
    resizeObserver.observe(canvas);
    document.addEventListener("visibilitychange", handleVisibility);

    if (prefersReduced) {
      renderStatic();
    } else {
      syncSize();
      start();
    }

    return () => {
      stop();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [paused, prefersReduced]);

  return (
    <canvas ref={canvasRef} aria-hidden="true" className={styles.canvas} />
  );
}
