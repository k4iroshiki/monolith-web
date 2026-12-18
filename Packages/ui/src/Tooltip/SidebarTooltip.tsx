"use client";

import { useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import styles from "./SidebarTooltip.module.css";

interface SidebarTooltipProps {
  label: string;
  children: ReactNode;
  disabled?: boolean;
}

export function SidebarTooltip({ label, children, disabled = false }: SidebarTooltipProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);

  if (disabled) return <>{children}</>;

  const show = () => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCoords({
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
    });
  };

  const hide = () => setCoords(null);

  return (
    <div
      ref={wrapperRef}
      className={styles.wrapper}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {coords &&
        typeof document !== "undefined" &&
        createPortal(
          <span
            className={styles.tooltip}
            role="tooltip"
            style={{ top: coords.top, left: coords.left }}
          >
            {label}
          </span>,
          document.body
        )}
    </div>
  );
}
