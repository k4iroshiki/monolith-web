'use client';

import { useEffect, useState } from 'react';

interface CountUpProps {
  value: number | null;
  duration?: number;
  decimals?: number;
  fallback?: string;
  className?: string;
}

export function CountUp({
  value,
  duration = 900,
  decimals = 0,
  fallback = '—',
  className,
}: CountUpProps) {
  const [display, setDisplay] = useState<number>(value === null ? 0 : 0);

  useEffect(() => {
    if (value === null || !Number.isFinite(value)) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || duration <= 0 || value === 0) {
      setDisplay(value);
      return;
    }

    let raf = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  if (value === null || !Number.isFinite(value)) {
    return <span className={className}>{fallback}</span>;
  }

  const formatted = decimals > 0 ? display.toFixed(decimals) : Math.round(display).toLocaleString('en-US');
  return <span className={className}>{formatted}</span>;
}
