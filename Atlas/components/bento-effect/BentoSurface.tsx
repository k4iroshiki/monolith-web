'use client';

import {
  useEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import styles from './BentoSurface.module.css';

type SurfaceTag = 'div' | 'aside' | 'header' | 'section' | 'main' | 'form' | 'article';

export interface BentoSurfaceProps extends HTMLAttributes<HTMLElement> {
  as?: SurfaceTag;
  variant?: 'panel' | 'card';
  spotlight?: boolean;
  borderGlow?: boolean;
  clickWave?: boolean;
  spotlightSize?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export function BentoSurface({
  as = 'div',
  variant = 'card',
  spotlight = true,
  borderGlow = true,
  clickWave = true,
  spotlightSize = 320,
  className = '',
  style,
  children,
  ...rest
}: BentoSurfaceProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!spotlight && !borderGlow && !clickWave) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let raf = 0;
    let waveStart = -1;
    let waveDuration = 850;
    let waveReach = 600;
    let waveX = 0;
    let waveY = 0;
    let px = -999;
    let py = -999;
    let targetHot = 0;
    let hot = 0;
    let targetNear = 0;
    let near = 0;
    let last = 0;

    const step = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const k = 1 - Math.exp(-10 * dt);
      hot += (targetHot - hot) * k;
      near += (targetNear - near) * k;

      let busy = Math.abs(targetHot - hot) > 0.004 || Math.abs(targetNear - near) > 0.004;

      if (hot < 0.004) hot = 0;
      if (near < 0.004) near = 0;

      el.style.setProperty('--bs-hot', hot.toFixed(3));
      el.style.setProperty('--bs-near', near.toFixed(3));
      if (px > -900) {
        el.style.setProperty('--bs-x', `${px.toFixed(1)}px`);
        el.style.setProperty('--bs-y', `${py.toFixed(1)}px`);
      }

      if (waveStart >= 0) {
        const progress = (now - waveStart) / waveDuration;
        if (progress >= 1) {
          waveStart = -1;
          el.style.setProperty('--bs-wa', '0');
          el.style.setProperty('--bs-wr', '0px');
        } else {
          const eased = 1 - Math.pow(1 - progress, 3);
          const alpha = Math.pow(1 - progress, 1.4);
          el.style.setProperty('--bs-wx', `${waveX.toFixed(1)}px`);
          el.style.setProperty('--bs-wy', `${waveY.toFixed(1)}px`);
          el.style.setProperty('--bs-wr', `${(waveReach * eased).toFixed(1)}px`);
          el.style.setProperty('--bs-wa', alpha.toFixed(3));
          busy = true;
        }
      }

      if (busy) {
        raf = requestAnimationFrame(step);
      }
    };

    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      const margin = 110;
      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;
      const isNear =
        event.clientX >= rect.left - margin &&
        event.clientX <= rect.right + margin &&
        event.clientY >= rect.top - margin &&
        event.clientY <= rect.bottom + margin;

      if (isNear) {
        px = event.clientX - rect.left;
        py = event.clientY - rect.top;
        targetHot = inside ? 1 : 0;
        targetNear = 1;
        wake();
      } else if (targetHot !== 0 || targetNear !== 0) {
        targetHot = 0;
        targetNear = 0;
        wake();
      }
    };

    const onPointerLeave = () => {
      targetHot = 0;
      targetNear = 0;
      wake();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!clickWave || event.button !== 0) return;
      const rect = el.getBoundingClientRect();
      waveX = event.clientX - rect.left;
      waveY = event.clientY - rect.top;
      waveReach =
        Math.max(
          Math.hypot(waveX, waveY),
          Math.hypot(rect.width - waveX, waveY),
          Math.hypot(waveX, rect.height - waveY),
          Math.hypot(rect.width - waveX, rect.height - waveY)
        ) + 120;
      waveDuration = 850;
      waveStart = performance.now();
      wake();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    el.addEventListener('pointerdown', onPointerDown, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      el.removeEventListener('pointerdown', onPointerDown);
    };
  }, [spotlight, borderGlow, clickWave]);

  const size = Math.max(80, spotlightSize);
  const mergedStyle = {
    '--bs-spot-size': `${size}px`,
    '--bs-border-size': `${Math.round(size * 0.75)}px`,
    ...style,
  } as CSSProperties;

  const Tag = as;
  const classes = `${styles.surface} ${variant === 'panel' ? styles.panel : styles.card} ${className}`.trim();

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={classes}
      style={mergedStyle}
      {...rest}
    >
      {spotlight && <span className={styles.light} aria-hidden="true" />}
      {children}
      <span className={styles.rim} aria-hidden="true" />
      {borderGlow && <span className={styles.border} aria-hidden="true" />}
    </Tag>
  );
}
