import Link from "next/link";
import Image from "next/image";
import { Home, ChevronRight } from "lucide-react";
import { SeriesMeta } from "../../shared/series-meta/SeriesMeta";
import styles from "./SeriesHeader.module.css";

interface SeriesHeaderProps {
  title: string;
  description: string;
  category: string;
  status: string;
  coverImage?: string | null;
  totalParts: number;
  updatedAt: string;
}

export function SeriesHeader({
  title,
  description,
  category,
  status,
  coverImage,
  totalParts,
  updatedAt,
}: SeriesHeaderProps) {
  return (
    <>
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
            <Link href="/series" className={styles.breadcrumbLink}>
              Series
            </Link>
          </li>
          <li className={styles.breadcrumbSeparator} aria-hidden="true">
            <ChevronRight size={11} />
          </li>
          <li className={styles.breadcrumbItem}>
            <span className={styles.breadcrumbCurrent} aria-current="page">
              {title}
            </span>
          </li>
        </ol>
      </nav>

      <header className={styles.header}>
        {coverImage && (
          <div className={styles.coverWrapper}>
            <Image
              src={coverImage}
              alt={`Cover image for ${title}`}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1100px"
              className={styles.coverImage}
            />
            <div className={styles.coverOverlay} aria-hidden="true" />
          </div>
        )}

        <div className={coverImage ? styles.contentWithCover : styles.content}>
          <div className={styles.badgeRow}>
            <span
              className={`${styles.categoryBadge} ${styles[category.toLowerCase()]} font-mono`}
            >
              {category.charAt(0) + category.slice(1).toLowerCase()}
            </span>
            <span
              className={`${styles.statusBadge} ${styles[`status-${status.toLowerCase()}`]} font-mono`}
            >
              {status.charAt(0) + status.slice(1).toLowerCase()}
            </span>
          </div>

          <h1 className={`${styles.title} font-zzz`}>{title}</h1>
          <p className={`${styles.description} font-body`}>{description}</p>

          <SeriesMeta totalParts={totalParts} updatedAt={updatedAt} />
        </div>
      </header>
    </>
  );
}
