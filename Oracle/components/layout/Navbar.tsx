"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Code2, Menu, Palette, X } from "lucide-react";
import { BLOG_SOCIAL_ITEMS } from "@/app/config/navbar-config";
import { useOracleTranslation } from "@/components/providers/LanguageProvider";
import { GridLine } from "./grid/GridLine";
import styles from "./Navbar.module.css";

interface NavSubItem {
  title: string;
  description: string;
  href: string;
  icon: typeof Code2;
}

interface TranslatedNavItem {
  key: string;
  label: string;
  href?: string;
  items?: NavSubItem[];
  viewAllHref?: string;
  viewAllLabel?: string;
}

function NavDropdown({
  item,
  isActive,
}: {
  item: TranslatedNavItem;
  isActive: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const open = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const scheduleClose = () => {
    timeoutRef.current = setTimeout(() => setIsOpen(false), 150);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div
      className={styles.navItemWrapper}
      onMouseEnter={open}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="true"
        onClick={() => setIsOpen((v) => !v)}
        className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`}
      >
        <span>{item.label}</span>
        <ChevronDown
          size={14}
          className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ""}`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className={styles.dropdownBridge}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={styles.dropdownPanel}>
              {item.items?.map((sub) => {
                const Icon = sub.icon;
                return (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    className={styles.dropdownItem}
                    onClick={() => setIsOpen(false)}
                  >
                    <Icon size={16} className={styles.dropdownIcon} aria-hidden="true" />
                    <span>
                      <span className={styles.dropdownTitle}>{sub.title}</span>
                      <span className={styles.dropdownDesc}>{sub.description}</span>
                    </span>
                  </Link>
                );
              })}
              {item.viewAllHref && (
                <div className={styles.dropdownFooter}>
                  <Link
                    href={item.viewAllHref}
                    className={`${styles.dropdownViewAll} font-mono`}
                    onClick={() => setIsOpen(false)}
                  >
                    <span>{item.viewAllLabel}</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function BlogNavbar() {
  const pathname = usePathname();
  const { t } = useOracleTranslation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  const navItems: TranslatedNavItem[] = [
    { key: "home", label: t.nav.home, href: "/" },
    {
      key: "articles",
      label: t.nav.articles,
      viewAllHref: "/articles",
      viewAllLabel: t.nav.viewAllArticles,
      items: [
        {
          title: t.nav.development,
          description: t.nav.articles,
          icon: Code2,
          href: "/articles?category=development",
        },
        {
          title: t.nav.creativity,
          description: t.nav.articles,
          icon: Palette,
          href: "/articles?category=creativity",
        },
      ],
    },
    {
      key: "series",
      label: t.nav.series,
      viewAllHref: "/series",
      viewAllLabel: t.nav.viewAllSeries,
      items: [
        {
          title: t.nav.development,
          description: t.nav.series,
          icon: Code2,
          href: "/series?category=development",
        },
        {
          title: t.nav.creativity,
          description: t.nav.series,
          icon: Palette,
          href: "/series?category=creativity",
        },
      ],
    },
    { key: "about", label: t.nav.about, href: "/about" },
  ];

  const isNavItemActive = (item: TranslatedNavItem) => {
    if (item.href) {
      return item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
    }
    return item.viewAllHref ? pathname.startsWith(item.viewAllHref) : false;
  };

  return (
    <header className={styles.header}>
      <div className={styles.rail}>
        {/* Left: Brand */}
        <div className={`${styles.cell} ${styles.brandCell}`}>
          <Link href="/" className={styles.brandLink} aria-label="ORACLE Home">
            <Image
              src="/assets/logo/Oracle - Logo - Light.svg"
              alt="ORACLE"
              width={104}
              height={28}
              priority
              className={styles.brandLogo}
            />
          </Link>
        </div>

        {/* Center: Navigation */}
        <nav aria-label="Main navigation" className={`${styles.cell} ${styles.navCell}`}>
          <ul className={styles.navList}>
            {navItems.map((item) => (
              <li key={item.key}>
                {item.items ? (
                  <NavDropdown item={item} isActive={isNavItemActive(item)} />
                ) : (
                  <Link
                    href={item.href ?? "/"}
                    className={`${styles.navLink} ${isNavItemActive(item) ? styles.navLinkActive : ""}`}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Right: Socials + Mobile trigger (Language switcher hidden until Phase 2) */}
        <div className={`${styles.cell} ${styles.actionsCell}`}>
          <div className={styles.desktopOnly} style={{ display: "flex", alignItems: "center" }}>
            {BLOG_SOCIAL_ITEMS.map((social) => {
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

          <button
            type="button"
            className={styles.mobileToggle}
            aria-label={isMobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={isMobileOpen}
            onClick={() => setIsMobileOpen((v) => !v)}
          >
            {isMobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <GridLine orientation="horizontal" origin="left" duration={0.6} />

      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            className={styles.mobileDrawer}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            <nav aria-label="Mobile navigation">
              {navItems.map((item) => {
                const href = item.href ?? item.viewAllHref ?? "/articles";
                return (
                  <Link
                    key={item.key}
                    href={href}
                    className={styles.mobileNavLink}
                    onClick={() => setIsMobileOpen(false)}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                );
              })}
            </nav>

            <div className={styles.mobileActions}>
              <div style={{ display: "flex", gap: "0.25rem" }}>
                {BLOG_SOCIAL_ITEMS.map((social) => {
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
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
