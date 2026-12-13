import { SeriesCard, type SeriesCardProps } from "../series-card/SeriesCard";
import styles from "./SeriesList.module.css";

interface SeriesListProps {
  series: SeriesCardProps[];
}

export function SeriesList({ series }: SeriesListProps) {
  return (
    <div className={styles.grid}>
      {series.map((item) => (
        <SeriesCard key={item.slug} {...item} />
      ))}
    </div>
  );
}
