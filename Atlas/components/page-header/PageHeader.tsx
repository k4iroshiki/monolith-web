'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { DrawBorder } from '@/components/motion/DrawBorder';
import { BentoSurface } from '@/components/bento-effect/BentoSurface';
import { SplitText } from '@/components/motion/SplitText';
import { Reveal } from '@/components/motion/Reveal';
import { useDashboardMotion } from '@/components/motion/DashboardMotionProvider';
import { MOTION } from '@/components/motion/tokens';
import styles from './PageHeader.module.css';

export interface Crumb {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumb?: Crumb[];
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, breadcrumb, actions }: PageHeaderProps) {
  const { isInitialLoad } = useDashboardMotion();

  return (
    <BentoSurface as="header" variant="card" spotlightSize={420} className={styles.header}>
      <DrawBorder
        duration={isInitialLoad ? 0.35 : MOTION.duration.base}
        delay={isInitialLoad ? 0.18 : 0}
        radius={2}
      />
      {breadcrumb && breadcrumb.length > 0 && (
        <nav className={styles.crumbs} aria-label="Breadcrumb">
          <ol role="list">
            {breadcrumb.map((crumb, i) => {
              const isLast = i === breadcrumb.length - 1;
              return (
                <li key={`${crumb.label}-${i}`} className={styles.crumbItem}>
                  {crumb.href && !isLast ? (
                    <Link href={crumb.href} className={styles.crumbLink}>{crumb.label}</Link>
                  ) : (
                    <span className={styles.crumbText} aria-current={isLast ? 'page' : undefined}>
                      {crumb.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
      <div className={styles.row}>
        <div className={styles.heading}>
          <SplitText
            text={title}
            as="h1"
            className={styles.title}
            delay={isInitialLoad ? 0.2 : 0}
            disabled={!isInitialLoad}
          />
          {subtitle && (
            <Reveal
              delay={isInitialLoad ? 0.32 : 0.04}
              duration={MOTION.duration.base}
              y={4}
            >
              <p className={styles.subtitle}>{subtitle}</p>
            </Reveal>
          )}
        </div>
        {actions && (
          <Reveal
            delay={isInitialLoad ? 0.28 : 0.04}
            duration={MOTION.duration.base}
            y={4}
          >
            <div className={styles.actions}>{actions}</div>
          </Reveal>
        )}
      </div>
    </BentoSurface>
  );
}
