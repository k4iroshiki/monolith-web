import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import styles from './Hero.module.css';

interface HeroProps {
  latestSlug?: string;
}

export function Hero({ latestSlug = '/articles/latest' }: HeroProps) {
  return (
    <section className={styles.hero}>
      <div className={styles.bgGrid} aria-hidden="true" />
      <div className={styles.bgGlow} aria-hidden="true" />

      <div className={styles.content}>
        <h1 className={`${styles.headline} font-zzz`}>
          <span className={styles.headlineLine} style={{ animationDelay: '0ms' }}>
            Notes from
          </span>
          <span className={styles.headlineLine} style={{ animationDelay: '80ms' }}>
            the <span className={styles.headlineAccent}>build.</span>
          </span>
        </h1>

        <p className={`${styles.subtitle} font-body`} style={{ animationDelay: '180ms' }}>
          Real progress, logged as it happens — engineering notes, design decisions,
          and the occasional dead end, written down while it&apos;s still fresh.
        </p>

        <div className={styles.ctaRow} style={{ animationDelay: '260ms' }}>
          <Link href={latestSlug} className={styles.ctaPrimary}>
            <span>Read the latest entry</span>
            <ArrowRight size={18} className={styles.ctaIcon} />
          </Link>
          <Link href="/articles" className={styles.ctaSecondary}>
            <span>Browse all entries</span>
            <ArrowUpRight size={16} className={styles.ctaIcon} />
          </Link>
        </div>
      </div>
    </section>
  );
}