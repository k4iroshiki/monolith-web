"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { Globe, Languages, Sun, Moon, CircleChevronDown, Code2, ChevronRight, Instagram, Facebook, FolderOpenDot } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./Navbar.module.css";

/**
 * Work dropdown menu data — swap `href` values later to connect real routes.
 * `icon` can be swapped per item independently (currently all use Code2 to match design ref).
 */
const workMenuItems = [
  {
    title: "Development",
    description: "all project development, WIP and live demo website / App",
    icon: Code2,
    href: "#work-development",
  },
  {
    title: "Design",
    description: "all project development, WIP and live demo website / App",
    icon: Code2,
    href: "#work-design",
  },
  {
    title: "Report",
    description: "all project development, WIP and live demo website / App",
    icon: Code2,
    href: "#work-report",
  },
];

const languageOptions = [
  { code: "ID", label: "Indonesian" },
  { code: "EN", label: "English" },
];

const socialMenuItems = [
  { label: "Instagram", icon: Instagram, href: "#social-instagram" },
  { label: "Facebook", icon: Facebook, href: "#social-facebook" },
  { label: "Design Assets", icon: FolderOpenDot, href: "#social-design-assets" },
];

/**
 * Navbar — Visual structure matching the home page hero design mockup.
 * Uses CSS modules (Navbar.module.css) for layout structure, spacing, pill buttons, and responsive sizing.
 * Uses Tailwind CSS for color tokens, text sizes, and typography consistency.
 * "Work" pill now reveals a hover dropdown (framer-motion), Lenis-friendly (data-lenis-prevent).
 */
export function Navbar() {
  const [isWorkOpen, setIsWorkOpen] = useState(false);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openWorkMenu = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setIsWorkOpen(true);
  };

  const scheduleCloseWorkMenu = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setIsWorkOpen(false);
    }, 150);
  };

const [isLangOpen, setIsLangOpen] = useState(false);
const [selectedLanguage, setSelectedLanguage] = useState("ID");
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
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
      if (langCloseTimeoutRef.current) clearTimeout(langCloseTimeoutRef.current);
      if (socialCloseTimeoutRef.current) clearTimeout(socialCloseTimeoutRef.current);
    };
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* Left Spacer to keep navigation visually centered on desktop */}
        <div className={styles.leftSpacer} />

        {/* Center Navigation Pills */}
        <nav aria-label="Main navigation" className={styles.navGroup}>
          {/* Work Pill + Hover Dropdown */}
          <div
            className={styles.workMenuWrapper}
            onMouseEnter={openWorkMenu}
            onMouseLeave={scheduleCloseWorkMenu}
          >
            <Link
              href="#work"
              aria-haspopup="true"
              aria-expanded={isWorkOpen}
              className={`${styles.navPill} text-xs sm:text-sm md:text-base font-semibold text-white`}
            >
              <span>Work</span>
              <CircleChevronDown className={`${styles.pillIcon} text-white`} />
            </Link>

            <AnimatePresence>
              {isWorkOpen && (
                <motion.div
                  className={styles.dropdownPanel}
                  data-lenis-prevent
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className={styles.dropdownCard}>
                    {workMenuItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.title}
                          href={item.href}
                          className={styles.dropdownItem}
                        >
                          <span className={styles.dropdownIconBox}>
                            <Icon className={styles.dropdownIcon} />
                          </span>
                          <span className={styles.dropdownText}>
                            <span className={styles.dropdownItemTitle}>{item.title}</span>
                            <span className={styles.dropdownItemDesc}>{item.description}</span>
                          </span>
                        </Link>
                      );
                    })}

                    <Link href="#projects" className={styles.dropdownViewAll}>
                      <span>View all project</span>
                      <ChevronRight className={styles.dropdownViewAllIcon} />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="#about"
            className={`${styles.navPill} text-xs sm:text-sm md:text-base font-semibold text-white`}
          >
            About me
          </Link>
          <Link
            href="#contact"
            className={`${styles.navPill} text-xs sm:text-sm md:text-base font-semibold text-white`}
          >
            Contact
          </Link>
        </nav>
        {/* Right Action Icon Buttons */}
<div className={styles.actionsGroup}>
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
          {socialMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.label} href={item.href} className={styles.socialItem}>
                <span className={styles.socialIconBox}>
                  <Icon className={styles.socialIcon} />
                </span>
                <span className={styles.socialLabel}>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </motion.div>
    )}
  </AnimatePresence>
</div>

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
</div>
      </div>
    </header>
  );
}