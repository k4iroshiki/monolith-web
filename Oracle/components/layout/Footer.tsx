"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Github, Linkedin, Twitter } from "lucide-react";
import { GridLine } from "./grid/GridLine";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Footer.module.css";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Articles", href: "/articles" },
  { label: "Series", href: "/series" },
  { label: "About", href: "/about" },
];

const TOPIC_LINKS = [
  { label: "Development", href: "/articles?category=development" },
  { label: "Creativity", href: "/articles?category=creativity" },
  { label: "Series Archive", href: "/series" },
];

const SOCIAL_ITEMS = [
  { label: "GitHub", icon: Github, href: "https://github.com/yourhandle" },
  { label: "LinkedIn", icon: Linkedin, href: "https://linkedin.com/in/yourhandle" },
  { label: "Twitter / X", icon: Twitter, href: "https://twitter.com/yourhandle" },
];

export function BlogFooter() {
  const { t } = useOracleTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer} aria-label="Site footer">
      <div className={styles.rail}>
        <GridLine orientation="horizontal" origin="left" />

        <div className={styles.grid}>
          {/* Cell 1: Brand + Aether link */}
          <div className={`${styles.cell} ${styles.cellBorderRight}`}>
            <Link href="/" aria-label="ORACLE Home">
              <Image
                src="/assets/logo/Oracle - Logo - Light.svg"
                alt="ORACLE"
                width={104}
                height={28}
                className={styles.brandLogo}
              />
            </Link>
            <p className={styles.tagline}>
              Public engineering journal &amp; personal notes from Kairoshi —
              written slowly, documented in the open.
            </p>
            <a
              href="https://kairoshi.dev"
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.aetherLink} font-mono`}
            >
              <span>Visit AETHER Portfolio</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>

          {/* Cell 2: Navigation */}
          <nav
            aria-label="Footer navigation"
            className={`${styles.cell} ${styles.cellBorderRight}`}
          >
            <span className={`${styles.colHeading} font-mono`}>Navigation</span>
            <ul className={styles.linkList}>
              {NAV_LINKS.map((link) => (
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
            <span className={`${styles.colHeading} font-mono`}>Topics &amp; Social</span>
            <ul className={styles.linkList}>
              {TOPIC_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={styles.linkItem}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className={styles.socialRow} aria-label="Social links">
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
          <span>Editorial Knowledge Base</span>
        </div>
      </div>
    </footer>
  );
}
