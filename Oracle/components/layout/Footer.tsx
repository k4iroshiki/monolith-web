"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Github, Linkedin, Twitter } from "lucide-react";
import { GridLine } from "./grid/GridLine";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Footer.module.css";

const SOCIAL_ITEMS = [
  { label: "GitHub", icon: Github, href: "https://github.com/yourhandle" },
  { label: "LinkedIn", icon: Linkedin, href: "https://linkedin.com/in/yourhandle" },
  { label: "Twitter / X", icon: Twitter, href: "https://twitter.com/yourhandle" },
];

export function BlogFooter() {
  const { t } = useOracleTranslation();
  const f = t.footer;
  const year = new Date().getFullYear();

  const navLinks = [
    { label: t.nav.home, href: "/" },
    { label: t.nav.articles, href: "/articles" },
    { label: t.nav.series, href: "/series" },
    { label: t.nav.about, href: "/about" },
  ];

  const topicLinks = [
    { label: t.nav.development, href: "/articles?category=development" },
    { label: t.nav.creativity, href: "/articles?category=creativity" },
    { label: f.seriesArchive, href: "/series" },
  ];

  return (
    <footer className={styles.footer} aria-label="ORACLE Footer">
      <div className={styles.rail}>
        <GridLine orientation="horizontal" origin="left" />

        <div className={styles.grid}>
          {/* Cell 1: Brand + Aether link */}
          <div className={`${styles.cell} ${styles.cellBorderRight}`}>
            <Link href="/" aria-label={`ORACLE — ${t.nav.home}`}>
              <Image
                src="/assets/logo/Oracle - Logo - Light.svg"
                alt="ORACLE"
                width={104}
                height={28}
                className={styles.brandLogo}
              />
            </Link>
            <p className={styles.tagline}>{f.tagline}</p>
            <a
              href="https://kairoshi.dev"
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.aetherLink} font-mono`}
            >
              <span>{f.visitAether}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>

          {/* Cell 2: Navigation */}
          <nav
            aria-label={f.navigationHeading}
            className={`${styles.cell} ${styles.cellBorderRight}`}
          >
            <span className={`${styles.colHeading} font-mono`}>
              {f.navigationHeading}
            </span>
            <ul className={styles.linkList}>
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={styles.linkItem}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Cell 3: Topics + Socials */}
          <div className={styles.cell}>
            <span className={`${styles.colHeading} font-mono`}>
              {f.topicsHeading}
            </span>
            <ul className={styles.linkList}>
              {topicLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={styles.linkItem}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className={styles.socialRow} aria-label={f.topicsHeading}>
              {SOCIAL_ITEMS.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className={styles.socialLink}
                  >
                    <Icon size={16} aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <GridLine orientation="horizontal" origin="right" delay={0.1} />

        <div className={`${styles.bottomBar} font-mono`}>
          <span>&copy; {year} k4iroshiki — ORACLE / MONOLITH PROJECT</span>
          <span>{f.subtitle}</span>
        </div>
      </div>
    </footer>
  );
}
