"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Languages, Menu, X } from "lucide-react";
import type { NavDropdownItemData, NavItem } from "@kairoshi/ui";
import {
  BLOG_LANGUAGE_OPTIONS,
  BLOG_NAV_ITEMS,
  BLOG_SOCIAL_ITEMS,
} from "@/app/config/navbar-config";
import { GridLine } from "./grid/GridLine";
import styles from "./Navbar.module.css";

function NavDropdown({ item, isActive }: { item: NavDropdownItemData; isActive: boolean }) {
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
              {item.items.map((sub) => {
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
                    <span>{item.viewAllLabel ?? "View all"}</span>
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
  const [selectedLang, setSelectedLang] = useState(BLOG_LANGUAGE_OPTIONS[0]?.code ?? "EN");
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const langTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openLang = () => {
    if (langTimeoutRef.current) clearTimeout(langTimeoutRef.current);
    setIsLangOpen(true);
  };

  const scheduleCloseLang = () => {
    langTimeoutRef.current = setTimeout(() => setIsLangOpen(false), 150);
  };

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (langTimeoutRef.current) clearTimeout(langTimeoutRef.current);
    };
  }, []);

  const isNavItemActive = (item: NavItem) => {
    if (item.type === "link") {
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
            {BLOG_NAV_ITEMS.map((item) => (
              <li key={item.label}>
                {item.type === "dropdown" ? (
                  <NavDropdown item={item} isActive={isNavItemActive(item)} />
                ) : (
                  <Link
                    href={item.href}
                    className={`${styles.navLink} ${isNavItemActive(item) ? styles.navLinkActive : ""}`}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Right: Language switcher (UI only) + Socials + Mobile trigger */}
        <div className={`${styles.cell} ${styles.actionsCell}`}>
          <div
            className={`${styles.navItemWrapper} ${styles.desktopOnly}`}
            onMouseEnter={openLang}
            onMouseLeave={scheduleCloseLang}
          >
            <button
              type="button"
              aria-label="Select language"
              aria-haspopup="true"
              aria-expanded={isLangOpen}
              onClick={() => setIsLangOpen((v) => !v)}
              className={`${styles.langButton} font-mono`}
            >
              <Languages size={14} aria-hidden="true" />
              <span>{selectedLang}</span>
            </button>

            <AnimatePresence>
              {isLangOpen && (
                <motion.div
                  className={`${styles.dropdownBridge} ${styles.dropdownBridgeRight}`}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className={`${styles.dropdownPanel} ${styles.dropdownPanelCompact}`}>
                    {BLOG_LANGUAGE_OPTIONS.map((opt) => (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => {
                          setSelectedLang(opt.code);
                          setIsLangOpen(false);
                        }}
                        className={`${styles.langOption} ${selectedLang === opt.code ? styles.langOptionActive : ""}`}
                      >
                        <span>{opt.label}</span>
                        <span className="font-mono text-xs">{opt.code}</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <span className={`${styles.socialDivider} ${styles.desktopOnly}`} aria-hidden="true" />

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
            aria-label={isMobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMobileOpen}
            onClick={() => setIsMobileOpen((v) => !v)}
          >
            {isMobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Connected bottom grid rule */}
      <GridLine orientation="horizontal" origin="left" duration={0.6} />

      {/* Mobile menu */}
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
              {BLOG_NAV_ITEMS.map((item) => {
                const href = item.type === "link" ? item.href : (item.viewAllHref ?? "/articles");
                return (
                  <Link
                    key={item.label}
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
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {BLOG_LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setSelectedLang(opt.code)}
                    className={`${styles.langButton} font-mono`}
                    aria-pressed={selectedLang === opt.code}
                  >
                    {opt.code}
                  </button>
                ))}
              </div>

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
