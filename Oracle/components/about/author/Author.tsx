"use client";

import { ArrowUpRight } from "lucide-react";
import { BLOG_SOCIAL_ITEMS } from "@/app/config/navbar-config";
import { GridLine } from "@/components/layout/grid/GridLine";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import styles from "./Author.module.css";

export function Author() {
  const { t } = useOracleTranslation();
  const a = t.aboutPage.author;

  return (
    <section id="author" className={styles.section} aria-labelledby="author-heading">
      <div className={styles.rail}>
        <div className={styles.grid}>
          {/* Left: Chamfered Portrait Placeholder */}
          <div className={styles.photoCell}>
            <div
              className={styles.portraitFrame}
              role="img"
              aria-label={a.photoAlt}
            >
              <svg
                className={styles.portraitPlaceholderSvg}
                viewBox="0 0 240 280"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="20"
                  y="20"
                  width="200"
                  height="240"
                  stroke="currentColor"
                  strokeOpacity="0.16"
                />
                <circle
                  cx="120"
                  cy="108"
                  r="34"
                  stroke="currentColor"
                  strokeOpacity="0.32"
                />
                <path
                  d="M56 226C56 184 84 158 120 158C156 158 184 184 184 226"
                  stroke="currentColor"
                  strokeOpacity="0.28"
                />
              </svg>
              <span className={`${styles.placeholderTag} font-mono`}>
                {a.photoPlaceholderLabel}
              </span>
            </div>
          </div>

          <GridLine
            orientation="vertical"
            origin="top"
            className={styles.verticalDivider}
          />

          {/* Right: Bio + Navbar Socials + AETHER Link */}
          <div className={styles.bioCell}>
            <div className={styles.bioTop}>
              <div className={`${styles.sectionMeta} font-mono`}>
                <span className={styles.sectionNumber}>{a.sectionNumber}</span>
                <span className={styles.sectionLabel}>{a.label}</span>
              </div>

              <div>
                <h2 id="author-heading" className={`${styles.authorName} font-display`}>
                  {a.name}
                </h2>
                <p className={`${styles.authorRole} font-mono`}>{a.role}</p>
              </div>

              <p className={styles.bio}>{a.bio}</p>
            </div>

            <div className={styles.linksRow}>
              <div className={styles.socialGroup} aria-label="Social links">
                {BLOG_SOCIAL_ITEMS.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${styles.socialLink} font-mono`}
                    >
                      <Icon size={15} aria-hidden="true" />
                      <span>{social.label}</span>
                    </a>
                  );
                })}
              </div>

              <a
                href={a.aetherHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.aetherLink} font-mono`}
              >
                <span>{a.aetherLinkLabel}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <GridLine orientation="horizontal" origin="left" />
      </div>
    </section>
  );
}
