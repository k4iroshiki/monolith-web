"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { Globe, Languages, Sun, Moon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./Navbar.module.css";
import { NavDropdownItem } from "./NavDropDownItems";
import type { NavbarProps } from "./Navbar.types";
import { Menu } from "lucide-react";
import { NavbarMobileMenu } from "./NavbarMobile";

export function Navbar({
  navItems,
  socialItems,
  languageOptions,
  defaultLanguage,
  showThemeToggle = false,
  logoSlot,
}: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(
    defaultLanguage ?? languageOptions?.[0]?.code ?? ""
  );
  const langCloseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openLangMenu = () => {
    if (langCloseTimeoutRef.current) {
      clearTimeout(langCloseTimeoutRef.current);
      langCloseTimeoutRef.current = null;
    }
    setIsLangOpen(true);
  };

  const scheduleCloseLangMenu = () => {
    langCloseTimeoutRef.current = setTimeout(() => {
      setIsLangOpen(false);
    }, 150);
  };

  const [isSocialOpen, setIsSocialOpen] = useState(false);
  const socialCloseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openSocialMenu = () => {
    if (socialCloseTimeoutRef.current) {
      clearTimeout(socialCloseTimeoutRef.current);
      socialCloseTimeoutRef.current = null;
    }
    setIsSocialOpen(true);
  };

  const scheduleCloseSocialMenu = () => {
    socialCloseTimeoutRef.current = setTimeout(() => {
      setIsSocialOpen(false);
    }, 150);
  };

  const [isDarkTheme, setIsDarkTheme] = useState(true);

  useEffect(() => {
    const SCROLL_THRESHOLD = 12; // px sebelum background muncul

    const handleScroll = () => {
      setIsScrolled(window.scrollY > SCROLL_THRESHOLD);
    };

    handleScroll(); // cek posisi awal (misal reload di tengah scroll)
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (langCloseTimeoutRef.current) clearTimeout(langCloseTimeoutRef.current);
      if (socialCloseTimeoutRef.current) clearTimeout(socialCloseTimeoutRef.current);
    };
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={`${styles.mobileLogo} ${isScrolled ? styles.mobileLogoHidden : ""}`}>
  {logoSlot}
</div>
        <div className={styles.leftSpacer}>{logoSlot}</div>

        <nav aria-label="Main navigation" className={styles.navGroup}>
          {navItems.map((item) =>
            item.type === "dropdown" ? (
              <NavDropdownItem key={item.label} item={item} />
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className={`${styles.navPill} text-xs sm:text-sm md:text-base font-semibold text-white`}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className={styles.actionsGroup}>
          {socialItems && socialItems.length > 0 && (
            <div
              className={styles.socialMenuWrapper}
              onMouseEnter={openSocialMenu}
              onMouseLeave={scheduleCloseSocialMenu}
            >
              <button
                type="button"
                aria-label="Social links"
                aria-haspopup="true"
                aria-expanded={isSocialOpen}
                className={`${styles.iconButton} text-white`}
              >
                <Globe className={styles.icon} />
              </button>

              <AnimatePresence>
                {isSocialOpen && (
                  <motion.div
                    className={styles.socialDropdownPanel}
                    data-lenis-prevent
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className={styles.socialDropdownCard}>
                      {socialItems.map((social) => {
                        const Icon = social.icon;
                        return (
                          <Link key={social.label} href={social.href} className={styles.socialItem}>
                            <span className={styles.socialIconBox}>
                              <Icon className={styles.socialIcon} />
                            </span>
                            <span className={styles.socialLabel}>{social.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {languageOptions && languageOptions.length > 0 && (
            <div
              className={styles.langMenuWrapper}
              onMouseEnter={openLangMenu}
              onMouseLeave={scheduleCloseLangMenu}
            >
              <button
                type="button"
                aria-label="Change language"
                aria-haspopup="true"
                aria-expanded={isLangOpen}
                className={`${styles.iconButton} text-white`}
              >
                <Languages className={styles.icon} />
              </button>

              <AnimatePresence>
                {isLangOpen && (
                  <motion.div
                    className={styles.langDropdownPanel}
                    data-lenis-prevent
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className={styles.langDropdownCard}>
                      {languageOptions.map((lang) => (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => {
                            setSelectedLanguage(lang.code);
                            setIsLangOpen(false);
                          }}
                          className={`${styles.langItem} ${
                            selectedLanguage === lang.code ? styles.langItemActive : ""
                          }`}
                        >
                          <span className={styles.langBadge}>{lang.code}.</span>
                          <span className={styles.langLabel}>{lang.label}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {showThemeToggle && (
            <button
              type="button"
              aria-label="Toggle theme"
              onClick={() => setIsDarkTheme((prev) => !prev)}
              className={`${styles.iconButton} ${styles.themeButton} text-white`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isDarkTheme ? (
                  <motion.span
                    key="sun"
                    className={styles.themeIconWrapper}
                    initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Sun className={styles.icon} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    className={styles.themeIconWrapper}
                    initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Moon className={styles.icon} />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          )}
        </div>
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={isMobileMenuOpen}
          className={styles.hamburgerButton}
          onClick={() => setIsMobileMenuOpen(true)}
        >
          <Menu size={22} />
        </button>
      </div>
      <NavbarMobileMenu
  isOpen={isMobileMenuOpen}
  onClose={() => setIsMobileMenuOpen(false)}
  navItems={navItems}
  socialItems={socialItems}
  languageOptions={languageOptions}
  selectedLanguage={selectedLanguage}
  onSelectLanguage={(code) => {
    setSelectedLanguage(code);
    setIsMobileMenuOpen(false);
  }}
  showThemeToggle={showThemeToggle}
  isDarkTheme={isDarkTheme}
  onToggleTheme={() => setIsDarkTheme((prev) => !prev)}
/>
    </header>
  );
}