"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./Navbar.module.css";
import type { NavDropdownItemData } from "./Navbar.types";

interface NavDropdownItemProps {
  item: NavDropdownItemData;
}

export function NavDropdownItem({ item }: NavDropdownItemProps) {
  const [isOpen, setIsOpen] = useState(false);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openMenu = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setIsOpen(true);
  };

  const scheduleCloseMenu = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  return (
    <div
      className={styles.workMenuWrapper}
      onMouseEnter={openMenu}
      onMouseLeave={scheduleCloseMenu}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={isOpen}
        className={`${styles.navPill} text-xs sm:text-sm md:text-base font-semibold text-white`}
      >
        <span>{item.label}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className={styles.dropdownPanel}
            data-lenis-prevent
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={styles.dropdownCard}>
              {item.items.map((menuItem) => {
                const Icon = menuItem.icon;
                return (
                  <Link
                    key={menuItem.title}
                    href={menuItem.href}
                    className={styles.dropdownItem}
                  >
                    <span className={styles.dropdownIconBox}>
                      <Icon className={styles.dropdownIcon} />
                    </span>
                    <span className={styles.dropdownText}>
                      <span className={styles.dropdownItemTitle}>{menuItem.title}</span>
                      <span className={styles.dropdownItemDesc}>{menuItem.description}</span>
                    </span>
                  </Link>
                );
              })}

              {item.viewAllHref && (
                <Link href={item.viewAllHref} className={styles.dropdownViewAll}>
                  <span>{item.viewAllLabel ?? "View all"}</span>
                  <ChevronRight className={styles.dropdownViewAllIcon} />
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}