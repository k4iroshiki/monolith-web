'use client';

import { useEffect, useState } from 'react';
import ColorBends from './BackgroundEffect';
import styles from './AtlasBackground.module.css';

const ATLAS_COLOR_TOKENS = [
  '--color-accent-hover',
  '--color-accent',
  '--color-accent-text',
  '--color-accent-soft',
] as const;

export function AtlasBackground() {
  const [colors, setColors] = useState<string[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const computed = getComputedStyle(document.documentElement);
    const resolved = ATLAS_COLOR_TOKENS.map((token) => computed.getPropertyValue(token).trim()).filter(Boolean);
    setColors(resolved);

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  if (colors.length === 0) {
    return <div aria-hidden="true" className={styles.backdrop} />;
  }

  return (
    <div aria-hidden="true" className={styles.backdrop}>
      <ColorBends
        className={styles.canvas}
        colors={colors}
        rotation={45}
        speed={reducedMotion ? 0 : 0.16}
        autoRotate={reducedMotion ? 0 : 0.08}
        scale={1.05}
        frequency={1}
        warpStrength={1}
        mouseInfluence={reducedMotion ? 0 : 0.4}
        parallax={reducedMotion ? 0 : 0.3}
        noise={0.08}
        intensity={1.15}
        bandWidth={6}
        transparent
      />
    </div>
  );
}
