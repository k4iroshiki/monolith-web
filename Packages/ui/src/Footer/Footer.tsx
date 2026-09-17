import Link from "next/link";
import styles from "./Footer.module.css";
import type { FooterProps, FooterStatusVariant } from "./Footer.types";

// ── Status config ─────────────────────────────────────────────────────────────

const STATUS_CLASS: Record<FooterStatusVariant, string> = {
  open:    styles.statusOpen,
  limited: styles.statusLimited,
  closed:  styles.statusClosed,
};

// ── Footer ────────────────────────────────────────────────────────────────────

export function Footer({
  brandName,
  tagline,
  status,
  linkGroups = [],
  socialItems = [],
  copyrightName,
  legalLinks = [],
}: FooterProps) {
  const year        = new Date().getFullYear();
  const creditName  = copyrightName ?? brandName;

  return (
    <footer className={styles.footer} aria-label="Site footer">
      <div className={styles.inner}>

        {/* ── Main grid ──────────────────────────────────────────────────────── */}
        <div className={styles.mainGrid}>

          {/* Brand column */}
          <div className={styles.brandCol}>
            {/* Wordmark */}
            <div className={styles.brandWordmark}>
              <span className={styles.brandName}>{brandName}</span>
              {tagline && (
                <p className={styles.tagline}>{tagline}</p>
              )}
            </div>

            {/* Availability status */}
            {status && (
              <span
                className={`${styles.statusBadge} ${STATUS_CLASS[status.variant]}`}
                aria-label={`Availability: ${status.label}`}
              >
                <span
                  className={`${styles.statusDot} ${status.variant === "open" ? styles.statusDotPulse : ""}`}
                  aria-hidden="true"
                />
                {status.label}
              </span>
            )}

            {/* Social icons */}
            {socialItems.length > 0 && (
              <div className={styles.socialRow} aria-label="Social links">
                {socialItems.map((social) => {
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
                      <Icon className={styles.socialIcon} aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Link columns */}
          {linkGroups.map((group) => (
            <nav
              key={group.heading}
              className={styles.linkCol}
              aria-label={group.heading}
            >
              <span className={styles.linkColHeading}>{group.heading}</span>
              <ul className={styles.linkList} role="list">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className={styles.linkItem}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* ── Divider ────────────────────────────────────────────────────────── */}
        <div className={styles.divider} aria-hidden="true" />

        {/* ── Bottom bar ─────────────────────────────────────────────────────── */}
        <div className={styles.bottomBar}>
          <p className={styles.copyright}>
            &copy; {year}{" "}
            <strong>{creditName}</strong>
            {" "}— All rights reserved.
          </p>

          {legalLinks.length > 0 && (
            <nav aria-label="Legal links" className={styles.legalLinks}>
              {legalLinks.map((link) => (
                <Link key={link.href} href={link.href} className={styles.legalLink}>
                  {link.label}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </div>
    </footer>
  );
}
