"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./ClosingCta.module.css";

export function ClosingCta() {
  const { t } = useOracleTranslation();
  const c = t.aboutPage.closing;

  return (
    <section id="closing-cta" className={styles.section} aria-labelledby="closing-heading">
      <div className={styles.rail}>
        <div className={styles.inner}>
          <div className={styles.copy}>
            <span className={`${styles.eyebrow} font-mono`}>{c.label}</span>
            <h2 id="closing-heading" className={`${styles.heading} font-display`}>
              {c.heading}
            </h2>
          </div>

          <div className={styles.actions}>
            <Link href="/articles" className={styles.ctaPrimary}>
              <span>{c.readArticles}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/series" className={styles.ctaSecondary}>
              <span>{c.viewSeries}</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <a
              href={t.aboutPage.author.aetherHref}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.ctaSecondary}
            >
              <span>{c.visitAether}</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
