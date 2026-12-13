import Link from "next/link";
import { Home, ChevronRight, Code2, Palette } from "lucide-react";
import styles from "./Header.module.css";

export type SeriesListingCategory = "development" | "creativity";

const CATEGORY_CONFIG: Record<
  SeriesListingCategory,
  { label: string; title: string; description: string; icon: typeof Code2 }
> = {
  development: {
    label: "Development",
    title: "Engineering\nSeries",
    description:
      "Multi-part deep dives into building real systems — from architecture to deployment.",
    icon: Code2,
  },
  creativity: {
    label: "Creativity",
    title: "Design\nSeries",
    description:
      "Sequential design explorations, visual walkthroughs, and creative process documentation.",
    icon: Palette,
  },
};

interface SeriesListingHeaderProps {
  category?: SeriesListingCategory;
  totalCount: number;
}

export function SeriesListingHeader({
  category,
  totalCount,
}: SeriesListingHeaderProps) {
  const cfg = category ? CATEGORY_CONFIG[category] : null;
  const title = cfg ? cfg.title : "All\nSeries";
  const description = cfg
    ? cfg.description
    : "Curated multi-part collections — case studies, engineering logs, and design walkthroughs.";
  const titleLines = title.split("\n");

  return (
    <header className={styles.header}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
        <ol className={styles.breadcrumbList} role="list">
          <li className={styles.breadcrumbItem}>
            <Link href="/" className={styles.breadcrumbLink}>
              <Home size={11} aria-hidden="true" />
              <span>Home</span>
            </Link>
          </li>
          <li className={styles.breadcrumbSeparator} aria-hidden="true">
            <ChevronRight size={11} />
          </li>
          <li className={styles.breadcrumbItem}>
            {category ? (
              <Link href="/series" className={styles.breadcrumbLink}>
                Series
              </Link>
            ) : (
              <span className={styles.breadcrumbCurrent} aria-current="page">
                Series
              </span>
            )}
          </li>
          {category && (
            <>
              <li className={styles.breadcrumbSeparator} aria-hidden="true">
                <ChevronRight size={11} />
              </li>
              <li className={styles.breadcrumbItem}>
                <span className={styles.breadcrumbCurrent} aria-current="page">
                  {cfg?.label}
                </span>
              </li>
            </>
          )}
        </ol>
      </nav>

      <div className={styles.headerBody}>
        <div className={styles.textCol}>
          <div className={styles.eyebrowRow}>
            <span className={`${styles.eyebrow} font-mono`}>
              ARTICLE PLAYLISTS
            </span>
            {cfg && (
              <span className={`${styles.categoryPill} font-mono`}>
                <cfg.icon size={10} aria-hidden="true" />
                {cfg.label}
              </span>
            )}
          </div>

          <h1
            className={`${styles.title} font-zzz`}
            aria-label={title.replace("\n", " ")}
          >
            {titleLines.map((line, i) => (
              <span key={i} className={styles.titleLine}>
                {line}
              </span>
            ))}
          </h1>

          <p className={`${styles.description} font-body`}>{description}</p>
        </div>

        <div className={styles.metaCol}>
          <div className={styles.metaDivider} aria-hidden="true" />
          <div className={styles.metaContent}>
            <span
              className={styles.counter}
              aria-label={`${totalCount} series available`}
            >
              <span className={styles.counterDot} aria-hidden="true" />
              <span className={`${styles.counterNumber} font-mono`}>
                {totalCount}
              </span>
              <span className={`${styles.counterLabel} font-mono`}>
                series
              </span>
            </span>
            <span className={`${styles.statusLabel} font-mono`}>
              {category ? `${cfg?.label} series` : "All series"}
            </span>
          </div>
        </div>
      </div>

      <div className={styles.bottomRule} aria-hidden="true" />
    </header>
  );
}
