import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import styles from "./PartList.module.css";

export interface SeriesPartItemData {
  id: string;
  order: number;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  coverImage?: string | null;
  readTime?: string;
}

interface PartListProps {
  totalParts: number;
  parts: SeriesPartItemData[];
}

export function PartList({ totalParts, parts }: PartListProps) {
  return (
    <section className={styles.playlist}>
      <div className={styles.playlistHeader}>
        <h2 className={`${styles.playlistTitle} font-zzz`}>Playlist</h2>
        <span className={`${styles.playlistCount} font-mono`}>
          {totalParts} {totalParts === 1 ? "part" : "parts"}
        </span>
      </div>

      {parts.length === 0 ? (
        <div className={styles.playlistEmpty}>
          <p className={`${styles.playlistEmptyText} font-body`}>
            No articles in this series yet.
          </p>
        </div>
      ) : (
        <ol className={styles.partList} role="list">
          {parts.map((part) => (
            <li key={part.id} className={styles.partItem}>
              <Link href={`/articles/${part.slug}`} className={styles.partLink}>
                <span className={`${styles.partOrder} font-mono`}>
                  {String(part.order).padStart(2, "0")}
                </span>

                <div className={styles.partContent}>
                  <h3 className={`${styles.partTitle} font-zzz`}>
                    {part.title}
                  </h3>
                  <p className={`${styles.partExcerpt} font-body`}>
                    {part.excerpt}
                  </p>
                  <div className={`${styles.partMeta} font-mono`}>
                    <span>{part.date}</span>
                  </div>
                </div>

                <ArrowUpRight size={18} className={styles.partArrow} />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
