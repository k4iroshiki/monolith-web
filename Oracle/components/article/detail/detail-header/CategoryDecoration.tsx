"use client";

import { useEffect, useRef, useState } from "react";
import { ContributorGrid } from "@/components/effects/contributor-grid/ContributorGrid";
import { BrushAurora } from "@/components/effects/brush-aurora/BrushAurora";
import styles from "./ArticleHeader.module.css";

export type CategoryDecorationVariant =
  | "development"
  | "creativity"
  | "fallback";

export function resolveDecorationVariant(
  category: string,
): CategoryDecorationVariant {
  const normalized = category.toUpperCase();
  if (normalized === "DEVELOPMENT") return "development";
  if (normalized === "CREATIVITY") return "creativity";
  return "fallback";
}

export function CategoryDecoration({
  variant,
}: {
  variant: CategoryDecorationVariant;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const panel = panelRef.current?.parentElement;
    if (!panel) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "96px" },
    );
    observer.observe(panel);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={panelRef} className={styles.categoryDecoration} aria-hidden="true">
      {variant === "development" && (
        <ContributorGrid
          litRatio={0.1}
          flickerRatio={0.05}
          intervalMs={180}
          paused={!inView}
        />
      )}
      {variant === "creativity" && <BrushAurora paused={!inView} />}
      {variant === "fallback" && <div className={styles.fallbackLattice} />}
    </div>
  );
}
