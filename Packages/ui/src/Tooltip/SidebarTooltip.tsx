"use client";

import type { ReactNode } from "react";
import styles from "./SidebarTooltip.module.css";

interface SidebarTooltipProps {
  label: string;
  children: ReactNode;
  disabled?: boolean;
}

export function SidebarTooltip({ label, children, disabled = false }: SidebarTooltipProps) {
  if (disabled) return <>{children}</>;

  return (
    <div className={styles.wrapper}>
      {children}
      <span className={styles.tooltip} role="tooltip">
        {label}
      </span>
    </div>
  );
}
