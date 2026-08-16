"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, X, Sun, Moon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./NavbarMobile.module.css";
import type { NavbarMobileMenuProps } from "./Navbar.types";

export function NavbarMobileMenu({
  isOpen,
  onClose,
  navItems,
  socialItems,
  languageOptions,
  selectedLanguage,
  onSelectLanguage,
  showThemeToggle = false,
  isDarkTheme,
  onToggleTheme,
}: NavbarMobileMenuProps) {
  const [openDropdownLabel, setOpenDropdownLabel] = useState<string | null>(null);

  // Lock body scroll while the panel is open
  useEffect(() => {
    if (isOpen) {
      const original = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = original;
      };
    }
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className={styles.overlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className={styles.panel}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={styles.panelHeader}>
              <span className={`${styles.panelTitle} font-zzz`}>Menu</span>
              <button
                type="button"
                aria-label="Close menu"
                className={styles.closeButton}
                onClick={onClose}
              >
                <X size={22} />
              </button>
            </div>

            <div className={styles.panelBody}>
              <nav aria-label="Mobile navigation links" className={styles.navList}>
                {navItems.map((item) => {
                  if (item.type === "link") {
                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={onClose}
                        className={`${styles.navListItem} font-zzz`}
                      >
                        {item.label}
                      </Link>
                    );
                  }

                  const isExpanded = openDropdownLabel === item.label;

                  return (
                    <div key={item.label} className={styles.dropdownGroup}>
                      <button
                        type="button"
                        className={`${styles.navListItem} ${styles.dropdownTrigger} font-zzz`}
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setOpenDropdownLabel(isExpanded ? null : item.label)
                        }
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          size={18}
                          className={`${styles.chevron} ${isExpanded ? styles.chevronOpen : ""}`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            className={styles.dropdownContent}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                          >
                            {item.items.map((sub) => {
                              const Icon = sub.icon;
                              return (
                                <Link
                                  key={sub.title}
                                  href={sub.href}
                                  onClick={onClose}
                                  className={styles.dropdownSubItem}
                                >
                                  <span className={styles.dropdownSubIconBox}>
                                    <Icon size={16} />
                                  </span>
                                  <span className={styles.dropdownSubText}>
                                    <span className={styles.dropdownSubTitle}>{sub.title}</span>
                                    <span className={styles.dropdownSubDesc}>{sub.description}</span>
                                  </span>
                                </Link>
                              );
                            })}

                            {item.viewAllHref && (
                              <Link
                                href={item.viewAllHref}
                                onClick={onClose}
                                className={styles.dropdownViewAll}
                              >
                                {item.viewAllLabel ?? "View all"}
                              </Link>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </nav>

              {languageOptions && languageOptions.length > 0 && (
                <div className={styles.section}>
                  <span className={`${styles.sectionLabel} font-mono`}>Language</span>
                  <div className={styles.languageRow}>
                    {languageOptions.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => onSelectLanguage(lang.code)}
                        className={`${styles.languagePill} ${
                          selectedLanguage === lang.code ? styles.languagePillActive : ""
                        }`}
                      >
                        {lang.code}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {socialItems && socialItems.length > 0 && (
                <div className={styles.section}>
                  <span className={`${styles.sectionLabel} font-mono`}>Social</span>
                  <div className={styles.socialRow}>
                    {socialItems.map((social) => {
                      const Icon = social.icon;
                      return (
                        <Link
                          key={social.label}
                          href={social.href}
                          className={styles.socialButton}
                          aria-label={social.label}
                        >
                          <Icon size={18} />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {showThemeToggle && (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className={styles.themeRow}
                >
                  <span className={`${styles.sectionLabel} font-mono`}>Theme</span>
                  {isDarkTheme ? <Sun size={18} /> : <Moon size={18} />}
                </button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}