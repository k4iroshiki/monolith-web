import { Layers } from "lucide-react";
import styles from "./SeriesMeta.module.css";

interface SeriesMetaProps {
  totalParts: number;
  updatedAt: string;
}

export function SeriesMeta({ totalParts, updatedAt }: SeriesMetaProps) {
  return (
    <div className={`${styles.meta} font-mono`}>
      <div className={styles.metaItem}>
        <Layers size={13} aria-hidden="true" />
        <span>
          {totalParts} {totalParts === 1 ? "part" : "parts"}
        </span>
      </div>
      <span className={styles.metaSep} aria-hidden="true" />
      <div className={styles.metaItem}>
        <span>Updated {updatedAt}</span>
      </div>
    </div>
  );
}
